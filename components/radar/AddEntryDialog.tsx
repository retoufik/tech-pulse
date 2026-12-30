"use client";

import {useState} from "react";
import {inspectInput,sanitizeText} from "@/lib/input-safety";
import type {CustomLanguage} from "@/lib/preferences";

export function AddEntryDialog({kind,close,onAdd}:{kind:"language"|"place";close:()=>void;onAdd:(entry:string|CustomLanguage)=>void}){
  const [name,setName]=useState("");
  const [aliases,setAliases]=useState("");
  const [repo,setRepo]=useState("");
  const inspection=name?inspectInput(name,"name"):null;
  const unsafe=inspection? !inspection.safe:false;
  const repoUnsafe=repo?(!/^([A-Za-z0-9_.-]{1,39})\/([A-Za-z0-9_.-]{1,100})$/.test(repo)||!inspectInput(repo,"search").safe):false;
  function submit(){
    const clean=sanitizeText(name,40);
    if(!clean||inspectInput(clean,"name").safe===false)return;
    if(kind==="place")return onAdd(clean);
    const entry:CustomLanguage={name:clean};
    const parts=aliases.split(",").map(value=>sanitizeText(value,40)).filter(Boolean).slice(0,5);
    if(parts.length&&parts.every(value=>inspectInput(value,"name").safe))entry.aliases=parts;
    if(repo&&!repoUnsafe)entry.repo=repo;
    onAdd(entry);
  }
  return <div className="copy form">
    <label>{kind=== "language"?"Language or technology name":"Country, region or city"}</label>
    <input value={name} maxLength={40} onChange={e=>setName(e.target.value)} placeholder={kind=== "language"?"For example: Gleam":"For example: Casablanca"}/>
    {unsafe&&<p className="injection-alert" role="alert">That looks like code or an instruction, not a name. Please enter just the language or place name.</p>}
    {kind=== "language"&&<>
      <label>Aliases, separated by commas</label>
      <input value={aliases} maxLength={220} onChange={e=>setAliases(e.target.value)} placeholder="Gleam, gleamlang"/>
      <label>Optional GitHub reference repository</label>
      <input value={repo} maxLength={160} onChange={e=>setRepo(e.target.value)} placeholder="owner/repository"/>
      {repoUnsafe&&<p className="injection-alert" role="alert">Use a repository as owner/name, without links or code.</p>}
    </>}
    <div className="spread"><button onClick={close}>Cancel</button><button className="control primary" disabled={!name||unsafe||repoUnsafe} onClick={submit}>Add {kind}</button></div>
  </div>;
}
