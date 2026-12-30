import {matchTech,type Job,type SnapshotSource} from "./radar.ts";
import {catalogue} from "./catalogue.ts";
import {matchAliases} from "./catalogue.ts";
import {classifyCountry,classify} from "./markets.ts";
import {inspectInput,safeHttpUrl,sanitizeText} from "./input-safety.ts";

export type SourceResult={name:string;family:string;ok:boolean;count:number;error?:string};

function stripHtml(text:string){
  return sanitizeText(text.replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#x27;/g,"'"),500);
}
function safeUrl(value:unknown):string|null{return typeof value==="string"?safeHttpUrl(value):null;}
function catalogueSkills(text:string):string[]{
  return catalogue.filter(entry=>matchAliases(text,entry.aliases)).map(entry=>entry.name);
}
function skillsFor(text:string):string[]{
  return [...new Set([...matchTech(text),...catalogueSkills(text)])];
}
function dayFrom(value:string|number|undefined,dayIndex:(date:string)=>number):number{
  if(typeof value==="number")return dayIndex(new Date(value*1000).toISOString());
  if(typeof value=== "string")return dayIndex(value);
  return -1;
}
function normalizedJob(input:{day:number;country:string;skills:string[];level:string;industry:string;title:string;url:string;source:string;company?:string}):Job|null{
  if(input.day<0||input.skills.length===0||!safeUrl(input.url))return null;
  const title=stripHtml(input.title).slice(0,100);
  if(!title||hasUnsafeTitle(title))return null;
  return {...input,title,url:safeUrl(input.url)!};
}
function hasUnsafeTitle(title:string){return !inspectInput(title,"search").safe;}

export function parseRemotive(payload:unknown,dayIndex:(date:string)=>number):Job[]{
  if(!payload||typeof payload!=="object")return [];
  const p=payload as {jobs?:unknown};
  if(!Array.isArray(p.jobs))return [];
  const jobs:Job[]=[];
  for(const item of p.jobs.slice(0,1000)){
    if(!item||typeof item!=="object")continue;
    const r=item as Record<string,unknown>; const title=stripHtml(typeof r.title==="string"?r.title:"");
    const text=`${title} ${Array.isArray(r.tags)?r.tags.filter(t=>typeof t==="string").join(" "):""}`;
    const skills=skillsFor(text); if(!skills.length)continue;
    const country=classifyCountry(`${typeof r.candidate_required_location=== "string"?r.candidate_required_location:""} ${title}`);
    const job=normalizedJob({day:dayFrom(r.publication_date as string,dayIndex),country,skills,...classify(title),title,source:"remotive",company:typeof r.company_name=== "string"?sanitizeText(r.company_name,100):undefined,url:typeof r.url=== "string"?r.url:""});
    if(job)jobs.push(job);
  }
  return jobs;
}

export function parseRemoteOk(payload:unknown,dayIndex:(date:string)=>number):Job[]{
  if(!Array.isArray(payload))return [];
  const jobs:Job[]=[];
  for(const item of payload.slice(1,1001)){
    if(!item||typeof item!=="object")continue;
    const r=item as Record<string,unknown>; if(!r.position||!r.apply_url)continue;
    const title=stripHtml(String(r.position)); const text=`${title} ${Array.isArray(r.tags)?r.tags.filter(t=>typeof t=== "string").join(" "):""}`;
    const skills=skillsFor(text); if(!skills.length)continue;
    const location=typeof r.location=== "string"?r.location:"Worldwide";
    const job=normalizedJob({day:dayFrom(typeof r.date=== "string"?r.date:typeof r.epoch=== "number"?String(r.epoch):undefined,dayIndex),country:classifyCountry(`${location} ${title}`),skills,...classify(title),title,source:"remoteok",company:typeof r.company=== "string"?sanitizeText(r.company,100):undefined,url:typeof r.apply_url=== "string"?r.apply_url:""});
    if(job)jobs.push(job);
  }
  return jobs;
}

export function parseArbeitnow(payload:unknown,dayIndex:(date:string)=>number):Job[]{
  if(!payload||typeof payload!=="object")return [];
  const p=payload as {data?:unknown}; if(!Array.isArray(p.data))return [];
  const jobs:Job[]=[];
  for(const item of p.data.slice(0,1000)){
    if(!item||typeof item!=="object")continue;
    const r=item as Record<string,unknown>; const title=stripHtml(typeof r.title=== "string"?r.title:"");
    const text=`${title} ${Array.isArray(r.tags)?r.tags.filter(t=>typeof t=== "string").join(" "):""}`;
    const skills=skillsFor(text); if(!skills.length)continue;
    const location=typeof r.location=== "string"?r.location:"Worldwide";
    const job=normalizedJob({day:dayFrom(typeof r.created_at=== "number"?r.created_at:undefined,dayIndex),country:classifyCountry(`${location} ${title}`),skills,...classify(title),title,source:"arbeitnow",company:typeof r.company_name=== "string"?sanitizeText(r.company_name,100):undefined,url:typeof r.url=== "string"?r.url:""});
    if(job)jobs.push(job);
  }
  return jobs;
}

export function parseGreenhouse(payload:unknown,dayIndex:(date:string)=>number):Job[]{
  if(!payload||typeof payload!=="object")return [];
  const p=payload as {jobs?:unknown}; if(!Array.isArray(p.jobs))return [];
  const jobs:Job[]=[];
  for(const item of p.jobs.slice(0,1000)){
    if(!item||typeof item!=="object")continue;
    const r=item as Record<string,unknown>; const title=stripHtml(typeof r.name=== "string"?r.name:"");
    const location=typeof r.location=== "object"&&r.location&&typeof (r.location as Record<string,unknown>).name=== "string"?(r.location as Record<string,unknown>).name as string:"Worldwide";
    const skills=skillsFor(title); if(!skills.length)continue;
    const job=normalizedJob({day:dayFrom(typeof r.first_published=== "string"?r.first_published:undefined,dayIndex),country:classifyCountry(`${location} ${title}`),skills,...classify(title),title,source:"greenhouse",company:"Greenhouse company",url:typeof r.absolute_url=== "string"?r.absolute_url:""});
    if(job)jobs.push(job);
  }
  return jobs;
}

export function parseSmartRecruiters(payload:unknown,org:string,dayIndex:(date:string)=>number):Job[]{
  if(!payload||typeof payload!=="object")return [];
  const p=payload as {content?:unknown}; if(!Array.isArray(p.content))return [];
  const jobs:Job[]=[];
  for(const item of p.content.slice(0,1000)){
    if(!item||typeof item!=="object")continue;
    const r=item as Record<string,unknown>; const title=stripHtml(typeof r.name=== "string"?r.name:"");
    const skills=skillsFor(title); if(!skills.length)continue;
    const location=typeof r.location=== "object"&&r.location&&typeof (r.location as Record<string,unknown>).country=== "string"?(r.location as Record<string,unknown>).country as string:"";
    const id=typeof r.id=== "string"&&/^\d+$/.test(r.id)?r.id:""; if(!id)continue;
    const job=normalizedJob({day:dayFrom(typeof r.releasedDate=== "string"?r.releasedDate:undefined,dayIndex),country:classifyCountry(`${location} ${title}`),skills,...classify(title),title:`${org} | ${title}`,source:`smartrecruiters-${org.toLowerCase()}`,company:org,url:`https://jobs.smartrecruiters.com/${encodeURIComponent(org)}/${id}`});
    if(job)jobs.push(job);
  }
  return jobs;
}

export const regionSources:Record<string,string[]>={
  "Worldwide":["remotive","remoteok","smartrecruiters-alten","greenhouse","hn"],
  "North America":["greenhouse","smartrecruiters-alten","remotive","remoteok","hn"],
  "Europe":["arbeitnow","greenhouse","smartrecruiters-alten","remotive","remoteok","hn"],
  "MENA / North Africa":["smartrecruiters-alten","smartrecruiters-devoteam","remotive","remoteok","arbeitnow","hn"],
  "Sub-Saharan Africa":["remotive","remoteok","hn"],
  "South Asia":["smartrecruiters-alten","greenhouse","remotive","remoteok","hn"],
  "East Asia":["greenhouse","remotive","remoteok","hn"],
  "Latin America":["remotive","remoteok","greenhouse","hn"],
  "Oceania":["greenhouse","remotive","remoteok","hn"],
};

export function jobSearchLinks(language:string,region:string):{label:string;url:string}[]{
  const safe=inspectInput(language,"search").safe?sanitizeText(language,40):"";
  if(!safe)return [];
  const q=encodeURIComponent(safe); const links:{label:string;url:string}[]=[];
  links.push({label:"Remotive",url:`https://remotive.com/?search=${q}`});
  links.push({label:"RemoteOK",url:`https://remoteok.com/remote-${decodeURIComponent(q).toLowerCase().replace(/[^a-z0-9]+/g,"-")}-jobs`});
  links.push({label:"Arbeitnow",url:`https://www.arbeitnow.com/job-board/?q=${q}`});
  if(regionSources[region]?.some(s=>s.startsWith("greenhouse"))) links.push({label:"Greenhouse",url:`https://boards.greenhouse.io/?${q}`});
  links.push({label:"SmartRecruiters",url:`https://jobs.smartrecruiters.com/?q=${q}`});
  return links;
}

export function dedupeJobs(jobs:Job[]):Job[]{
  const map=new Map<string,Job>();
  for(const job of jobs){
    const url=safeUrl(job.url); if(!url)continue;
    const key=url.replace(/#.*$/,"").replace(/\/$/,"").toLowerCase();
    const existing=map.get(key);
    if(existing && existing.source===job.source)continue;
    if(existing && existing.source?.startsWith("hn"))continue;
    if(existing && job.source?.startsWith("hn")){map.set(key,{...job,url});continue;}
    if(!existing)map.set(key,{...job,url});
  }
  return [...map.values()].sort((a,b)=>b.day-a.day);
}

export function buildSnapshotReport(results:SourceResult[]):SnapshotSource[]{
  return results.map(r=>({name:r.name,family:r.family,ok:r.ok,count:r.count,...(r.error?{error:"adapter failed"}:{})}));
}

export const sourceAdapters={remotive:{name:"remotive",family:"Remote boards",url:"https://remotive.com/api/remote-jobs?limit=1000",parse:parseRemotive},remoteok:{name:"remoteok",family:"Remote boards",url:"https://remoteok.com/api",parse:parseRemoteOk},arbeitnow:{name:"arbeitnow",family:"Remote boards",url:"https://www.arbeitnow.com/api/job-board-api",parse:parseArbeitnow}} as const;
