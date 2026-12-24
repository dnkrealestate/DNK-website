import {useEffect,useRef,useState} from "react";
import {element} from "./elements";
import s from "./showcase.module.css";

function Chapters({b,index,edit,photo,caption}){
  const root=useRef(null);
  const [step,setStep]=useState(0);
  const current=edit?index:Math.min(step,b.items.length-1);
  useEffect(()=>{
    if(edit)return;
    const node=root.current;
    let frame=0;
    function measure(){
      frame=0;
      const picture=node.firstElementChild.getBoundingClientRect();
      const middle=picture.top+picture.height/2;
      let nearest=0,distance=Infinity;
      Array.from(node.lastElementChild.children).forEach((entry,i)=>{
        const r=entry.getBoundingClientRect();
        const delta=Math.abs(r.top+r.height/2-middle);
        if(delta<distance){nearest=i;distance=delta}
      });
      setStep(nearest);
    }
    function scroll(){if(!frame)frame=requestAnimationFrame(measure)}
    measure();
    window.addEventListener("scroll",scroll,true);
    window.addEventListener("resize",scroll);
    const observer=new ResizeObserver(scroll);
    observer.observe(node);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener("scroll",scroll,true);window.removeEventListener("resize",scroll)};
  },[edit,b.items.length]);
  return <div className={s.chapters} ref={root} data-reverse={!!b.reverse} data-editing={!!edit}>
    <div className={s.sticky}>{photo(current)}</div>
    <div>{b.items.map((item,i)=><article key={i} data-current={i===current}>
      <small>{String(i+1).padStart(2,"0")} / {String(b.items.length).padStart(2,"0")}</small>
      {caption(i)}
    </article>)}</div>
  </div>
}
function Ribbon({b,edit}){
  const [paused,setPaused]=useState(false);
  const repeats=Math.max(1,Math.ceil(10/b.items.length));
  return <div className={s.ribbon} data-editing={!!edit} style={{"--duration":(b.loopSpeed||28)+"s","--logo":(b.logoHeight||50)+"px"}}>
    <div className={s.track} data-stop={paused||!!edit} data-reverse={!!b.reverse}>
      {(edit?[0]:[0,1]).map(n=><div key={n} aria-hidden={n===1}>
        {Array.from({length:(edit?1:repeats)*b.items.length},(_,k)=>{
          const i=k%b.items.length,it=b.items[i];
          return <span key={k} aria-hidden={k>=b.items.length}>{it.image?<img {...element(it,"image",b.id,i)} src={it.image} alt={it.alt||""}/>:it.title}</span>
        })}
      </div>)}
    </div>
    {!edit&&<button onClick={()=>setPaused(!paused)} aria-label={paused?"Play logo loop":"Pause logo loop"}>{paused?"▶":"Ⅱ"}</button>}
  </div>
}
export default function Showcase({b,current,edit,showSlide,nav,zoom}){
  const {items,presentation:mode}=b;
  if(!items.length)return null;
  if(mode==="Logo loop")return <Ribbon b={b} edit={edit}/>;
  const attr=(i,key)=>element(items[i],key,b.id,i);
  function photo(i){
    const it=items[i];
    if(!it?.image)return null;
    const image=<img key={i} {...attr(i,"image")} src={it.image} alt={it.decorative?"":it.alt||it.title||""}/>;
    return edit||b.disableZoom?image:<button className={s.photo} aria-label={"Enlarge "+(it.title||"image "+(i+1))} onClick={()=>zoom(i)}>{image}</button>;
  }
  const caption=i=><>{items[i].title&&<h3 {...attr(i,"title")}>{items[i].title}</h3>}{items[i].body&&<p {...attr(i,"body")}>{items[i].body}</p>}</>;
  if(mode==="Scroll")return <Chapters {...{b,edit,photo,caption}} index={current}/>;
  if(mode==="Grid"||mode==="Mosaic")return <div className={s.wall} data-mosaic={mode==="Mosaic"}>
    {items.map((it,i)=><article key={i}>{photo(i)}{caption(i)}</article>)}
  </div>;
  const tabs=mode==="Tabs",thumbs=mode==="Thumbnails";
  return <div className={s.show}>
    {tabs&&<div className={s.choices} role="group" aria-label={b.title||"Views"}>{items.map((it,i)=>
      <button key={i} aria-pressed={current===i} onClick={e=>showSlide(e,i)}>{it.title||"View "+(i+1)}</button>)}</div>}
    <div className={thumbs?s.wide:s.split}>
      {photo(current)}
      <div>{caption(current)}{!tabs&&nav}</div>
    </div>
    {thumbs&&<div className={s.choices}>{items.map((it,i)=><button key={i} aria-label={"Show slide "+(i+1)} aria-pressed={current===i} onClick={e=>showSlide(e,i)}>
      {it.image?<img alt="" src={it.image}/>:i+1}</button>)}</div>}
  </div>
}
