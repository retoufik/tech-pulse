"use client";
import {useId,useRef,useState} from "react";
import {ArrowRight,Clock,Search,X} from "lucide-react";
import {inspectInput} from "@/lib/input-safety";
import {searchIndex,type buildIndex} from "@/lib/discovery";
import styles from "./search.module.css";

type Props={
  index:ReturnType<typeof buildIndex>;
  term:string;
  onSearch:(value:string)=>void;
  onTechnology:(name:string)=>void;
};

export function ExpandingSearchBar({index,term,onSearch,onTechnology}:Props){
  const id=useId();
  const input=useRef<HTMLInputElement>(null);
  const [query,setQuery]=useState(term);
  const [recent,setRecent]=useState<string[]>([]);
  const [focused,focus]=useState(false);
  const [active,setActive]=useState(-1);
  const display=focused?query:term;
  const value=display.trim();
  const safe=inspectInput(display,"search").safe;
  const matches=focused&&value&&safe?searchIndex(index,value):null;
  const suggestions=matches?matches.technologies.slice(0,5).map(t=>({label:t.name,note:t.row?t.category:"Guide",profile:true})):
    recent.map(label=>({label,note:"Recent",profile:false}));
  if(matches)suggestions.push({label:'Search “'+value+'”',note:matches.jobs.length+" posts",profile:false});
  const open=focused&&safe&&suggestions.length>0;

  function submit(position:number){
    if(!safe)return;
    const choice=suggestions[position];
    const text=choice&&(!matches||choice.profile)?choice.label:value;
    if(!text)return;
    setRecent(list=>[text,...list.filter(item=>item!==text)].slice(0,4));
    setActive(-1);
    focus(false);
    input.current?.blur();
    if(choice?.profile){
      setQuery(term);
      onTechnology(text);
    }else{
      setQuery(text);
      onSearch(text);
    }
  }

  function clear(){
    input.current?.focus();setQuery("");setActive(-1);onSearch("");
  }

  return <div className={styles.wrap} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget)){focus(false);setActive(-1);}}}>
    <div className={styles.field}>
      <button aria-label="Search" onMouseDown={event=>event.preventDefault()} onClick={()=>value?submit(-1):input.current?.focus()}><Search size={17}/></button>
      <input ref={input} role="combobox" aria-label="Search technologies and job posts" aria-autocomplete="list"
        aria-controls={open?id:undefined} aria-expanded={open} aria-activedescendant={open&&suggestions[active]?id+active:undefined}
        autoComplete="off" placeholder="Technology, job or company" value={display} maxLength={100}
        onFocus={()=>{setQuery(term);focus(true);}}
        onChange={event=>{setQuery(event.target.value);setActive(-1);focus(true);if(!event.target.value.trim())onSearch("");}}
        onKeyDown={event=>{
          if(event.nativeEvent.isComposing)return;
          if(event.key==="Escape"){event.preventDefault();focus(false);setActive(-1);setQuery(term);input.current?.blur();}
          if(event.key==="Enter"){event.preventDefault();submit(active);}
          if(open&&(event.key==="ArrowDown"||event.key==="ArrowUp")){
            event.preventDefault();
            setActive(event.key==="ArrowDown"?(active+1)%suggestions.length:active<=0?suggestions.length-1:active-1);
          }
        }}/>
      {display&&<button aria-label="Clear search" onClick={clear}><X size={16}/></button>}
    </div>
    {!safe&&focused&&<p className={styles.menu} role="alert">Enter a technology, job title or company name.</p>}
    {open&&<ul id={id} role="listbox" aria-label="Search suggestions" className={styles.menu}>
      {suggestions.map((item,i)=><li key={item.label} id={id+i} role="option" aria-selected={i===active}
        onMouseDown={e=>e.preventDefault()} onMouseMove={()=>setActive(i)} onClick={()=>submit(i)}>
        {matches?<ArrowRight size={14}/>:<Clock size={14}/>}<span>{item.label}</span><small>{item.note}</small>
      </li>)}
    </ul>}
  </div>;
}
