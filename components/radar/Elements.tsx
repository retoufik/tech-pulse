import {ArrowDownRight,ArrowUpRight,ChevronDown,X} from "lucide-react";
import {useEffect,useRef,type ReactNode} from "react";
import Image from "next/image";
import type {Row,Snapshot,Filters} from "@/lib/radar";
import {tech} from "@/lib/radar";

export function Logo({name,size=28}:{name:string;size?:number}){
  if(Object.hasOwn(tech,name)){
    const slug=name.toLowerCase().replaceAll(".","").replaceAll("+","plus");
    return <Image alt="" unoptimized src={`/tech/${slug}.svg`} width={size} height={size} style={{height:size,width:size,objectFit:"contain"}}/>;
  }
  const letters=name.replace(/[^\p{L}\p{N}]/gu," ").trim().split(/\s+/).slice(0,2).map(v=>v[0]).join("").toUpperCase();
  return <span className="monogram" aria-label={name} style={{width:size,height:size,fontSize:Math.max(10,size*.38)}}>{letters||"?"}</span>;
}
export function Growth({value}:{value:number|null}){
  return value===null?<>—</>:<span className={`growth ${value<0?"down":""}`}>{value<0?<ArrowDownRight size={16}/>:<ArrowUpRight size={16}/>}{value>0?"+":""}{value}%</span>;
}
export function Stage({row}:{row:Row}){
  return <span className={`stage ${row.stage}`}><i/>{row.stage}</span>;
}
export function Select({value,items,label,onChange,icon}:{value:string;items:string[];label:string;onChange:(s:string)=>void;icon?:ReactNode}){
  return <label className="control choice">{icon}{value}<ChevronDown size={15}/><select aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>{items.map(s=><option key={s}>{s}</option>)}</select></label>;
}
export function Dialog({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const el=ref.current!;
    el.showModal();
    return ()=>el.close();
  },[]);
  return <dialog aria-label={title} ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="dialog-body"><div className="spread"><h2>{title}</h2><button className="icon-btn" aria-label="Close" onClick={close}><X size={20}/></button></div>{children}</div>
  </dialog>;
}
export function Method({data,rows,f}:{data:Snapshot;rows:Row[];f:Filters}){
  const sources=data.sources?.filter(source=>source.ok)??[];
  const sourceBreakdown=sources.length?sources.map(source=>`${source.count} ${source.name}`).join(" · "):"No source report recorded";
  const classified=f.country!=="Worldwide"?`Market: ${f.country}`:`Region: ${f.region}`;
  return <div className="copy">
    <h3>Opportunity score · 0–100</h3>
    <p>{classified}. This view uses {f.period} days, {f.level.toLowerCase()}, {f.industry.toLowerCase()}, and {f.sourceFacet.toLowerCase()}. 45% job demand + 35% GitHub momentum + 20% inverse competition. Scores compare this sample only. A missing baseline or no matching jobs leaves the score blank.</p>
    <h3>Source breakdown</h3>
    <p>{sourceBreakdown}. Snapshot: {data.end}. HN carries historical hiring and job-seeker data; Remotive, RemoteOK, Arbeitnow and company boards provide current postings and may not cover older replay windows.</p>
    <h3>GitHub momentum</h3>
    <p>We count new stars on one reference repository per technology via <a href="https://play.clickhouse.com/" target="_blank" rel="noreferrer">ClickHouse GitHub events</a>. Growth compares consecutive equal periods. Momentum is 50 plus the growth percentage, capped at 0 and 100. GitHub data is global.</p>
    <h3>Job demand</h3>
    <p>We match skill names across the listed source postings and title text. Demand counts all included sources in this view. Posts can mention several skills or roles. Coverage is partial and varies by month and location. For unclassified countries and custom places, this view text-matches posting titles and labels those matches as not classified.</p>
    <p>Demand = log(1 + matching posts) divided by the highest such value. Very high starts at 85%, high at 65%, medium at 40%.</p>
    <h3>Competition estimate</h3>
    <p>HN job-seeker share (S) is compared with the share of <strong>HN hiring posts</strong> (D), using Competition = S / (S + D). This proxy cannot measure actual applicants. With fewer than 10 HN seeker posts we show a dash and use neutral 50%. Non-HN sources do not change this calibration.</p>
    <h3>Lifecycle</h3>
    <p>Under 3 stars per day or missing history: experimental. Otherwise growth of at least 30% is emerging, 5% is growing, and a drop of at least 15% is declining. The rest are mature. Unmeasured catalogue and custom languages show no score; <strong>{rows.filter(row=>row.score===null).length}</strong> rows in this view are unmeasured or missing a baseline.</p>
  </div>;
}
