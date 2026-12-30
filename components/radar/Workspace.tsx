"use client";
import {useState} from "react";
import Brief from "./Brief";
import PageHeading from "@/components/ui/PageHeading";
import {usePathname} from "next/navigation";
import {CalendarDays,SlidersHorizontal,History,X} from "lucide-react";
import {defaults,type Row,type Filters,type Snapshot} from "@/lib/radar";
import {countries,periods,regions,sourceFacets} from "@/lib/preferences";
import {useMarket} from "./useMarket";
import {chooseCountry} from "@/lib/discovery";
import {FilterEditor,FilterChips,SearchResults} from "./Discovery";
import {Dialog,Method,Select} from "./Elements";
import {Rankings,Details} from "./Rankings";
import {Compare,Careers,Ideas,Alerts} from "./Decisions";
import {AddEntryDialog} from "./AddEntryDialog";
import {catalogueByName} from "@/lib/catalogue";
import {ExpandingSearchBar} from "@/components/ui/expanding-search-bar";
import {CorbelSalesDashboard} from "@/components/ui/corbel-sales-dashboard";

const intro:Record<string,[string,string]>={
  compare:["Compare technologies","Choose three tools to compare hiring demand and GitHub activity."],
  careers:["Career research","Find roles that mention a skill and check local working conditions."],
  ideas:["Project ideas","Explore recurring problems developers reported on GitHub."],
  watchlist:["Watchlist","Track growth and hiring demand for your saved technologies."],
};
export default function Workspace({data}:{data:Snapshot}){
  const page=usePathname().slice(1)||"radar";
  const {prefs,update,f,rows,jobs,saved,index,date,offset,setOffset,apply,active}=useMarket(data,page);
  const [term,search]=useState("");
  const [entryKind,setEntryKind]=useState<"language"|"place"|null>(null);
  const [modal,open]=useState<"Data & methodology"|"Replay history"|"Filter opportunities"|null>(null);
  const [profile,select]=useState("");
  const selected=(page==="watchlist"?saved:rows).find(row=>row.name===profile);
  const guide=Object.hasOwn(catalogueByName,profile)?catalogueByName[profile]:null;
  const replay=()=>open("Replay history");
  const actions={saved:prefs.saved,analyze:(row:Row)=>select(row.name),info:()=>{select("");open("Data & methodology");},
    filter:()=>open("Filter opportunities"),active,
    toggle:(name:string)=>update({saved:prefs.saved.includes(name)?prefs.saved.filter(v=>v!==name):[...prefs.saved,name]})};
  const noJobs=rows.every(row=>!row.jobs.length);
  const results=index&&term?<SearchResults key={term} index={index} term={term} select={select} clear={()=>search("")} filter={actions.filter}/>:null;
  return <div className="workspace">
    {page==="radar"&&!term&&<Brief rows={rows} known={prefs.skills} date={date} period={f.period} analyze={actions.analyze}
      reset={()=>apply(defaults)}/>}
    <div className="spread headline">
      {page==="radar"?term?<h1>Search opportunities</h1>:<h2>Market overview</h2>:<PageHeading title={intro[page][0]}>{intro[page][1]}</PageHeading>}
      {page!=="ideas"&&<MarketControls f={f} active={active} onMarket={actions.filter} setPeriod={period=>apply({...f,period})}>
        {index&&<ExpandingSearchBar index={index} term={term} onSearch={search} onTechnology={select}/>}
      </MarketControls>}
    </div>
    {page!=="ideas"&&<FilterChips filters={f} apply={apply}/>}
    {offset>0&&<div className="notice inline filters"><button onClick={()=>setOffset(0)}><History size={14}/> As of {date} <X size={14}/></button></div>}
    {page==="radar"&&noJobs&&!term&&<p className="notice">No hiring posts match tracked technologies. Try a longer period or broader filters.</p>}
    {results}
    {page==="radar"&&!term&&<>
      <CorbelSalesDashboard data={data} rows={rows} period={f.period} country={f.country} region={f.region} onAnalyze={actions.analyze}/>
      <div id="rankings"><Rankings rows={rows} actions={actions} title="Opportunity rankings"/></div>
    </>}
    {page==="compare"&&<Compare jobs={jobs} rows={rows} actions={actions} data={data} f={f} replay={replay}/>}
    {page==="ideas"&&<Ideas data={data}/>}
    {page==="careers"&&<Careers rows={rows} jobs={jobs} known={prefs.skills} country={f.country} region={f.region}/>}
    {page==="watchlist"&&!term&&<>
      <Alerts rows={saved} actions={actions} threshold={prefs.threshold} change={threshold=>update({threshold})}/>
      {!!saved.length&&<Rankings rows={saved} actions={actions} title="Your shortlist"/>}
    </>}
    <footer className="spread"><span>Data through {date} · UTC</span><button onClick={actions.info}>How we read the data</button></footer>
    {entryKind&&<Dialog title={`Add a ${entryKind}`} close={()=>setEntryKind(null)}><AddEntryDialog kind={entryKind} close={()=>setEntryKind(null)} onAdd={entry=>{
      if(entryKind==="place"&&typeof entry=== "string")update({customPlaces:[...new Set([...prefs.customPlaces,entry])],filters:chooseCountry({...f,offset:0},entry)});
      if(entryKind==="language"&&typeof entry!== "string")update({customLanguages:[...prefs.customLanguages.filter(c=>c.name!==entry.name),entry],saved:[...new Set([...prefs.saved,entry.name])]});
      setEntryKind(null);
    }}/></Dialog>}
    {profile&&(selected||guide)&&<Dialog title={profile} close={()=>select("")}>
      {selected?<Details r={selected} actions={actions}/>:guide&&<div className="copy">
        <p>{guide.category} · Catalogue guide</p><p>{guide.description}</p>
        <h3>Try a project</h3><p>{guide.idea}</p>
        <p>No measured GitHub history or score for this technology.</p>
        {index&&<button className="control" onClick={()=>{select("");search(guide.name);}}>Search job posts</button>}
      </div>}
    </Dialog>}
    {modal&&<Dialog title={modal} close={()=>open(null)}>
      {modal==="Data & methodology"&&<Method data={data} rows={rows} f={f}/>}
      {modal==="Filter opportunities"&&<FilterEditor term={term} watchlist={page==="watchlist"} rows={page==="watchlist"?saved:rows} custom={prefs.customLanguages} initial={f} data={data} places={prefs.customPlaces} countries={countries} regions={regions} sources={sourceFacets}
        apply={next=>{apply(next);open(null);}} add={kind=>{open(null);setEntryKind(kind);}}/>}
      {modal==="Replay history"&&<div className="copy">
        <p>Move the end of the selected period back by up to 60 days.</p>
        <strong>{date}</strong><input aria-label="Days before latest snapshot" type="range" min="0" max="60" value={60-offset} onChange={e=>setOffset(60-Number(e.target.value))}/>
        <div className="spread"><button onClick={()=>setOffset(0)}>Latest</button><button className="control primary" onClick={()=>open(null)}>View period</button></div>
      </div>}
    </Dialog>}
  </div>;
}


function MarketControls({f,active,onMarket,setPeriod,children}:{
  f:Filters;active:number;onMarket:()=>void;setPeriod:(period:number)=>void;children:React.ReactNode
}){
  return <div className="inline scope">
    {children}
        <button className="control" onClick={onMarket}><SlidersHorizontal size={16}/>Filters {active||""}</button>
        <Select icon={<CalendarDays size={17}/>} label="Time period" items={periods.map(p=>`Last ${p} days`)} value={`Last ${f.period} days`} onChange={v=>setPeriod(Number(v.split(" ")[1]))}/>
  </div>;
}
