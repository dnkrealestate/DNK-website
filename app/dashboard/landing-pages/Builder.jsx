import SectionPicker from "./SectionPicker";
import {useState} from "react";
import {MdTitle,MdNotes,MdImage,MdSmartButton,MdVideocam,MdHorizontalRule,MdHeight,MdStarOutline,MdDragIndicator,MdClose,MdEdit,MdContentCopy,MdAdd,MdViewColumn,MdWidgets,MdSearch,MdArrowUpward,MdArrowDownward} from "react-icons/md";
import {textTags} from "../../landing/design";
import {ratios,widgetNames} from "../../landing/Columns";
import {Background,Playback,fields} from "./Inspector";
import {block,labels,uid} from "./templates";
import s from "./builder.module.css";

const icons={form:MdNotes,container:MdViewColumn,heading:MdTitle,text:MdNotes,image:MdImage,button:MdSmartButton,video:MdVideocam,divider:MdHorizontalRule,spacer:MdHeight,icon:MdStarOutline};
export function widget(type,column){
  const presets={form:{title:"Request a callback",button:"Send enquiry"},
    heading:{title:"Your heading",tag:"h2"},text:{body:"Add your text here."},
    image:{image:"/assets/yas-riva-reserve/hero/hero-1.webp",alt:"Villa exterior"},
    button:{button:"Get in touch",link:"#enquire"},icon:{title:"☆"},divider:{thickness:1},
    spacer:{space:48},video:{video:"/assets/yas-riva-reserve/video/hero-video.mp4"},
  };
  return {id:uid(),widget:type,column,...presets[type]};
}
export function structure(ratio){
  return {...block("container"),equalGrow:true,columns:ratio.split(":").length,ratio};
}
function shapes(change,selected){
  return <div className={s.shapes}>{ratios.map(r=>
    <button key={r} aria-pressed={selected===r} aria-label={"Columns "+r} title={r} onClick={()=>change(r)}>
      {r.split(":").map((size,i)=><span style={{flex:size}} key={i}/>)}
    </button>)}</div>
}
export function Library({page,start,insert,target,clear}){
  const [search,setSearch]=useState("");
  const matches=name=>name.toLowerCase().includes(search.trim().toLowerCase());
  return <div className={s.library}>
    <div className={s.search}><MdSearch/><input type="search" placeholder="Search widgets and sections" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    <SectionPicker page={page} insert={insert} target={target}/>
    {target?<div className={s.target}>{target.id?"Adding to column "+(target.col+1):"Inserting at position "+(target.at+1)}<button onClick={clear}>Cancel</button></div>:<small>Drag to a drop zone or click a widget to insert it.</small>}
    {matches("Columns container layout")&&<><h3>Choose a structure</h3>{shapes(r=>insert({ratio:r}))}</>}
    <h3>Widgets</h3>
    <div className={s.tiles}>{Object.entries(widgetNames).filter(([,label])=>matches(label)).map(([type,label])=>{
      const Icon=icons[type];
      return <button key={type} draggable onDragStart={e=>start(e,{type})} onClick={()=>insert({type})}>
        <Icon/>{label}</button>
    })}</div>
    <h3>Ready-made sections</h3>
    <div className={s.tiles}>{Object.entries(labels).filter(([,name])=>matches(name)).map(([section,name])=>
      <button key={section} draggable onDragStart={e=>start(e,{section})} onClick={()=>insert({section})}>
        {section==="container"?<MdViewColumn/>:<MdWidgets/>}{name}
      </button>)}</div>
  </div>
}

const justify=["flex-start","center","flex-end","space-between","space-around","space-evenly"];
const alignment=["stretch","flex-start","center","flex-end"];
function Edges({name,label,item,patch}){
  return <div><strong>{label} (px)</strong><div className={s.edges}>{["Top","Right","Bottom","Left"].map(side=>
    <label key={side}>{side}<input type="number" min={0} max={200} value={item[name+side]??item[name]??0}
      onChange={e=>patch({[name+side]:Math.max(0,Math.min(200,+e.target.value))})}/></label>
  )}</div></div>
}

function Surface({field,prefix="box",data}){
  const f=(suffix,...args)=>field(prefix+suffix,...args);
  return <>
    {f("Image","Background image","image")}
    {data[prefix+"Image"]&&<>
      {f("Size","Background size",["cover","contain","auto","100% 100%"])}
      {f("Position","Position",["center","top","bottom","left","right","top left","top right","bottom left","bottom right"])}
      {f("Repeat","Repeat",["no-repeat","repeat","repeat-x","repeat-y"])}
      {f("Tint","Overlay colour","color")}
      {f("Overlay","Overlay (%)","range",0,100)}
    </>}
    {f("BorderWidth","Border width","range",0,20)}
    {f("BorderStyle","Border style",["solid","dashed","dotted","double","none"])}
    {f("BorderColor","Border colour","color")}
    {f("Radius","Corner radius","range",0,120)}
    {f("Shadow","Shadow blur","range",0,80)}
  </>
}

export function LayoutPanel({nest,select,b,change,active,setActive,uploading,open,move}){
  const field=fields(b,change,uploading);
  const col=Math.min(active.col??0,b.columns-1);
  const prefix="col"+col;
  const i=active.index;
  const it=b.items[i];
  const patch=data=>change({items:b.items.map((x,n)=>n===i?{...x,...data}:x)});
  const input=fields(it||{},patch,uploading);
  function resize(ratio){
    const columns=ratio.split(":").length;
    change({ratio,columns,items:b.items.map(x=>({...x,column:Math.min(x.column,columns-1)}))});
    setActive({col:0});
  }
  const numbers=Array.from({length:b.columns},(_,n)=>String(n+1));
  const [view,setView]=useState("Layout");
  return <div className={s.controls}>
    <div className={s.pills}>{["Layout","Style","Advanced"].map(t=><button key={t} aria-pressed={t===view} onClick={()=>setView(t)}>{t}</button>)}</div>
    {it&&<>
      <h3>{widgetNames[it.widget]} · Column {it.column+1}</h3>
      <label>Move to column<select value={it.column+1} onChange={e=>move(i,+e.target.value-1)}>{numbers.map(n=><option key={n}>{n}</option>)}</select></label>
      {view==="Layout"&&<>
        {["heading","text"].includes(it.widget)&&input("tag","HTML tag",textTags)}
        {it.widget==="container"&&<button onClick={()=>select(it.id,true)}>Edit inner container</button>}
        {["heading","icon"].includes(it.widget)&&input("title","Text")}
        {it.widget==="text"&&input("body","Text","area")}
        {it.widget==="image"&&<>{input("image","Choose image","image")}{input("alt","Image description")}</>}
        {it.widget==="button"&&<>{input("button","Label")}{input("link","Link")}</>}
        {it.widget==="video"&&<>{input("video","Choose video","video")}<Playback field={input}/></>}
        {it.widget==="form"&&<button onClick={()=>open({owner:b.id,index:i,key:"form"})}>Edit form fields & style</button>}
        {it.widget==="spacer"&&input("space","Height","range",0,300)}
        {it.widget==="divider"&&<>{input("line","Line",["solid","dashed","dotted"])}{input("thickness","Thickness","range",1,16)}{input("color","Line colour","color")}</>}
        {input("align","Text alignment",["left","center","right"])}
        {input("width","Width (%)","range",10,100)}
        {input("self","Align self",alignment)}
        {input("grow","Fill available space","check")}
      </>}
      {view==="Style"&&<>{input("bg","Widget background","color")}<Surface field={input} data={it} prefix="item"/></>}
      {view==="Advanced"&&<><Edges name="padding" label="Padding" item={it} patch={patch}/><Edges name="margin" label="Margin" item={it} patch={patch}/>
        {input("hidePhone","Hide on phones","check")}{input("hideDesktop","Hide on larger screens","check")}{input("maxWidth","Max width (px)","range",40,1500)}</>}
      {!["divider","spacer","container","form"].includes(it.widget)&&<button onClick={()=>open({owner:b.id,index:i,key:({heading:"title",icon:"title",text:"body"})[it.widget]||it.widget})}>Edit content & style</button>}
    </>}
    <h3>{b.widget?"Inner container":"Container"}</h3>
    <button onClick={()=>nest(col)}>+ Inner container in column {col+1}</button>
    {view==="Layout"&&<>
      {shapes(resize,b.ratio)}
      {field("layout","Display",["grid","flex"])}
      {b.layout==="flex"&&<>
        {field("direction","Direction",["row","row-reverse","column","column-reverse"])}
        {field("wrap","Wrap columns","check")}{field("equalGrow","Fill available width","check")}
        {field("justify","Justify content",justify)}
      </>}
      {field("alignItems","Align items",alignment)}
      {field("gap","Column gap","range",0,120)}
      {field("stack","Stack on phones","check")}
    </>}
    {view==="Style"&&<>{field("background","Section background","color")}{field("color","Text colour","color")}<Surface field={field} data={b}/><Background field={field} data={b} container/></>}
    {view==="Advanced"&&<>{field("spacing","Vertical padding","range",0,180)}{field("maxWidth","Max width (px)","range",280,1600)}{field("minHeight","Min height","range",0,900)}{field("menu","Menu label")}</>}
    <h3>Column settings</h3>
    <div className={s.pills}>{numbers.map((n,j)=><button key={n} aria-pressed={j===col} onClick={()=>setActive({col:j})}>{n}</button>)}</div>
    {view==="Layout"&&<>
      {field(prefix+"Flow","Flex direction",["column","row","row-reverse","column-reverse"])}
      {field(prefix+"Justify","Justify content",justify)}
      {field(prefix+"Align","Align items",alignment)}
      {field(prefix+"Wrap","Wrap widgets","check")}
      {field(prefix+"Gap","Widget gap","range",0,120)}
    </>}
    {view==="Style"&&<>{field(prefix+"Bg","Background","color")}<Surface field={field} prefix={prefix} data={b}/></>}
    {view==="Advanced"&&field(prefix+"Padding","Column padding","range",0,120)}
  </div>
}

export function canvasTools({blocks,select,active,choose,insert,start,drop,remove,duplicate,shift,dragging}){
  const events=dest=>({
    onDragOver:e=>{e.preventDefault();e.stopPropagation();e.currentTarget.dataset.over="yes"},
    onDragLeave:e=>{if(!e.currentTarget.contains(e.relatedTarget))delete e.currentTarget.dataset.over},
    onDrop:e=>{e.preventDefault();e.stopPropagation();delete e.currentTarget.dataset.over;drop(dest)},
  });
  const zone=(dest,body,style)=>({
    ...events(dest),"data-builder":"",className:style,children:body,
  });
  const boundary=at=><div {...zone({at},<button title="Insert here" onClick={()=>choose({at})}><MdAdd/> {dragging?"Drop section here":"Insert"}</button>,s.boundary)}/>;
  return {
    columnEvents:(b,col)=>events({id:b.id,col}),
    widgetEvents:(b,index)=>({
      ...events({id:b.id,col:b.items[index].column,index}),
      draggable:true,
      onDragStart:e=>{if(e.target.closest("[data-builder]"))return;e.stopPropagation();start(e,{owner:b.id,index})}
    }),
    section(b,content){
      const at=blocks.indexOf(b);
      return <div key={b.id} className={s.section}>
        {boundary(at)}
        <div className={s.strip} data-builder="">
          <button title="Drag section" draggable onDragStart={e=>start(e,{from:at})} onClick={()=>select(b.id)}><MdDragIndicator/>{labels[b.type]}</button>
          <button title="Edit section" onClick={()=>select(b.id)}><MdEdit/></button>
          <button title="Copy section" onClick={()=>duplicate(at)}><MdContentCopy/></button>
          <button title="Remove section" onClick={()=>remove(at)}><MdClose/></button>
        </div>
        {content}
      </div>
    },
    column(b,col){
      return <button data-builder="" className={s.col} title={"Edit column "+(col+1)} onClick={()=>active(b,{col})}><MdViewColumn/>{col+1}</button>
    },
    widget(b,index){
      const it=b.items[index];
      const origin={owner:b.id,index};
      const edit=()=>it.type==="container"?select(it.id,true):active(b,{col:it.column,index});
      return <div {...zone({id:b.id,col:it.column,index},<>
        <button title="Drag widget" draggable onDragStart={e=>start(e,origin)} onClick={edit}><MdDragIndicator/>{widgetNames[it.widget]}</button>
        <button title="Edit widget" onClick={edit}><MdEdit/></button>
        <button title="Move up" onClick={()=>shift(b,index,-1)}><MdArrowUpward/></button>
        <button title="Move down" onClick={()=>shift(b,index,1)}><MdArrowDownward/></button>
        <button title="Duplicate widget" onClick={()=>duplicate(b,index)}><MdContentCopy/></button>
        <button title="Remove widget" onClick={()=>remove(b,index)}><MdClose/></button>
      </>,s.handle)}/>;
    },
    slot(b,col,empty){
      const dest={id:b.id,col};
      return <div {...zone(dest,<button onClick={()=>choose(dest)} aria-label={"Add to column "+(col+1)}><MdAdd/>{empty?" Drop widget":""}</button>,s.slot)}/>;
    },
    end(){return <div {...zone({at:blocks.length},<div>
      <strong>Choose a structure</strong>
      {shapes(r=>insert({ratio:r},{at:blocks.length}))}
      <span>Or drag a widget here</span>
    </div>,s.end)}/>}
  };
}
