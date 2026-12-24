import {useState} from "react";
import api,{WWURL} from "@/url/axios";
import {findForm,seoReport} from "../../landing/seo";
import {textTags} from "../../landing/design";
import {block,themes,slugify} from "./templates";
import s from "./studio.module.css";


function Media({label,value,onChange,video=false,uploading}){
  const [error,setError]=useState("");
  const [progress,setProgress]=useState(null);
  const accept=video?"video/mp4,video/webm":"image/jpeg,image/webp,image/png,image/avif,image/gif";
  async function upload(file){
    if(!file||progress!==null)return;
    setError("");
    if(!accept.split(",").includes(file.type)){setError(video?"Choose an MP4 or WebM video.":"Choose a JPG, PNG, WebP, GIF or AVIF image.");return}
    if(!file.size||file.size>10485760){setError("Choose a non-empty file up to 10 MB.");return}
    setProgress(0);
    uploading(true);
    try{
      const body=new FormData();
      body.append("file",file,file.name);
      const {data}=await api.post("/landing/media",body,{
        timeout:120000,
        onUploadProgress:e=>setProgress(e.total?Math.round(100*e.loaded/e.total):0)
      });
      if(!data?.key){setError("The API returned no media key. Check the landing API version.");return}
      onChange(WWURL.replace(/\/?$/,"/")+encodeURIComponent(data.key));
    }catch(e){
      const status=e.response?.status;
      const message=e.response?.data?.message||"";
      if(status===401||status===403||/loged|logged|token/i.test(message))setError("Sign in to the dashboard again, then retry the upload.");
      else if(status===413)setError("The upload exceeds the server limit. Choose a smaller file.");
      else if(status===404)setError("The landing media endpoint is missing. Update the backend.");
      else if(e.code==="ECONNABORTED")setError("Upload timed out after two minutes. Try a smaller file.");
      else if(status>=500)setError("Media storage did not accept the file. Check the backend logs and storage configuration.");
      else setError(message||"No response from "+api.defaults.baseURL+". Check the API server and allowed website origin.");
    }finally{setProgress(null);uploading(false)}
  }
  return <div className={s.media} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();upload(e.dataTransfer.files[0])}}>
    <label>{label}<input placeholder="https://… or /assets/…" value={value||""} onChange={e=>onChange(e.target.value)}/></label>
    <input aria-label={"Upload "+label} type="file" accept={accept}
      onChange={e=>{upload(e.target.files[0]);e.target.value=""}}/>
    <small role="status">{progress===null?"Drop a file here · up to 10 MB":progress===100?"Saving to storage…":"Uploading "+progress+"%"}</small>
    {error&&<span role="alert">{error}</span>}
  </div>
}
export function fields(data,patch,uploading){
  return (key,label,kind="text",min,max)=>{
    const value=data[key]??"";
    const change=v=>patch({[key]:v});
    if(kind==="image"||kind==="video")return <Media key={key} label={label} video={kind==="video"} value={value} uploading={uploading} onChange={change}/>;
    const props={value,onChange:e=>change(e.target.value)};
    if(kind==="check")return <label key={key} className={s.check}><input type="checkbox" checked={!!value} onChange={e=>change(e.target.checked)}/>{label}</label>;
    return <label key={key}>{label}
      {kind==="area"?<textarea rows="3" {...props}/>:Array.isArray(kind)?
        <select {...props}><option value="">Theme default</option>{kind.map(v=><option key={v}>{v}</option>)}</select>:
        kind==="range"?<div className={s.inline}><input type="range" min={min} max={max} value={value===""?min:value} onChange={e=>change(+e.target.value)}/>{value===""?"Auto":value}</div>:
        kind==="color"?<div className={s.inline}><input type="color" value={value||"#000000"} onChange={props.onChange}/>{value||"Inherited"}<button onClick={()=>change("")}>Reset</button></div>:
        <input type="text" {...props}/>}
    </label>
  }
}
export function SearchPanel({page,patch,uploading}){
  const field=fields(page,patch,uploading);
  const {warnings,headings,title,description}=seoReport(page);
  return <>
    <h3>Search preview</h3>
    <div className={s.searchPreview}>
      <small>www.dnkre.com/{page.slug||slugify(page.name)}</small>
      <strong>{title}</strong>{description}
    </div>
    {field("seo","Search title")}{field("description","Meta description","area")}
    {field("shareImage","Social sharing image","image")}
    {field("noIndex","Keep this page out of search results","check")}
    <small>{page.noIndex?"Public by URL, excluded from the sitemap.":"Indexable after publishing. The page URL is its canonical URL."}</small>
    <h3>Content checks · {warnings.length}</h3>
    {warnings.map(text=><div className={s.checkNote} key={text}>{text}</div>)}
    {!warnings.length&&<small>No issues found in the basic checks.</small>}
    <h3>Heading outline</h3>
    {headings.map(({tag,title},i)=><div key={i} style={{marginLeft:8*(Number(tag[1])-1),marginBottom:8,overflowWrap:"anywhere"}}><b>{tag.toUpperCase()}</b> {title}</div>)}
  </>
}

export function Playback({field}){
  return <>
    {field("playMode","Playback",["Autoplay","Click to play"])}
    {field("controlsMode","Player controls",["Show","Hide"])}
    {field("soundMode","Sound",["Muted","Sound on"])}
    {field("loopMode","Loop",["Repeat","Play once"])}
    <small>Use muted sound for reliable autoplay. Show controls for click to play.</small>
  </>
}
export function Background({field,data,hero=false,container=false}){
  return <>
    {!hero&&<>
      {!container&&field("boxImage","Background image","image")}
      {field("boxVideo","Background video","video")}
      {data.boxVideo&&<Playback field={(key,...args)=>field("bg"+key[0].toUpperCase()+key.slice(1),...args)}/>}
      {(!container||!data.boxImage)&&<>
        {field("boxTint","Overlay colour","color")}{field("boxOverlay","Overlay (%)","range",0,100)}
      </>}
    </>}
    {field("bgOpacity","Background opacity (%)","range",0,100)}
    {field("bgBlur","Background blur (px)","range",0,30)}
  </>
}
export function Settings({page,patch,uploading}){
  const field=fields(page,patch,uploading);
  return <>
    <h3>Page settings</h3>
    {field("name","Campaign name")}
    <label>Public URL · /<input value={page.slug} placeholder={slugify(page.name)} onChange={e=>patch({slug:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-")})}/></label>
    <h3>Theme</h3>
    <label>Page layout<select value={page.design||"Classic"} onChange={e=>patch({design:e.target.value})}><option>Forest</option><option>Classic</option><option>Tropics</option></select></label>
    <h3>Header & footer</h3>
    {["Header","Footer"].map(label=><label key={label} className={s.check}><input type="checkbox" checked={page["show"+label]??(page.design==="Forest")} onChange={e=>patch({["show"+label]:e.target.checked})}/>Show {label.toLowerCase()}</label>)}
    {field("footerText","Footer text")}
    <label className={s.check}><input type="checkbox" checked={!!page.popupForm} onChange={e=>{
      const popupForm=e.target.checked;
      patch({popupForm,...(popupForm&&!findForm(page.blocks)&&page.blocks.length<80?{blocks:[...page.blocks,block("contact")]}:{})});
    }}/>Open enquiry buttons in a popup</label>
    {page.popupForm&&field("popupDelay","Open after seconds · 0 for clicks only","range",0,90)}
    {page.popupForm&&field("popupOnly","Show the enquiry section only in the popup","check")}
    {page.popupForm&&<small>Uses the first enquiry section or form widget. Use #enquire on buttons.</small>}
    <details><summary>Navigation links</summary>
      <small>Enter a menu label to include a section on desktop and mobile. Clear it to hide the link.</small>
      {page.blocks.map((b,i)=><label key={b.id}>{i+1}. {b.title||b.type} · #{b.id}<input value={b.menu||""} onChange={e=>patch({blocks:page.blocks.map(x=>x===b?{...x,menu:e.target.value}:x)})}/></label>)}
    </details>
      {field("brand","Brand name")}{field("logo","Header logo","image")}
      {field("headerButton","Header button")}{field("whatsapp","WhatsApp number including country code")}
    {page.design==="Forest"&&<>
      {field("formHeading","Banner form heading")}{field("formIntro","Banner form introduction","area")}
      <small>The banner uses the first visible enquiry form. Set navigation labels in each section.</small>
    </>}
    <div className={s.inline}>{Object.entries(themes).map(([name,t])=><button key={name} style={{background:t.paper,color:t.ink}} onClick={()=>patch(t)}>{name}</button>)}</div>
    {field("paper","Background","color")}{field("ink","Text","color")}{field("accent","Buttons","color")}
    {field("font","Heading font",["Georgia","Arial","Verdana","Garamond","Tahoma","Courier New"])}
    {field("radius","Corner radius","range",0,40)}
  </>
}
export function Inspector({forest,b,patch,focus,setFocus,uploading}){
  const field=fields(b,patch,uploading);
  const type=b.type, hero=type==="hero";
  const list=["hero","gallery","cards","facts","faq","floor"].includes(type);
  const index=Math.min(focus??0,Math.max(0,b.items.length-1));
  const item=b.items[index];
  const update=fields(item||{},fields=>patch({items:b.items.map((it,i)=>i===index?{...it,...fields}:it)}),uploading);
  const move=delta=>{
    const items=b.items.slice();
    items.splice(index+delta,0,...items.splice(index,1));
    patch({items});setFocus(index+delta);
  };
  return <>
    <h3>Content</h3>
    {field("menu","Navigation label")}
    {type==="faq"&&field("faqStyle","FAQ layout",["Classic","Numbered","Cards","Split"])}
    {type==="gallery"&&<>
      {field("presentation","Gallery layout",["Classic","Split","Thumbnails","Tabs","Scroll","Mosaic","Grid","Logo loop"])}
      {b.presentation==="Logo loop"&&<>
        {field("logoHeight","Logo height","range",24,120)}
        {field("loopSpeed","Loop duration in seconds","range",8,90)}
        {field("reverse","Reverse direction","check")}
      </>}
      {b.presentation==="Scroll"&&field("reverse","Image on right","check")}
    </>}
    {forest&&hero&&<>
      {field("stats","Key facts · value | label per line","area")}
      {field("highlights","Highlights · one per line","area")}
    </>}
    {forest&&type==="contact"&&field("options","Residence options · one per line","area")}
    {forest&&type==="facts"&&field("calculator","Calculator · enter percentages in item descriptions","check")}
    {hero&&field("logo","Brand logo","image")}
    {field("kicker","Eyebrow")}
    {field("headingTag","Heading tag",textTags)}
    {!hero&&field("title","Heading")}
    {!hero&&field("body","Description","area")}
    {["story","video"].includes(type)&&<>
      {field("image",type==="story"?"Image":"Video poster","image")}
      {type==="story"&&field("alt","Image description")}
    </>}
    {["video","hero"].includes(type)&&field("video",hero?"Background video (overrides images)":"Video","video")}
    {list&&<div className={s.items}>
      <h3>{hero||type==="gallery"?"Slides":"Items"} · {b.items.length}</h3>
      <div className={s.inline}>{b.items.map((_,i)=><button key={i} aria-pressed={index===i} onClick={()=>setFocus(i)}>{i+1}</button>)}
        <button disabled={b.items.length>=60} onClick={()=>{patch({items:[...b.items,{title:"",body:""}]});setFocus(b.items.length)}}>+ Add</button>
      </div>
      {item&&<>
        {update("title",type==="faq"?"Question":"Title")}
        {update("body",type==="faq"?"Answer":"Description","area")}
        {!["facts","faq"].includes(type)&&<>
          {update("image","Image","image")}
          {hero&&update("mobile","Mobile image","image")}
          {update("alt","Image description")}
        </>}
        <div className={s.inline}>
          <button disabled={!index} onClick={()=>move(-1)}>Earlier</button>
          <button disabled={index===b.items.length-1} onClick={()=>move(1)}>Later</button>
          <button onClick={()=>{patch({items:b.items.filter((_,i)=>i!==index)});setFocus(Math.max(0,index-1))}}>Remove</button>
        </div>
      </>}
    </div>}
    {(hero||type==="gallery"&&(!b.presentation||["Classic","Thumbnails","Split"].includes(b.presentation)))&&field("seconds","Autoplay seconds · 0 disables","range",0,20)}
    {field("button","Button label")}
    {type==="contact"?<>{field("success","Confirmation message")}{field("hideEmail","Hide optional email","check")}</>:<>
      {field("link","Button link")}
      <small>Use #popup, #enquire, a section ID, /path, https://, tel: or mailto:</small>
    </>}
    {(hero||type==="video")&&<Playback field={field}/>}
    <h3>Design</h3>
    <Background field={field} data={b} hero={hero}/>
    {["gallery","floor"].includes(type)&&field("disableZoom","Disable full-size image viewer","check")}
    {field("align","Text alignment",["left","center","right"])}
    {field("background","Background","color")}{field("color","Text","color")}
    {field("spacing","Vertical padding","range",0,160)}
    {field("size","Heading size · 0 uses theme","range",0,108)}
    {hero&&<>{field("height","Banner height","range",300,960)}{field("shade","Overlay opacity","range",0,95)}</>}
    {["story","contact"].includes(type)&&field("reverse","Reverse columns","check")}
    {["cards","facts"].includes(type)&&field("columns","Columns","range",1,5)}
  </>
}
