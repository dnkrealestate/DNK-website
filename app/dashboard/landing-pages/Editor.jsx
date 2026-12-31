import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {MdArrowBack,MdArrowDownward,MdArrowUpward,MdContentCopy,MdDeleteOutline,MdDragIndicator,MdVisibility,MdVisibilityOff,MdUndo,MdRedo} from "react-icons/md";
import api from "@/url/axios";
import ElementDialog from "./ElementDialog";
import {Library,LayoutPanel,canvasTools,structure,widget} from "./Builder";
import {widgetNames} from "../../landing/Columns";
import {findForm} from "../../landing/seo";
import Canvas from "../../landing/Canvas";
import {Settings,Inspector,SearchPanel} from "./Inspector";
import {locate,updateNode,cloneNode,depthOf} from "./tree";
import {block,labels,slugify} from "./templates";
import s from "./studio.module.css";

function reorder(list,from,to){
  const copy=list.slice();
  copy.splice(to,0,...copy.splice(from,1));
  return copy;
}
function Navigator({b,start,select,choose,setActive}){
  return <div className={s.tree}>
    {Array.from({length:b.columns},(_,col)=><details open key={col}>
      <summary>Column {col+1}</summary>
      {b.items.map((it,index)=>it.column===col&&<div key={it.id||index}>
        <button draggable onDragStart={e=>start(e,{owner:b.id,index})}
          onClick={()=>{if(it.type==="container")select(it.id,true);else{select(b.id,true);setActive({index,col})}}}>
          <MdDragIndicator/>{widgetNames[it.widget]}{it.title?" · "+it.title.slice(0,20):""}
        </button>
        {it.type==="container"&&<Navigator {...{start,select,choose,setActive}} b={it}/>}
      </div>)}
      <button onClick={()=>choose({id:b.id,col})}>+ Add widget</button>
    </details>)}
  </div>
}
export default function Editor({record,close}){
  const [saved,setSaved]=useState(record);
  const [history,setHistory]=useState({past:[],now:record.draft,future:[]});
  const [id,setId]=useState(null);
  const [focus,setFocus]=useState(0);
  const [tab,setTab]=useState("Elements");
  const [device,setDevice]=useState("Desktop");
  const [preview,setPreview]=useState(!!record.preview);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const drag=useRef(null);
  const payload=useRef(null);
  const [dragging,setDragging]=useState(false);
  const [target,setTarget]=useState(null);
  const [active,setActive]=useState({col:0});
  const panel=useRef(null);
  useEffect(()=>{panel.current?.scrollTo(0,0)},[tab,id]);
  const [popup,setPopup]=useState(null);
  const [mounted,setMounted]=useState(false);
  useEffect(()=>{
    setMounted(true);
    const prevOverflow=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{document.body.style.overflow=prevOverflow};
  },[]);
  const page=popup?.draft||history.now;
  function editElement(target,draft=history.now){
    setPopup({target,draft});
  }
  function editForm(){
    const widgetForm=findForm(blocks);
    const existing=blocks.find(b=>b.type==="contact"&&!b.hidden);
    if(!existing&&widgetForm){
      editElement({owner:widgetForm.owner,index:widgetForm.index,key:"form"});
      return;
    }
    const form=existing||blocks.find(b=>b.type==="contact")||block("contact");
    if(!blocks.includes(form)&&blocks.length>=80){setError("Remove a section before adding a form.");return}
    const draft={...page,blocks:blocks.includes(form)?blocks.map(b=>b===form?{...b,hidden:false}:b):[...blocks,form]};
    editElement({owner:form.id,key:"form"},draft);
    requestAnimationFrame(()=>document.querySelector('[data-edit="form"]')?.scrollIntoView({block:"center"}));
  }
  function finish(apply){
    if(apply)patch(popup.draft);
    setPopup(null);
  }
  const blocks=page.blocks;
  const location=locate(blocks,id);
  const selected=location?.node;
  const dirty=!saved._id||JSON.stringify(page)!==JSON.stringify(saved.draft);

  useEffect(()=>{
    if(!dirty)return;
    function warn(e){e.preventDefault();e.returnValue=""}
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[dirty]);
  function patch(data){
    setMessage("");setError("");
    setHistory(h=>({past:[...h.past.slice(-49),h.now],now:{...h.now,...data},future:[]}));
  }
  function change(data){patch({blocks:updateNode(blocks,id,b=>({...b,...data}))})}
  function select(key,scroll=false,slide){
    setTarget(null);
    setActive({col:0});
    if(slide!==undefined)setFocus(slide);
    else if(key!==id||tab!=="Edit")setFocus(0);
    setId(key);setTab("Edit");
    if(scroll)requestAnimationFrame(()=>{
      const node=document.getElementById(key)||document.querySelector('[data-edit="form"][data-owner="'+key+'"]');
      node?.scrollIntoView({block:"center"});
    });
  }
  function add(b,at=blocks.length){
    const next=blocks.slice();next.splice(at,0,b);
    patch({blocks:next});select(b.id,true);
  }
  function choose(dest){
    setTarget(dest);setTab("Elements");panel.current?.scrollTo(0,0);
  }
  function inspect(b,state){
    select(b.id);setActive(state);
  }
  function start(e,source){
    e.dataTransfer.setData("text/plain","DNK editor item");
    e.dataTransfer.effectAllowed="copyMove";
    payload.current=source;setDragging(true);
  }
  function endDrag(){payload.current=null;setDragging(false)}
  function insert(source,dest=target||{at:blocks.length}){
    if(!source)return;
    const col=dest.col??0;
    const from=source.owner?locate(blocks,source.owner)?.node:null;
    const original=from?.items[source.index];
    if(source.owner&&!original)return;
    if(dest.id&&source.preset&&source.preset.type!=="container"){setError("Insert this template between sections.");return}
    const nested=source.preset||source.type==="container"||source.section==="container"||source.ratio;
    if(dest.id&&!source.type&&!original&&!nested){setError("Use Insert between sections for a complete section.");return}
    if(source.from!=null){
      const to=dest.at-(source.from<dest.at?1:0);
      if(source.from!==to)patch({blocks:reorder(blocks,source.from,to)});
      setTarget(null);return;
    }
    if(!dest.id&&blocks.length>=80){setError("This page has reached 80 sections.");return}
    if(!dest.id&&source.preset){add(source.preset,dest.at);return}
    if(!dest.id&&(source.section||source.ratio)){
      add(source.ratio?structure(source.ratio):block(source.section),dest.at);return;
    }
    if(!dest.id&&original?.type==="container"){
      const {column,widget:kind,...root}=original;
      const next=updateNode(blocks,from.id,b=>({...b,items:b.items.filter((_,i)=>i!==source.index)}));
      next.splice(dest.at,0,root);patch({blocks:next});select(root.id,true);return;
    }
    const location=dest.id?locate(blocks,dest.id):{node:structure("1"),depth:1};
    const container=location?.node;
    if(!container||col>=container.columns){setTarget(null);setError("Select a column again.");return}
    if(container.items.length>=60&&source.owner!==container.id){setError("This section has reached 60 widgets.");return}
    const entry=source.preset?{...source.preset,column:col,widget:"container",boxPadding:24}:original?{...original,column:col}:nested?
      {...structure(source.ratio||"1:1"),widget:"container",column:col,spacing:16}:widget(source.type,col);
    if(entry.type==="container"){
      if(locate([entry],container.id)){setError("A container cannot go inside itself.");return}
      if(location.depth+depthOf(entry)>6){setError("Use up to six container levels.");return}
    }
    const next=from?updateNode(blocks,from.id,b=>({...b,items:b.items.filter((_,i)=>i!==source.index)})):blocks.slice();
    if(!dest.id)next.splice(dest.at,0,container);
    const items=locate(next,container.id).node.items.slice();
    let index=dest.index??items.length;
    if(dest.index!=null&&source.owner===dest.id&&source.index<index)index--;
    items.splice(index,0,entry);
    patch({blocks:updateNode(next,container.id,b=>({...b,items}))});
    if(entry.type==="container")select(entry.id,true);
    else inspect(container,{col,index});
    if(!dragging)requestAnimationFrame(()=>document.getElementById(container.id)?.scrollIntoView({block:"center"}));
  }
  function remove(at,index){
    const b=typeof at==="number"?blocks[at]:at;
    if(index==null){
      patch({blocks:blocks.filter(x=>x!==b)});setTab("Sections");setTarget(null);
    }else{
      patch({blocks:updateNode(blocks,b.id,x=>({...x,items:x.items.filter((_,n)=>n!==index)}))});
      inspect(b,{col:b.items[index].column});
    }
  }
  function duplicate(at,index){
    const b=typeof at==="number"?blocks[at]:at;
    if(index==null){
      if(blocks.length<80)add(cloneNode(b),at+1);
      return;
    }
    if(b.items.length>=60)return;
    const items=b.items.slice();items.splice(index+1,0,cloneNode(items[index]));
    patch({blocks:updateNode(blocks,b.id,x=>({...x,items}))});
    inspect(b,{col:items[index+1].column,index:index+1});
  }
  function shift(b,index,delta){
    const col=b.items[index].column;
    let to=index+delta;
    while(b.items[to]&&b.items[to].column!==col)to+=delta;
    if(!b.items[to])return;
    patch({blocks:updateNode(blocks,b.id,x=>({...x,items:reorder(x.items,index,to)}))});
    inspect(b,{col,index:to});
  }
  const tools=canvasTools({blocks,select,active:inspect,choose,insert,start,dragging,remove,duplicate,shift,
    drop:dest=>{insert(payload.current,dest);endDrag()}});
  function undo(){
    setTarget(null);setActive({col:0});
    const {past,now,future}=history;
    setHistory({past:past.slice(0,-1),now:past.at(-1),future:[now,...future]});
    setFocus(0);setMessage("");
  }
  function redo(){
    setTarget(null);setActive({col:0});
    const {past,now,future}=history;
    setHistory({past:[...past,now],now:future[0],future:future.slice(1)});
    setFocus(0);setMessage("");
  }
  async function save(action){
    const name=page.name.trim()||(action==="save"?"Untitled campaign":"");
    const slug=page.slug||slugify(name)||(action==="save"?"draft-"+Date.now():"");
    if(!name||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||slug.length>90){
      setError("Enter a name and a valid URL slug in Page settings.");setTab("Page");return;
    }
    if(action==="publish"&&page.popupForm&&!findForm(blocks)){
      setError("Add a form or turn off the popup in Page settings.");setTab("Page");return;
    }
    if(action==="publish"&&!confirm("Publish this page at /"+slug+"?"))return;
    if(action==="unpublish"&&!confirm("Take this page offline and keep the draft?"))return;
    setBusy(true);setError("");setMessage("");
    try{
      const payload={action,draft:{...page,name,slug},revision:saved.revision};
      const {data}=saved._id?await api.put("/landing/"+saved._id,payload):await api.post("/landing",payload);
      if(!data._id)throw Error();
      setSaved(data);setHistory(h=>({...h,now:data.draft}));
      setMessage({save:"Draft saved",publish:"Page published",unpublish:"Page offline"}[action]);
    }catch(e){setError(e.response?.data?.message||"Save failed. Check login and backend connection. Your edits are still open.")}
    finally{setBusy(false)}
  }
  const editorUi=<div className={s.studio}>
    <div className={s.editor} inert={busy} onDragEnd={endDrag} data-dragging={dragging}>
      <div className={s.bar}>
        <button title="Back to pages" onClick={()=>{if(!dirty||confirm("Leave without saving your changes?"))close()}}><MdArrowBack/></button>
        <strong>{page.name||"Untitled"}</strong>
        <button title="Undo" onClick={undo} disabled={!history.past.length}><MdUndo/></button>
        <button title="Redo" onClick={redo} disabled={!history.future.length}><MdRedo/></button>
        <select aria-label="Canvas width" value={device} onChange={e=>setDevice(e.target.value)}>
          <option>Desktop</option><option>Tablet</option><option>Mobile</option>
        </select>
        {!preview&&<button className={s.formShortcut} onClick={editForm}>Edit form</button>}
        <button onClick={()=>setPreview(!preview)}>{preview?"Edit":"Preview"}</button>
        {saved.published&&<>
          <a href={"/"+saved.published.slug} target="_blank" rel="noreferrer">Live ↗</a>
          <button onClick={()=>save("unpublish")}>Unpublish</button>
        </>}
        <button disabled={!dirty} onClick={()=>save("save")}>Save draft</button>
        <button className={s.primary} onClick={()=>save("publish")}>Publish</button>
      </div>
      <div className={s.notice} role="status">{error||message||(dirty?"Unsaved changes":saved.published?"Editing a published page":"Draft")} · /{page.slug||slugify(page.name)}</div>
      <div className={s.workspace}>
        {!preview&&<aside ref={panel} className={s.panel}>
          <div className={s.tabs}>{["Elements","Page","Sections","Edit","SEO"].map(name=><button key={name} aria-pressed={tab===name} onClick={()=>setTab(name)}>{name}</button>)}</div>
          {tab==="SEO"&&<SearchPanel page={page} patch={patch} uploading={setBusy}/>}
          {tab==="Elements"&&<Library page={page} start={start} insert={insert} target={target} clear={()=>setTarget(null)}/>}
          {tab==="Page"&&<small>Click text, photos, buttons or form fields on the canvas to edit them. Use Preview to try links and slides.</small>}
          {tab==="Page"&&<Settings uploading={setBusy} page={page} patch={patch}/>}
          {tab==="Sections"&&<>
            <h3>Page order</h3>
            {blocks.map((b,i)=><div key={b.id}><div className={s.layer} draggable
              onDragStart={()=>drag.current=i} onDragEnd={()=>drag.current=null}
              onDragOver={e=>e.preventDefault()} onDrop={e=>{
                e.preventDefault();if(drag.current!==null)patch({blocks:reorder(blocks,drag.current,i)});
              }}>
              <button onClick={()=>select(b.id,true)}><MdDragIndicator/>{b.title||labels[b.type]}</button>
              <button title="Up" disabled={!i} onClick={()=>patch({blocks:reorder(blocks,i,i-1)})}><MdArrowUpward/></button>
              <button title="Down" disabled={i===blocks.length-1} onClick={()=>patch({blocks:reorder(blocks,i,i+1)})}><MdArrowDownward/></button>
              <button title={b.hidden?"Show":"Hide"} onClick={()=>patch({blocks:blocks.map(it=>it===b?{...it,hidden:!it.hidden}:it)})}>{b.hidden?<MdVisibilityOff/>:<MdVisibility/>}</button>
            </div>
            {b.type==="container"&&<Navigator b={b} start={start} select={select} choose={choose} setActive={setActive}/>}
            </div>)}
            {saved.published&&<button onClick={()=>{if(confirm("Replace this draft with the live version?"))patch(saved.published)}}>Restore published content</button>}
          </>}
          {tab==="Edit"&&(selected?<div key={id}>
            <div className={s.inline}>
              <strong>{labels[selected.type]}</strong>
              <button title="Duplicate section" disabled={blocks.length>=80} onClick={()=>duplicate(location.parent||location.index,location.parent?location.index:undefined)}><MdContentCopy/></button>
              <button title="Delete section" onClick={()=>remove(location.parent||location.index,location.parent?location.index:undefined)}><MdDeleteOutline/></button>
            </div>
            {location.parent&&<button onClick={()=>select(location.parent.id,true)}>↑ Parent container</button>}
            <small>#{selected.id}{selected.hidden?" · Hidden":""}</small>
            {selected.type==="container"?<LayoutPanel nest={col=>insert({type:"container"},{id:selected.id,col})} select={select} b={selected} change={change} active={active} setActive={setActive} uploading={setBusy} open={editElement}
              move={(i,col)=>insert({owner:selected.id,index:i},{id:selected.id,col})}/>:<Inspector forest={page.design==="Forest"} b={selected} patch={change} focus={focus} setFocus={setFocus} uploading={setBusy}/>}
          </div>:<p>Choose a section on the canvas to edit it.</p>)}
          {tab!=="Elements"&&<><h3>Add a section</h3>
          <div className={s.palette}>{Object.entries(labels).map(([type,name])=><button key={type} disabled={blocks.length>=80} onClick={()=>add(block(type))}>+ {name}</button>)}</div></>}
        </aside>}
        <div className={s.stage} onDragOverCapture={e=>{
          if(!payload.current)return;
          const area=e.currentTarget,box=area.getBoundingClientRect();
          if(e.clientY<box.top+65)area.scrollTop-=22;
          if(e.clientY>box.bottom-65)area.scrollTop+=22;
        }}>
          <div className={s.frame} style={{maxWidth:{Desktop:"100%",Tablet:768,Mobile:390}[device]}}>
            {preview&&!blocks.some(b=>!b.hidden)&&<div className={s.empty}>Add or show a section to begin.</div>}
            <Canvas tools={preview?undefined:tools} edit={preview?undefined:editElement} key={String(preview)} page={page} preview selected={!preview&&tab==="Edit"?id:null} select={preview?undefined:select} focus={focus}/>
          </div>
        </div>
      </div>
    </div>
    {popup&&<ElementDialog page={page} target={popup.target} update={draft=>setPopup({...popup,draft})} finish={finish}/>}
    {busy&&<div role="status" className={s.busy}>Saving changes…</div>}
  </div>;
  return mounted?createPortal(editorUi,document.body):null;
}
