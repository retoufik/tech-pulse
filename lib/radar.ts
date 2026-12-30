import { defaults, type Filters } from "./filters.ts";
export { defaults };
export type { Filters };
import { marketPattern, markets } from "./markets.ts";
import { catalogueByName, matchAliases } from "./catalogue.ts";
import { regionOf } from "./preferences.ts";

// One reference repository per technology. Aliases deliberately exclude ambiguous verbs.
export const tech: Record<string,[string,string,string,string]> = {
  Rust:["rust-lang/rust","Systems","rust|rustlang","Build a file indexer with Cargo, ownership and error handling."],
  Go:["golang/go","Backend","golang|go lang|go developer|go engineer|go backend","Build a concurrent HTTP service with goroutines and channels."],
  Python:["python/cpython","Backend","python|django|fastapi","Write a data pipeline with typed functions, tests and a small API."],
  React:["react/react","Frontend","react|reactjs","Build an accessible search interface with components, state and hooks."],
  TypeScript:["microsoft/TypeScript","Language","typescript","Model an API with generics, type narrowing and runtime validation."],
  "Node.js":["nodejs/node","Runtime","node\\.js|nodejs","Stream a large dataset through an asynchronous HTTP server."],
  Java:["openjdk/jdk","Backend","java|spring boot","Create a Spring Boot service with persistence and integration tests."],
  Kotlin:["JetBrains/kotlin","Mobile","kotlin","Build a mobile client using coroutines and a declarative view."],
  Swift:["swiftlang/swift","Mobile","swift|swiftui","Build a SwiftUI app with local storage and async requests."],
  Kubernetes:["kubernetes/kubernetes","Infrastructure","kubernetes|k8s","Deploy a container with health checks and a rolling update."],
  "Next.js":["vercel/next.js","Frontend","next\\.js|nextjs","Ship a server-rendered catalog with dynamic routes and caching."],
  Vue:["vuejs/core","Frontend","vue|vuejs","Build a reactive form with composables and reusable components."],
  Flutter:["flutter/flutter","Mobile","flutter","Build a cross-platform tracker with widgets and local state."],
  PyTorch:["pytorch/pytorch","AI / ML","pytorch","Train a small classifier, compare validation scores and publish results."],
  Bun:["oven-sh/bun","Runtime","bun|bunjs","Build a TypeScript server with Bun’s runtime, test runner and bundler."],
  Zig:["ziglang/zig","Systems","zig|ziglang","Write a command-line parser with explicit memory allocation and tests."],
  Svelte:["sveltejs/svelte","Frontend","svelte|sveltekit","Build a reactive dashboard with stores, forms and routes."],
  Redis:["redis/redis","Database","redis","Add a cache with expiration and invalidation to an existing service."],
  Kafka:["apache/kafka","Infrastructure","kafka","Stream events through a producer and a fault-tolerant consumer."],
  Angular:["angular/angular","Frontend","angular","Build a routed Angular app with reactive forms and typed services."],
  Supabase:["supabase/supabase","Database","supabase","Connect a web app to a database with row-level access policies."],
  Ollama:["ollama/ollama","AI / ML","ollama","Run a local model and evaluate its answers on a set of examples."],
};
const matchers=Object.entries(tech).map(([name,[,,words]])=>[name,new RegExp(`\\b(?:${words})\\b`,"i")] as const);
export function matchTech(text:string){
  return matchers.filter(([name,re])=>re.test(text)||(name==="Go" && /(?:[,(/|] *Go\b|\bGo *(?:[,)/|]|and (?:Rust|Python)))/.test(text))).map(([name])=>name);
}
export type Mention={day:number;country:string;skills:string[]};
export type Job=Mention & {level:string;industry:string;title:string;url:string;source?:string;company?:string};
export type Issue={repo:string;title:string;id:number};
export type SnapshotSource={name:string;family:string;ok:boolean;count:number;error?:string};
export type Snapshot={
  end:string;days:number;stars:Record<string,number[]>;jobs:Job[];supply:Mention[];issues:Issue[];
  sources?:SnapshotSource[];
};
export const sum=(values:number[])=>values.reduce((a,b)=>a+b,0);
export const dateAt=(end:string,offset:number)=>new Date(Date.parse(end)-86400000*offset).toISOString().slice(0,10);
export function sourceFamily(source?:string):"Community"|"Remote boards"|"Company boards"{
  if(source==="remotive"||source==="remoteok"||source==="arbeitnow")return "Remote boards";
  if(source&&(source.startsWith("smartrecruiters")||source==="greenhouse"))return "Company boards";
  return "Community";
}
const classifiedMarkets=new Set(markets.slice(0,7).map(([name])=>name));
const placePattern=(place:string, customPlaces:string[]):RegExp|null=>{
  if(customPlaces.some(p=>p.toLowerCase()===place.toLowerCase()))return matchAliasesPattern(place);
  if(classifiedMarkets.has(place)||place==="Other"||place==="Worldwide")return null;
  return marketPattern(place);
};
const matchAliasesPattern=(place:string)=>new RegExp(`(?<![A-Za-z0-9])${place.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}(?![A-Za-z0-9])`,"i");
const titleMatchesPlace=(title:string, place:string, customPlaces:string[])=>{
  const pattern=placePattern(place,customPlaces);
  return pattern?pattern.test(title):false;
};
const inScope=(p:Job|Mention,f:Filters,start:number,end:number,customPlaces:string[],levelIndustry:boolean)=>{
  if(!(p.day>=start&&p.day<end))return false;
  // A specific place takes precedence over the region inferred from it.
  if(f.country!==defaults.country){
    if(p.country!==f.country&&!(levelIndustry&&titleMatchesPlace((p as Job).title,f.country,customPlaces)))return false;
  }else if(f.region!==defaults.region&&regionOf(p.country)!==f.region)return false;
  if(!levelIndustry)return true;
  const j=p as Job;
  if(f.level!==defaults.level&&j.level!==f.level)return false;
  if(f.industry!==defaults.industry&&j.industry!==f.industry)return false;
  if(f.sourceFacet!==defaults.sourceFacet&&sourceFamily(j.source)!==f.sourceFacet)return false;
  return true;
};
export function matchingJobs(data:Snapshot,f:Filters,customPlaces:string[]=[],lookback=0){
  const end=data.days-f.offset;
  return data.jobs.filter(job=>inScope(job,f,end-f.period-lookback,end,customPlaces,true));
}

export function rank(data:Snapshot,f:Filters,customPlaces:string[]=[]){
  return rankJobs(data,f,customPlaces,matchingJobs(data,f,customPlaces));
}

function rankJobs(data:Snapshot,f:Filters,customPlaces:string[],jobs:Job[]){
  const end=data.days-f.offset, start=end-f.period;
  const pool=data.supply.filter(p=>inScope(p,f,start,end,customPlaces,false));
  const hnJobs=jobs.filter(j=>!j.source||sourceFamily(j.source)==="Community");
  const rows=Object.entries(data.stars).map(([name,history])=>{
    const series=history.slice(Math.max(0,start),end);
    const stars=sum(series), prior=start>=f.period?sum(history.slice(start-f.period,start)):0;
    const growth=prior?Math.round((stars/prior-1)*100):null;
    const positions=jobs.filter(j=>j.skills.includes(name));
    const seekers=pool.filter(p=>p.skills.includes(name)).length;
    const stage=growth===null||stars/f.period<3?"Experimental":growth<=-15?"Declining":
      growth>=30?"Emerging":growth>=5?"Growing":"Mature";
    return {name,series,stars,growth,jobs:positions,seekers,stage};
  });
  const max=Math.max(1,...rows.map(r=>r.jobs.length));
  return rows.map(row=>{
    const count=row.jobs.length;
    const demand=Math.log1p(count)/Math.log1p(max);
    const supplyShare=pool.length?row.seekers/pool.length:0;
    const demandShare=hnJobs.length?hnJobs.filter(j=>j.skills.includes(row.name)).length/hnJobs.length:0;
    const competition=pool.length>=10&&count&&hnJobs.length?supplyShare/(supplyShare+demandShare):null;
    const momentum=Math.max(0,Math.min(1,0.5+(row.growth??0)/100));
    const score=!count||row.growth===null?null:Math.round(100*(0.45*demand+0.35*momentum+0.2*(1-(competition??0.5))));
    return {...row,competition,score,demand,
      demandLabel:!count?"—":demand>=.85?"Very high":demand>=.65?"High":demand>=.4?"Medium":"Low",
      competitionLabel:competition===null?"—":competition<.47?"Low":competition<.6?"Medium":"High"};
  }).sort((a,b)=>(b.score??-1)-(a.score??-1)||b.stars-a.stars);
}
export type Row=ReturnType<typeof rank>[number];
export type CatalogueOrCustom={name:string;aliases?:string[]};

export function mentionsTechnology(job:Job,name:string,aliases?:string[]){
  if(job.skills.includes(name))return true;
  if(Object.hasOwn(tech,name))return false;
  const words=aliases?.length?aliases:Object.hasOwn(catalogueByName,name)?catalogueByName[name].aliases:[name];
  return matchAliases(job.title,words);
}

export function unmeasuredRow(jobs:Job[],entry:CatalogueOrCustom):Row{
  const matches=jobs.filter(job=>mentionsTechnology(job,entry.name,entry.aliases));
  return {name:entry.name,series:[],stars:0,growth:null,jobs:[...new Map(matches.map(job=>[job.url,job])).values()],seekers:0,
    stage:"Unmeasured",competition:null,score:null,demand:0,demandLabel:"—",competitionLabel:"—"};
}

export function supplementRows(data:Snapshot,f:Filters,entries:CatalogueOrCustom[],customPlaces:string[]=[]):Row[]{
  return supplementalMatches(matchingJobs(data,f,customPlaces),entries);
}

function supplementalMatches(jobs:Job[],entries:CatalogueOrCustom[]){
  return entries.map(entry=>unmeasuredRow(jobs,entry)).filter(row=>row.jobs.length)
    .sort((a,b)=>b.jobs.length-a.jobs.length);
}

export function mergeRows(data:Snapshot,f:Filters,entries:CatalogueOrCustom[],customPlaces:string[]=[]):Row[]{
  return marketSnapshot(data,f,entries,customPlaces).rows;
}

export function marketSnapshot(data:Snapshot,f:Filters,entries:CatalogueOrCustom[],customPlaces:string[]){
  const jobs=matchingJobs(data,f,customPlaces);
  const rows=[...rankJobs(data,f,customPlaces,jobs),...supplementalMatches(jobs,entries)]
    .sort((a,b)=>(b.score??-1)-(a.score??-1)||b.jobs.length-a.jobs.length||b.stars-a.stars);
  return {jobs,rows};
}

// Item-based collaborative filtering: cosine similarity across matching postings.
export function recommend(rows:Row[],known:string[]){
  return rows.filter(r=>!known.includes(r.name)&&r.jobs.length).map(r=>{
    const similarities=known.map(skill=>{
      const total=rows.find(t=>t.name===skill)?.jobs.length??0;
      return total?r.jobs.filter(j=>j.skills.includes(skill)).length/Math.sqrt(total*r.jobs.length):0;
    });
    return {...r,fit:Math.max(0,...similarities),shared:r.jobs.filter(j=>known.some(s=>j.skills.includes(s))).length};
  }).sort((a,b)=>b.fit-a.fit||b.jobs.length-a.jobs.length);
}

/** Lead with a related skill only when several independent listings support it. */
export function brief(rows: Row[], known: string[]) {
  if (known.length) {
    for (const row of recommend(rows.filter(r => r.score !== null), known)) {
      const shared = new Set(row.jobs
        .filter(job => job.skills.some(skill => known.includes(skill)))
        .map(job => job.url)).size;
      if (shared >= 3) return {row, shared};
    }
  }
  const row = rows.find(r => r.score !== null);
  return row ? {row, shared: 0} : null;
}

const themes=[
  ["Performance diagnostics","slow performance regression latency bottleneck excessive cpu hangs timeout","Profile workloads and show which dependency introduced a slowdown."],
  ["Memory monitoring","memory leaks leak allocation heap oom usage","Track memory across releases and flag leaks in pull requests."],
  ["Build reliability","build compile compiler compilation install dependencies builds bundler","Reproduce failed builds in a disposable, shareable environment."],
  ["Authentication testing","authentication login token auth oauth permissions unauthorized","Simulate expired sessions and permission failures before release."],
  ["Crash reporting","crash crashes panic segfault unexpected exception segmentation fault","Group related crashes and generate a minimal reproduction."],
  ["Documentation checks","documentation docs example examples tutorial outdated missing guide","Test code examples against new library versions automatically."],
];
// Nearest topic by TF-IDF cosine. Require an exact vocabulary hit, retain evidence.
export function problems(issues:Issue[]){
  const words=(s:string)=>new Set(s.toLowerCase().match(/[a-z]+/g));
  const docs=issues.map(i=>words(i.title));
  const groups=themes.map(([title,keywords,idea])=>({title,idea,terms:[...words(keywords)].map(term=>({
    term,weight:Math.log((docs.length+1)/(docs.filter(d=>d.has(term)).length+1))+1
  })),issues:[] as Issue[]}));
  docs.forEach((doc,index)=>{
    const matches=groups.map(group=>({group,value:sum(group.terms.map(t=>doc.has(t.term)?t.weight**2:0))/
      Math.sqrt(sum(group.terms.map(t=>t.weight**2)))})).sort((a,b)=>b.value-a.value);
    if(matches[0].value)matches[0].group.issues.push(issues[index]);
  });
  return groups.filter(g=>g.issues.length>=2).sort((a,b)=>b.issues.length-a.issues.length);
}
