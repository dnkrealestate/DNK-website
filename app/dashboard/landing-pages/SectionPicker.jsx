import {useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {MdGridView,MdClose,MdDesktopWindows,MdPhoneIphone} from "react-icons/md";
import Canvas from "../../landing/Canvas";
import {designs as containers} from "./sections";
import {modernSections} from "./modern";
import {sections,homepages} from "./collections";
import s from "./picker.module.css";

function Sample({page,section,width,full,interactive=false}){
  const ref=useRef(null);
  const [scale,setScale]=useState(0.28);
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setScale(Math.min(1,entry.contentRect.width/width)));
    observer.observe(ref.current);
    return ()=>observer.disconnect();
  },[width]);
  const content=full?interactive?section:{...section,blocks:section.blocks.slice(0,1)}:
    {...page,showHeader:false,showFooter:false,popupForm:false,blocks:[section]};
  const model=interactive?content:{...content,blocks:content.blocks.map(b=>({...b,presentation:b.presentation==="Scroll"?"Split":b.presentation,seconds:0,playMode:"Click to play",bgPlayMode:"Click to play"}))};
  return <div ref={ref} className={s.sample} inert={!interactive} data-active={interactive}
    onClickCapture={e=>{const link=e.target.closest("a");if(link&&!link.getAttribute("href")?.startsWith("#"))e.preventDefault()}}>
    <div style={{width,zoom:scale,margin:"auto"}}>
      <Canvas preview page={model}/>
    </div>
  </div>
}
function Gallery({page,insert,target,close,full,designs,label}){
  const ref=useRef(null);
  const [items]=useState(()=>designs.map(([category,name,build])=>({category,name,section:build()})));
  const [category,setCategory]=useState("All");
  const [active,setActive]=useState(null);
  const [mobile,setMobile]=useState(false);
  useEffect(()=>{
    const dialog=ref.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  const choose=item=>{close();insert(full?item.section:{preset:item.section})};
  const confirm=full?"Use homepage":"Insert section";
  return <dialog ref={ref} aria-label={label} className={s.dialog} onCancel={close}>
    <header>
      <div><h2>{active?.name||label}</h2>
      <small>{full?"Start a new draft":target?.id?"Insert into column "+(target.col+1):target?"Insert at position "+(target.at+1):"Add to the end of your page"} · Every element is editable</small></div>
      <button aria-label="Close templates" onClick={close}><MdClose size={20}/></button>
    </header>
    {active?<><nav>
      <button onClick={()=>setActive(null)}>← All designs</button>
      <button aria-pressed={!mobile} onClick={()=>setMobile(false)}><MdDesktopWindows/> Desktop</button>
      <button aria-pressed={mobile} onClick={()=>setMobile(true)}><MdPhoneIphone/> Mobile</button>
      <button className={s.add} aria-label={confirm} onClick={()=>choose(active)}>+ {confirm}</button>
    </nav><div className={s.detail}><Sample key={String(mobile)} full={full} interactive page={page} width={mobile?390:1120} section={active.section}/></div></>:<>
    <nav>{["All",...new Set(items.map(item=>item.category))].map(cat=>
      <button key={cat} aria-pressed={cat===category} onClick={()=>setCategory(cat)}>{cat}</button>)}</nav>
    <div className={s.grid} key={category}>
      {items.filter(item=>category==="All"||item.category===category).map(item=>
        <article key={item.name}>
          <button className={s.preview} aria-label={"Preview "+item.name} onClick={()=>{setActive(item);setMobile(false)}}/>
          <Sample full={full} page={page} width={1120} section={item.section}/>
          <footer><div><small>{item.category}{full?" · "+item.section.blocks.length+" sections":""}</small><h3>{item.name}</h3></div>
            <button aria-label={"Insert "+item.name} onClick={()=>choose(item)}>+ {full?"Use page":"Insert"}</button></footer>
        </article>)}
    </div></>}
    <p>These designs use sample copy and project photography. Check your copy and connect enquiry buttons to a form before publishing.</p>
  </dialog>
}
export default function SectionPicker(props){
  const [open,setOpen]=useState(false);
  const label=props.full?"Homepage templates":"Section templates";
  const designs=props.full?homepages:props.target?.id?[...modernSections,...containers]:sections;
  return <>
    <button className={s.launch} data-full={!!props.full} onClick={()=>setOpen(true)}><MdGridView/> {label} <span>{designs.length}</span></button>
    {open&&createPortal(<Gallery {...props} designs={designs} label={label} close={()=>setOpen(false)}/>,document.body)}
  </>
}
