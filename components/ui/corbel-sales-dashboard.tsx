"use client";
/**
 * Corbel — Sales Analytics Dashboard by Code and Chill, adapted for TechPulse.
 * Original source: https://21st.dev/@codeandchill/components/corbel-sales-dashboard
 * The Corbel style tokens and visual structure are retained; all displayed figures
 * are computed from the TechPulse snapshot and current filtered opportunity rows.
 */

import {useEffect,useMemo,useState,type ReactNode} from "react";
import {MotionConfig,motion,useReducedMotion} from "motion/react";
import {ArrowUpRight,BriefcaseBusiness,ChartColumn,Database} from "lucide-react";
import {TechnologyTrends, LearningSpotlight} from "../radar/MarketPanels";
import type {Row,Snapshot} from "@/lib/radar";

export type CorbelTheme="light"|"dark";
type AppearanceMode="system"|CorbelTheme;

export interface CorbelAppFrameProps {children:ReactNode}
export interface CorbelDashboardProps {
  data:Snapshot;
  rows:Row[];
  period:number;
  country:string;
  region:string;
  onAnalyze:(row:Row)=>void;
}

const EXPO:[number,number,number,number]=[0.16,1,0.3,1];
const number=(value:number)=>Math.round(value).toLocaleString("en-US");


export function CorbelAppFrame({children}:CorbelAppFrameProps){
  const [mode,setMode]=useState<AppearanceMode>("system");
  const [systemTheme,setSystemTheme]=useState<CorbelTheme>("light");
  useEffect(()=>{
    const media=window.matchMedia("(prefers-color-scheme: dark)");
    const update=()=>setSystemTheme(media.matches?"dark":"light");
    update();
    media.addEventListener("change",update);
    return ()=>media.removeEventListener("change",update);
  },[]);
  const theme=mode==="system"?systemTheme:mode;
  return <MotionConfig reducedMotion="user">
    <div className="cb corbel-frame" data-theme={theme}>
      <div popover="auto" id="appearance">
        <strong>Appearance</strong>
        <div className="corbel-frame-controls">
          <label htmlFor="corbel-appearance">Mode</label>
          <select id="corbel-appearance" aria-label="Appearance mode" value={mode} onChange={event=>setMode(event.target.value as AppearanceMode)}>
            <option value="system">System · {systemTheme}</option><option value="light">Light</option><option value="dark">Dark</option>
          </select>
        </div>
      </div>
      <div className="corbel-frame-content">{children}</div>
    </div>
  </MotionConfig>;
}

export function CorbelSalesDashboard({data,rows,period,country,region,onAnalyze}:CorbelDashboardProps){
  const reduce=useReducedMotion();
  const posts=useMemo(()=>[...new Map(rows.flatMap(row=>row.jobs).map(job=>[job.url,job])).values()],[rows]);
  const measured=rows.filter(row=>row.score!==null);
  const best=measured[0]??null;
  const activeSources=data.sources?.filter(source=>source.ok&&source.count>0)??[];
  const market=country==="Worldwide"?region:country;
  const cards=[
    {label:"Distinct hiring posts",value:number(posts.length),note:`${market} · last ${period} days`,icon:BriefcaseBusiness},
    {label:"Scored technologies",value:number(measured.length),note:`of ${number(rows.length)} in this view`,icon:ChartColumn},
    {label:"Top technology",value:best?.name??"No score",note:best?`${best.score} / 100 opportunity score`:"Waiting for evidence",icon:ArrowUpRight},
    {label:"Snapshot sources",value:number(activeSources.length),note:activeSources.length?activeSources.map(source=>source.name).join(" · "):"No source report available",icon:Database},
  ];
  return <section className="corbel-pulse" aria-label="Opportunity analytics overview">
    <div className="corbel-pulse-kpis">{cards.map(({label,value,note,icon:Icon},index)=><motion.article key={label} className="corbel-pulse-kpi" initial={reduce?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.55,ease:EXPO,delay:index*.06}}><h3>{label}<Icon size={15}/></h3><strong title={value}>{value}</strong><small>{note}</small></motion.article>)}</div>
    <div className="corbel-pulse-grid">
      <TechnologyTrends rows={rows} onAnalyze={onAnalyze} />
      {best && <LearningSpotlight best={best} onAnalyze={onAnalyze} />}
    </div>
  </section>;
}

export default CorbelSalesDashboard;
