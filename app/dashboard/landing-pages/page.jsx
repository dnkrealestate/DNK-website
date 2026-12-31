"use client";
import {useEffect,useState} from "react";
import api from "@/url/axios";
import {promotionServices} from "@/services/promotionServices";
import {forestTemplate} from "./forest";
import SectionPicker from "./SectionPicker";
import Editor from "./Editor";
import {template,fromPromotion} from "./templates";
import s from "./studio.module.css";

function matches(p,label){
  if(label==="All")return true;
  if(label==="Drafts")return !p.published;
  return !!p.published&&(label==="Published"||p.revision!==p.liveRevision);
}
export default function Pages(){
  const [pages,setPages]=useState([]);
  const [record,setRecord]=useState(null);
  const [error,setError]=useState("");
  const [filter,setFilter]=useState("All");
  const [busy,setBusy]=useState(false);
  const [promos,setPromos]=useState(null);
  async function run(fn){
    setBusy(true);setError("");
    try{await fn()}
    catch(e){setError(e.response?.data?.message || "Cannot reach the landing page API. Check your login and backend connection.")}
    finally{setBusy(false)}
  }
  const refresh=()=>run(async()=>{const {data}=await api.get("/landing");setPages(data);setFilter("All")});
  useEffect(()=>{refresh()},[]);
  function open(id,copy=false,preview=false){
    run(async()=>{
      const {data}=await api.get("/landing/"+id);
      setRecord(copy?{draft:{...data.draft,name:data.draft.name+" copy",slug:""}}:{...data,preview});
    });
  }
  if(record)return <Editor record={record} close={()=>{setRecord(null);refresh()}}/>;
  return <div className={s.studio}>
    <div className={s.heading}>
      <div><small>CONTENT / CAMPAIGNS</small><h1>Landing Pages</h1></div>
      <button type="button" className={s.primary} onClick={()=>setRecord({draft:forestTemplate()})}>+ New landing page</button>
    </div>
    <div className={s.tools}>
      <SectionPicker full insert={draft=>setRecord({draft})}/>
      <button onClick={()=>setRecord({draft:template()})}>Classic template</button>
      <button onClick={()=>setRecord({draft:template(true)})}>Start blank</button>
      <button disabled={busy} onClick={()=>run(async()=>setPromos((await promotionServices().getPromotion()).data))}>Import promotion</button>
      <button disabled={busy} onClick={refresh}>Refresh</button>
    </div>
    {promos&&<div className={s.row}>
      <select defaultValue="" onChange={e=>{if(e.target.value!==""){setRecord({draft:fromPromotion(promos[e.target.value])});setPromos(null)}}}>
        <option value="">{promos.length?"Choose a promotion to copy":"No promotions available"}</option>
        {promos.map((p,i)=><option key={p._id} value={i}>{p.projectName||p.promoUrl}</option>)}
      </select><button onClick={()=>setPromos(null)}>Cancel</button>
    </div>}
    {error&&<div role="alert" className={s.error}>{error}</div>}
    {busy&&<div role="status">Loading…</div>}
    {!busy&&!error&&!pages.length&&<div className={s.empty}><h2>Build your first campaign</h2>Start with the property template, an empty canvas or a copy of an existing promotion.</div>}
    <div className={s.tools}>{["All","Drafts","Published","Unpublished changes"].map(label=>
      <button key={label} aria-pressed={filter===label} className={filter===label?s.primary:""} onClick={()=>setFilter(label)}>{label} ({pages.filter(p=>matches(p,label)).length})</button>)}</div>
    {pages.filter(p=>matches(p,filter)).map(p=><div key={p._id} className={s.row}>
      {p.draft.thumbnail?<img className={s.thumb} src={p.draft.thumbnail} alt="" loading="lazy"/>:<span className={s.thumb} aria-hidden="true">{p.draft.name.slice(0,1)}</span>}
      <div style={{flex:1,minWidth:150,overflowWrap:"anywhere"}}><strong>{p.draft.name}</strong> · /{p.draft.slug}<br/><small>{!p.published?"Draft":p.revision===p.liveRevision?"Published":"Unpublished changes"} · {new Date(p.updatedAt).toLocaleDateString()}</small></div>
      {p.published&&<a target="_blank" rel="noreferrer" href={"/"+p.published.slug}>Live /{p.published.slug} ↗</a>}
      <button onClick={()=>open(p._id,false,true)}>Preview draft</button>
      <button onClick={()=>open(p._id,true)}>Duplicate</button>
      <button onClick={()=>open(p._id)}>Edit</button>
      {!p.published&&<button onClick={()=>{if(confirm("Permanently delete this draft?"))run(async()=>{
        await api.delete("/landing/"+p._id,{params:{revision:p.revision}});
        setPages(list=>list.filter(x=>x._id!==p._id));
      })}}>Delete</button>}
    </div>)}
  </div>
}
