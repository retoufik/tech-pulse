"use client";
import {useEffect,useState} from "react";
import {ArrowRight} from "lucide-react";
import Link from "next/link";
import {Growth,Logo,Select,Stage} from "./Elements";
import {Trends} from "./Trends";
import {Evidence,Save,type Actions} from "./Rankings";
import {problems,tech,unmeasuredRow,type Job,type Filters,type Snapshot,type Row} from "@/lib/radar";
import {catalogueByName} from "@/lib/catalogue";
import {jobSearchLinks} from "@/lib/sources";
import {getCareerContextSync,type CareerContext} from "@/lib/career-context";


type Props={rows:Row[];jobs:Job[];actions:Actions;data:Snapshot;f:Filters;replay:()=>void};
export function Compare({rows,jobs,actions,data,f,replay}:Props){
  const [names,choose]=useState(["Python","Java","Rust"]);
  const chosen=names.map(name=>rows.find(r=>r.name===name)??unmeasuredRow(jobs,{name}));
  const best=[...chosen].sort((a,b)=>b.jobs.length-a.jobs.length)[0];
  const tied=chosen.filter(r=>r.jobs.length===best.jobs.length);
  return <>
    <div className="decision-grid">
      {chosen.map((r,i)=><section className="panel item" key={i}>
        <div className="spread"><div className="inline"><Logo name={r.name}/><Select label={`Technology ${i+1}`} items={[...Object.keys(tech),...Object.keys(catalogueByName)].filter(n=>n===r.name||!names.includes(n)).slice(0,150)} value={r.name} onChange={v=>choose(names.map((n,k)=>k===i?v:n))}/></div>
        <Save row={r} actions={actions}/></div>
        <dl>{[["Opportunity",r.score===null?"—":`${r.score} / 100`],["Hiring posts",r.jobs.length],["New GitHub stars",r.series.length?r.stars.toLocaleString("en-US"):"—"],["Star growth",<Growth key="g" value={r.growth}/>],["Competition",r.competitionLabel],["Lifecycle",<Stage key="s" row={r}/>]].map(([key,value])=><div className="spread" key={String(key)}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
        <button onClick={()=>actions.analyze(r)} className="action-link">View analysis <ArrowRight size={15}/></button>
      </section>)}
    </div>
    <div className="spread summary"><p>{best.jobs.length?`${tied.map(t=>t.name).join(" and ")} ${tied.length>1?"tie for":"leads in"} hiring mentions (${best.jobs.length}) in this sample. ${best.jobs.length<10?"Too few posts for a confident recommendation.":""}`:"No matching hiring posts. Try a longer period or a broader market."}</p>
</div>
    <Trends data={data} f={f} names={names} info={actions.info} replay={replay}/>
  </>;
}

export function Careers({rows,jobs,known,country,region}:{rows:Row[];jobs:Job[];known:string[];country:string;region:string;}){
  const [language,setLanguage]=useState(known[0]||"Python");
  const [context,setContext]=useState<CareerContext>(()=>getCareerContextSync(country,region));
  useEffect(()=>{
    let alive=true;
    const controller=new AbortController();
    fetch(`/api/career-context?country=${encodeURIComponent(country)}&region=${encodeURIComponent(region)}`,{signal:controller.signal}).then(r=>r.ok?r.json():null).then(value=>{if(alive&&value)setContext(value);}).catch(()=>undefined);
    return ()=>{alive=false;controller.abort();};
  },[country,region]);
  const links=jobSearchLinks(language,region);
  const measured=Object.hasOwn(tech,language);
  const catalogue=catalogueByName[language];
  const evidence=rows.find(r=>r.name===language)??unmeasuredRow(jobs,{name:language});
  return <div className="career-layout">
    <section className="panel item copy">
      <div className="spread career-picker">
        <Select label="Career language" value={language} items={[...new Set([language,...Object.keys(tech),...Object.keys(catalogueByName)])]} onChange={setLanguage}/>
  
      </div>
      <h2>{language} jobs · {country==="Worldwide"?region:country}</h2>
      <Evidence key={language} r={evidence}/>
      <details><summary>Search public job boards</summary><div className="copy">
      {links.map(link=><a className="job" key={link.url} href={link.url} target="_blank" rel="noreferrer">{link.label} ↗</a>)}</div></details>
    </section>
    <aside className="panel item copy">
      <h2>Market context</h2>
      <p>{context.country} · {context.asOf}</p>
      {!context.guideFound&&<p>Select a country to check for local guidance. Coverage varies by market.</p>}
      <details><summary>Rules & plans</summary><div className="copy"><h3>Country rules</h3><p>{context.rules.text}</p><h3>Economic priorities</h3><p>{context.plans.text}</p>{[...context.rules.sources,...context.plans.sources].filter((source,i,all)=>all.findIndex(item=>item.url===source.url)===i).slice(0,4).map(source=><a className="job" key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div></details>
<details><summary>Public indicators</summary><div className="copy"><dl>{[["World Bank · GDP growth",context.indicators.worldBank.value===null?"Not measured":`${context.indicators.worldBank.value} ${context.indicators.worldBank.units}`],["WHO · life expectancy",context.indicators.who.value===null?"Not measured":`${context.indicators.who.value} ${context.indicators.who.units}`],["Country",context.country],["Indicator year",`${context.indicators.worldBank.year} / ${context.indicators.who.year}`]].map(([key,value])=><div className="spread" key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl><p>{context.indicators.worldBank.source} / {context.indicators.who.source}. Missing values stay blank rather than being invented.</p></div></details>
<details><summary>Consequences & risks</summary><div className="copy"><p>{context.risks.text}</p>{context.risks.sources.map(source=><a className="job" key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div></details>
      <p>Check official sources before making career decisions.</p>
      {measured?<><h3>Practice {language}</h3><p>{tech[language][3]}</p></>:catalogue&&<p>{catalogue.description}</p>}
    </aside>
  </div>;
}

export function Ideas({data}:{data:Snapshot}){
  const groups=problems(data.issues);
  return <>
    <p className="notice">{data.issues.length} issues from the past 30 days, grouped by title similarity. Each repository contributes up to 50 issues.</p>
    <div className="decision-grid ideas-grid">{groups.map(g=>{
      const count=new Set(g.issues.map(i=>i.repo)).size;
      const score=Math.round(60*g.issues.length/groups[0].issues.length+40*count/new Set(data.issues.map(i=>i.repo)).size);
      return <section key={g.title} className="panel item copy">
        <div className="category">Signal score · {score}/100</div><h2>{g.title}</h2><p>{g.issues.length} related issues in {count} repositories</p><p>{g.idea}</p><details><summary>Inspect examples</summary>{g.issues.slice(0,8).map(i=><a className="job" key={i.repo+i.id} href={`https://github.com/${i.repo}/issues/${i.id}`} target="_blank" rel="noreferrer">{i.repo} · {i.title} ↗</a>)}</details>
      </section>;
    })}</div>
    <p className="notice">Signal score: 60% issue volume relative to the largest group and 40% share of repositories affected.</p>
  </>;
}
export function Alerts({rows,threshold,change,actions}:{rows:Row[];threshold:string;change:(v:string)=>void;actions:Actions}){
  const matches=rows.filter(r=>r.growth!==null&&r.growth>=parseInt(threshold));
  return <section className="panel item copy" id="alerts"><div className="spread"><h2>Growth alerts</h2><Select label="Growth threshold" value={threshold} onChange={change} items={["10% or more","25% or more","50% or more","Off"]}/></div><p>In-app alerts for technologies in your watchlist. Your watchlist and alert settings are saved in this browser.</p>{matches.map(r=><button key={r.name} className="job inline" onClick={()=>actions.analyze(r)}><Logo name={r.name} size={22}/>{r.name} reached <Growth value={r.growth}/> star growth.</button>)}{!!rows.length&&!matches.length&&<p>{threshold=== "Off"?"Alerts paused.":"No saved technologies reached this threshold."}</p>}{!rows.length&&<Link className="action-link" href="/">Bookmark technologies on Radar <ArrowRight size={16}/></Link>}</section>;
}
