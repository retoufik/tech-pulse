import {dateAt,matchTech,tech,type Snapshot,type Issue,type Job,type Mention} from "./radar.ts";
import {dedupeJobs,parseRemotive,parseRemoteOk,parseArbeitnow,parseGreenhouse,buildSnapshotReport} from "./sources.ts";

export function tagSnapshotSources(jobs:Job[]):Job[]{
  return jobs.map(job=>({ ...job, source: job.source ?? (job.title.startsWith("ALTEN")||job.title.startsWith("Devoteam") ? `smartrecruiters-${job.title.startsWith("ALTEN")?"alten":"devoteam"}` : "hn") }));
}
export function mergeSnapshotJobs(existing:Job[],incoming:Job[]):Job[]{
  return dedupeJobs([...existing.map(j=>({...j,source:j.source??"hn"})),...incoming]);
}

async function json<T>(url:string):Promise<T>{
  const response=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:"error",cache:"no-store"});
  if(!response.ok) throw new Error(`${new URL(url).hostname}: ${response.status}`);
  return response.json();
}
function events<T>(query:string){
  return json<{data:T[]}>(`https://play.clickhouse.com/?user=play&query=${encodeURIComponent(query+" FORMAT JSON")}`).then(r=>r.data);
}
const markets:[string,RegExp][]=[
  ["Morocco",/\b(morocco|maroc|casablanca|rabat|tangier)\b/i],
  ["Germany",/\b(germany|berlin|munich|hamburg|frankfurt)\b/i],
  ["France",/\b(france|paris|lyon|toulouse)\b/i],
  ["India",/\b(india|bangalore|bengaluru|delhi|mumbai|hyderabad)\b/i],
  ["Canada",/\b(canada|toronto|vancouver|montreal)\b/i],
  ["United Kingdom",/\b(uk|united kingdom|london|england|edinburgh)\b/i],
  ["United States",/\b(USA?|United States|San Francisco|SF|NYC|New York|Boston|Seattle|Austin|Chicago|Bay Area|Los Angeles)\b/],
];
function classify(title:string){
  const level=/junior|intern\b|stagiaire|entry.level|graduate/i.test(title)?"Junior":
    /senior|sénior|staff|lead|principal|expert|expérimenté|sr\./i.test(title)?"Senior":
      /mid.level|intermediate/i.test(title)?"Mid-level":"Unspecified";
  const industry=/financ|bank|fintech|trading|payment/i.test(title)?"Finance":
    /health|medical|biotech|clinical/i.test(title)?"Health":
    /educat|edtech|school/i.test(title)?"Education":
    /\bAI\b|machine learning|LLM|artificial intelligence/i.test(title)?"AI / ML":
    /security|cyber/i.test(title)?"Security":"Other";
  return {level,industry};
}
function clean(text:string){
  return text.replace(/<a\b.*?<\/a>/gi," ").replace(/<(?:p|br)>/gi,"\n").replace(/<[^>]*>/g," ")
    .replace(/&#x2F;/gi,"/").replace(/&#x27;/gi,"'").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim();
}
type Hit={objectID:string;created_at:string;title:string;comment_text:string;parent_id:number};
async function hiring(dayIndex:(date:string)=>number){
  const {hits}=await json<{hits:Hit[]}>("https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=60");
  const threads=hits.filter(t=>/^Ask HN: Who (is hiring|wants to be hired)\? \(/i.test(t.title)).slice(0,30);
  if(threads.length<26)throw Error("Incomplete HN history");
  const jobs:Job[]=[],supply:Mention[]=[];
  for(let i=0;i<threads.length;i+=4){
    await Promise.all(threads.slice(i,i+4).map(async t=>{
      if(!/^\d+$/.test(t.objectID))throw Error("Invalid thread");
      const {hits:posts}=await json<{hits:Hit[]}>(`https://hn.algolia.com/api/v1/search?tags=comment,story_${t.objectID}&hitsPerPage=1000`);
      for(const p of posts){
        if(String(p.parent_id)!==t.objectID||!p.comment_text||!/^\d+$/.test(p.objectID))continue;
        const day=dayIndex(p.created_at);
        if(!(day>=0&&day<days))continue;
        const text=clean(p.comment_text),skills=matchTech(text);
        if(!skills.length)continue;
        const header=text.split("\n")[0].trim().slice(0,150);
        const country=markets.find(([,pattern])=>pattern.test(header))?.[0]??"Other";
        if(t.title.includes("wants to be hired")){
          supply.push({day,country,skills});
        }else{
          const title=header.replace(/\S+@\S+/g,"").slice(0,100);
          jobs.push({day,country,skills,title,...classify(header),url:`https://news.ycombinator.com/item?id=${p.objectID}`});
        }
      }
    }));
  }
  return {jobs,supply};
}
const days=795;
export async function collect():Promise<Snapshot>{
  const end=dateAt(new Date().toISOString().slice(0,10),1);
  const start=dateAt(end,days-1);
  const dayIndex=(date:string)=>Math.floor((Date.parse(date)-Date.parse(start))/86400000);
  const repos=Object.values(tech).map(([repo])=>repo);
  const selected=`repo_name IN (${[...repos,"facebook/react"].map(repo=>`'${repo}'`).join(",")})`;
  const [eventsByDay,reports,{jobs,supply},...boards]=await Promise.all([
    events<{repo:string;date:string;n:number}>(`SELECT repo_name AS repo, toDate(created_at) AS date, toUInt32(count()) AS n
      FROM github_events WHERE event_type='WatchEvent' AND ${selected}
      AND toDate(created_at) BETWEEN '${start}' AND '${end}' GROUP BY repo,date`),
    events<Issue>(`SELECT repo_name AS repo, substringUTF8(title,1,140) AS title, toUInt32(number) AS id
      FROM github_events WHERE event_type='IssuesEvent' AND action='opened' AND ${selected}
      AND toDate(created_at) BETWEEN '${dateAt(end,29)}' AND '${end}'
      ORDER BY created_at DESC LIMIT 50 BY repo`),
    hiring(dayIndex),
    ...["ALTEN","Devoteam"].map(async org=>{
      const board=await json<{content:{releasedDate:string;name:string;id:string;location:{country:string}}[]}>(`https://api.smartrecruiters.com/v1/companies/${org}/postings?country=ma&limit=100`);
      return board.content.flatMap(p=>{
        const day=dayIndex(p.releasedDate);
        const skills=matchTech(p.name);
        if(!skills.length||!(day>=0&&day<days)||p.location.country!=="ma"||!/^\d+$/.test(p.id))return [];
        return [{day,skills,country:"Morocco",title:`${org} | ${p.name.slice(0,120)}`,...classify(p.name),
          url:`https://jobs.smartrecruiters.com/${org}/${p.id}`}];
      });
    })
  ]);
  const stars:Snapshot["stars"]={};
  for(const [name,[repo]] of Object.entries(tech)){
    const series:number[]=Array(days).fill(0);
    for(const event of eventsByDay){
      if(event.repo===repo||(name==="React"&&event.repo==="facebook/react")){
        series[dayIndex(event.date)]+=Number(event.n);
      }
    }
    if(!series.slice(-7).some(Boolean))throw Error(`Missing GitHub data: ${name}`);
    stars[name]=series;
  }
  const issues=reports.filter(i=>repos.includes(i.repo)&&Number.isInteger(i.id)&&typeof i.title==="string");
  if(!jobs.length||!supply.length||!issues.length)throw Error("Incomplete snapshot");
  const legacy=tagSnapshotSources([...jobs,...boards.flat()]);
  const extra:Job[]=[];
  const sourceReport:Snapshot["sources"]=[];
  const adapters=[
    ["remotive","Remote boards","https://remotive.com/api/remote-jobs?limit=1000",parseRemotive],
    ["remoteok","Remote boards","https://remoteok.com/api",parseRemoteOk],
    ["arbeitnow","Remote boards","https://www.arbeitnow.com/api/job-board-api",parseArbeitnow],
    ["greenhouse-stripe","Company boards","https://boards-api.greenhouse.io/v1/boards/stripe/jobs",parseGreenhouse],
    ["greenhouse-datadog","Company boards","https://boards-api.greenhouse.io/v1/boards/datadog/jobs",parseGreenhouse],
    ["greenhouse-cloudflare","Company boards","https://boards-api.greenhouse.io/v1/boards/cloudflare/jobs",parseGreenhouse],
    ["greenhouse-vercel","Company boards","https://boards-api.greenhouse.io/v1/boards/vercel/jobs",parseGreenhouse],
    ["greenhouse-figma","Company boards","https://boards-api.greenhouse.io/v1/boards/figma/jobs",parseGreenhouse],
  ] as const;
  await Promise.all(adapters.map(async ([name,family,url,parser])=>{
    try{
      const payload=await json<unknown>(url);
      const parsed=parser(payload,dayIndex).map(j=>({...j,source:j.source??name.split("-")[0]}));
      extra.push(...parsed);
      sourceReport.push({name,family,ok:true,count:parsed.length});
    }catch(error){
      sourceReport.push({name,family,ok:false,count:0,error:error instanceof Error?"adapter failed":"adapter failed"});
    }
  }));
  sourceReport.push({name:"hn",family:"Community",ok:true,count:jobs.length+boards.length});
  const combined=mergeSnapshotJobs(legacy,extra);
  return {end,days,stars,issues,supply,jobs:combined,sources:buildSnapshotReport(sourceReport)};
}
