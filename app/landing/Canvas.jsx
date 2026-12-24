"use client";
import {useEffect,useRef,useState} from "react";
import {appearance,defaults,element} from "./elements";
import {getCountries,getCountryCallingCode,parsePhoneNumberFromString} from "libphonenumber-js";
import {publishedLayout} from "./seo";
import {surface,tagFor} from "./design";
import MediaLayer,{effect,playback} from "./MediaLayer";
import Showcase from "./Showcase";
import show from "./showcase.module.css";
import Columns from "./Columns";
import api from "@/url/axios";
import {isValidPhoneNumber} from "@/utils/validatePhone";
import {Header,Highlights,Calculator,Chat,lines} from "./Forest";
import forestCss from "./forest.module.css";
import css from "./canvas.module.css";
import coast from "./tropics.module.css";

function buttonInk(hex){
  const rgb = /^#[a-f0-9]{6}$/i.test(hex) ? hex.slice(1).match(/../g) : ["09","68","5e"];
  const [r,g,b]=rgb.map(pair=>parseInt(pair,16)/255).map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);
  return 0.2126*r+0.7152*g+0.0722*b>0.19?"#081811":"#ffffff";
}

const countries=getCountries().sort().map(code=>({code,prefix:getCountryCallingCode(code)}));

function Enquiry({page,b,preview,embedded=false,owner=b.id,index}) {
  const [status,setStatus]=useState("");
  const [country,setCountry]=useState(b.country||"AE");
  useEffect(()=>setCountry(b.country||"AE"),[b.country]);
  async function submit(e){
    e.preventDefault();
    if(preview || status==="sending")return;
    const data=Object.fromEntries(new FormData(e.currentTarget));
    const parsed=parsePhoneNumberFromString(data.phone.trim(),country);
    if(parsed?.isValid())data.phone=parsed.number;
    if(!data.name.trim() || !parsed?.isValid() || !isValidPhoneNumber(data.phone)){
      setStatus("Enter your name and a phone number with country code.");return;
    }
    setStatus("sending");
    try{
      const res=await api.post("/api/lead",{...data,type:"form",page:"/"+page.slug,source:data.residence?page.name+" · "+data.residence:page.name});
      if(!res.data.success)throw Error();
      setStatus("done");
    } catch {setStatus("Could not send your enquiry. Please try again.");}
  }
  if(status==="done")return <p role="status">{b.success || "Enquiry received."}</p>;
  const el=key=>element(b,key,owner,index);
  const inputs=appearance(b,"input");
  const text={...defaults,...b};
  return <form {...(embedded?{}:el("form"))} onSubmit={submit}>
    {lines(b.options).length>0&&<label {...el("residenceLabel")}>{text.residenceLabel}<select style={inputs} name="residence" defaultValue="">
      <option value="">{text.residenceHint}</option>{lines(b.options).map((option,i)=><option key={i}>{option}</option>)}
    </select></label>}
    <label {...el("nameLabel")}>{text.nameLabel} *<input style={inputs} placeholder={b.nameHint} name="name" required maxLength={100}/></label>
    <div {...el("phoneLabel")} className={css.phone}>
      <span>{text.phoneLabel} *</span>
      <div>
        <select style={inputs} aria-label="Country code" value={country} onChange={e=>setCountry(e.target.value)}>
          {countries.map(({code,prefix})=><option key={code} value={code}>{code} +{prefix}</option>)}
        </select>
        <input aria-label={text.phoneLabel} autoComplete="tel" style={inputs} name="phone" type="tel" placeholder={text.phoneHint} required maxLength={28}/>
      </div>
    </div>
    {!b.hideEmail && <label {...el("emailLabel")}>{text.emailLabel}{b.emailRequired?" *":" (optional)"}<input style={inputs} placeholder={b.emailHint} name="email" type="email" required={!!b.emailRequired} maxLength={180}/></label>}
    <button {...el("button")} className={css.action} aria-disabled={preview} disabled={status==="sending"}>{status==="sending"?"Sending…":b.button||"Send enquiry"}</button>
    {embedded&&page.whatsapp&&!b.hideChat&&<div className={css.fast}><Chat page={page}/></div>}
    <small {...el("privacy")}>{text.privacy} <a {...el("privacyLabel")} href="/privacy-policy">{text.privacyLabel}</a></small>
    <small role="status">{preview?"Preview only":status==="sending"?"":status}</small>
  </form>
}
function ImageViewer({item,nav,close}){
  const box=useRef(null);
  useEffect(()=>{
    const dialog=box.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={box} aria-label="Image viewer" onCancel={close} className={css.viewer}>
    <button onClick={close} aria-label="Close image">×</button>
    <img src={item.image} alt={item.alt||item.title||""}/>
    {item.title&&<strong>{item.title}</strong>}{nav}
  </dialog>
}

function Photo({item,hero=false,preview=false,owner,index}){
  if(!item?.image&&!item?.mobile)return null;
  const attrs=element(item,"image",owner,index);
  return <picture>{preview&&item.mobile&&<img {...attrs} className={css.mobile} alt={item.decorative?"":item.alt||""} src={item.mobile}/>}{!preview&&item.mobile&&<source media="(max-width: 640px)" srcSet={item.mobile}/>}
    <img {...attrs} src={item.image||item.mobile} alt={item.decorative?"":item.alt||""} loading={hero?"eager":"lazy"}/></picture>
}
function Section({b,page,preview,heading,selected,select,firstContact,focus,contact,edit,tools}){
  const forest=page.design==="Forest";
  const [index,setIndex]=useState(0);
  const [paused,setPaused]=useState(false);
  const [viewer,setViewer]=useState(false);
  const {type,items}=b;
  const hero=type==="hero", gallery=type==="gallery",floor=type==="floor";
  const custom=gallery&&b.presentation&&b.presentation!=="Classic";
  const timed=(hero&&!b.video||gallery&&(!custom||["Split","Thumbnails"].includes(b.presentation)))&&b.seconds;
  const current=(focus??index)%Math.max(items.length,1);
  const item=items[current]||{};
  function showSlide(e,i){
    e.stopPropagation();
    if(select)select(b.id,false,i);
    else setIndex(i);
  }
  const el=key=>element(b,key,b.id);
  const slide=(key,i=current)=>element(items[i],key,b.id,i);
  const Heading=tagFor(b.headingTag,heading?"h1":"h2");
  useEffect(()=>{
    if(edit||paused||viewer||!timed||items.length<2||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const timer=setInterval(()=>setIndex(i=>(i+1)%items.length),Math.max(2,b.seconds)*1000);
    return ()=>clearInterval(timer);
  },[edit,paused,viewer,b.seconds,items.length,timed]);
  const nav=items.length>1&&<div className={css.nav}>
    <button aria-label="Previous slide" onClick={e=>showSlide(e,(current+items.length-1)%items.length)}>←</button>
    <span>{current+1} / {items.length}</span>
    <button aria-label="Next slide" onClick={e=>showSlide(e,(current+1)%items.length)}>→</button>
    {!!timed&&!edit&&<button onClick={()=>setPaused(!paused)}>{paused?"Play":"Pause"}</button>}
  </div>;
  const link=b.link==="#enquire"?(firstContact?"#"+firstContact:"/contact"):b.link;
  const action=b.button&&link&&<a {...el("button")} className={css.action} href={link}>{b.button}</a>;
  const title=hero?item.title:b.title, body=hero?item.body:b.body;
  const sideForm=!(page.popupForm&&page.popupOnly)&&forest&&hero&&contact&&page.formPlacement!=="Lower section only";
  const copy=<div className={css.copy}>
    {b.logo&&<img {...el("logo")} className={css.logo} src={b.logo} alt={b.kicker||""}/>}
    {b.kicker&&<small {...el("kicker")}>{b.kicker}</small>}
    {title&&<Heading {...(hero?slide("title"):el("title"))}>{title}</Heading>}
    {body&&<p {...(hero?slide("body"):el("body"))}>{body}</p>}
    {forest&&hero&&<Highlights b={b}/>}
    {forest&&hero?<div className={forestCss.actions}>{action}<Chat page={page}/></div>:type!=="contact"&&action}
    {hero&&!b.video&&page.design!=="Tropics"&&nav}
  </div>;
  return <section data-kind={type} id={b.id} className={[css.section,hero?css.hero:"",selected?css.selected:""].join(" ")}
    onClick={select?e=>{if(e.target.closest("[data-builder]"))return;if(e.target.closest("a"))e.preventDefault();
      if(hero&&edit&&!e.target.closest("button, a, input, select, form")){
        edit({key:b.video?"video":"image",owner:b.id,index:b.video?undefined:current});return;
      }
      select(b.id)}:undefined}
    style={{backgroundColor:b.background||undefined,color:b.color||(hero?"white":"inherit"),textAlign:b.align,
      paddingBlock:b.spacing,...(b.type==="container"?{...surface(b),backgroundImage:"none"}:{}),minHeight:hero?(forest?`max(${Number(b.height)||560}px, calc(100svh - 80px))`:b.height):undefined,"--size":b.size?b.size+"px":undefined,"--cols":b.columns||3}}>
    {!hero&&<MediaLayer data={b}/>}
    {hero&&<div className={css.back} style={{...effect(b),transform:undefined}} data-edit={b.video?"video":"image"} data-owner={b.id} data-index={b.video?undefined:current}>
      {b.video?<video {...el("video")} src={b.video} {...playback(b,true)} poster={item.image}/>:<Photo owner={b.id} index={current} item={item} hero preview={preview}/>}
      <div style={{pointerEvents:"none",opacity:(b.shade??40)/100}}/>
    </div>}
    {hero&&edit&&<button type="button" className={css.mediaEdit} onClick={e=>{e.stopPropagation();edit({key:b.video?"video":"image",owner:b.id,index:b.video?undefined:current})}}>Edit banner {b.video?"video":"image"}</button>}
    <div className={css.inner+" "+(type==="faq"&&b.faqStyle==="Split"?show.faqSplit:"")}>
      {hero&&page.design==="Tropics"&&<div className={coast.controls}>
        {page.blocks.some(x=>x.id==="details"&&!x.hidden)&&<a href="#details"><span>↓</span> Discover more</a>}{nav}
      </div>}
      {sideForm?<div className={forestCss.heroLayout} data-form-side={page.formSide||"Right"}>
        {copy}
        <div id={"form-"+b.id} className={forestCss.panel} {...element(contact,"form",contact.id)}>
          {edit&&<button className={css.formEdit} type="button">Edit form</button>}
          <h2 {...element(page,"formHeading")}>{page.formHeading||contact.title}</h2>
          <p {...element(page,"formIntro")}>{page.formIntro||contact.body}</p>
          <Enquiry embedded b={contact} page={page} preview={preview}/>
        </div>
      </div>:
      type==="story"||type==="contact"?<div className={css.split} style={{direction:b.reverse?"rtl":"ltr"}}>
        {copy}{type==="contact"?<Enquiry b={b} page={page} preview={preview}/>:<Photo owner={b.id} item={b}/>}
      </div>:copy}
      {type==="container"&&<Columns b={b} jump={firstContact} tools={tools} renderForm={(data,owner,index)=><div id={data.id}>
        {data.title&&<h2 {...element(data,"title",owner,index)}>{data.title}</h2>}
        {data.body&&<p {...element(data,"body",owner,index)}>{data.body}</p>}
        <Enquiry page={page} b={data} owner={owner} index={index} preview={preview}/></div>}/>}
      {type==="video"&&b.video&&<video {...el("video")} {...playback(b)} src={b.video} poster={b.image}/>}
      {custom&&<Showcase {...{b,current,edit,showSlide,nav}} zoom={i=>{setIndex(i);setViewer(true)}}/>}
      {custom&&viewer&&<ImageViewer item={item} nav={nav} close={()=>setViewer(false)}/>}
      {((gallery&&!custom)||floor)&&<div className={floor?css.plan:css.gallery}>
        {floor&&<div className={css.tabs}>{items.map((it,i)=><button {...slide("title",i)} key={i} aria-pressed={current===i} onClick={e=>showSlide(e,i)}>{it.title||"Plan "+(i+1)}</button>)}</div>}
        {!edit&&item.image&&!b.disableZoom?
          <button type="button" className={css.zoom} aria-label="View image full size" onClick={()=>setViewer(true)}><Photo item={item} owner={b.id} index={current}/></button>
          :<Photo item={item} owner={b.id} index={current}/>}
        {viewer&&<ImageViewer item={item} nav={nav} close={()=>setViewer(false)}/>}
        {gallery&&item.title&&<h3 {...slide("title")}>{item.title}</h3>}{item.body&&<p {...slide("body")}>{item.body}</p>}{gallery&&forest&&items.length>1&&<div className={forestCss.thumbs}>{items.map((it,i)=>
          <button key={i} aria-label={"Show image "+(i+1)} aria-pressed={current===i} onClick={e=>showSlide(e,i)}><Photo item={it} owner={b.id} index={i}/></button>)}</div>}{gallery&&nav}
      </div>}
      {(type==="facts"||type==="cards")&&<div className={css.grid}>
        {items.map((it,i)=><article key={i} {...slide("card",i)}>
          {type==="cards"&&<Photo item={it} owner={b.id} index={i}/>}<h3 {...slide("title",i)}>{it.title}</h3><p {...slide("body",i)}>{it.body}</p>
        </article>)}
      </div>}
      {forest&&type==="facts"&&b.calculator&&<Calculator b={b} items={items}/>}
      {type==="faq"&&<div className={show.questions} data-style={b.faqStyle}>{items.map((it,i)=><details key={i} open={edit?true:undefined}><summary {...slide("title",i)}>{it.title}</summary><p {...slide("body",i)}>{it.body}</p></details>)}</div>}
    </div>
  </section>
}
export default function Canvas({page,preview=false,selected,select,focus,edit,tools}){
  const {contact,form,banner,rendered,heading}=publishedLayout(edit?{...page,popupOnly:false}:page);
  const forest=page.design==="Forest";

  const firstContact=form?.id;
  const dialog=useRef(null);
  useEffect(()=>{
    if(edit||!form||!page.popupForm||!page.popupDelay)return;
    const timer=setTimeout(()=>{if(dialog.current&&!dialog.current.open&&!dialog.current.dataset.shown)dialog.current.showModal()},page.popupDelay*1000);
    return ()=>clearTimeout(timer);
  },[edit,form,page.popupForm,page.popupDelay]);
  const jump=page.popupForm&&form?"popup":banner?"form-"+banner.id:firstContact;
  function navigate(e){
    const link=e.target.closest("a");
    const href=link?.getAttribute("href");
    if(!href?.startsWith("#"))return;
    if(href==="#popup"&&form){
      e.preventDefault();
      dialog.current.dataset.shown="yes";
      dialog.current.showModal();
      return;
    }
    const target=Array.from(e.currentTarget.querySelectorAll("[id]")).find(el=>el.id===href.slice(1));
    if(!target)return;
    e.preventDefault();
    target.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});
  }

  function activate(event){
    if(event.target.closest("[data-builder],header button"))return;
    const hit=event.target.closest("[data-edit]");
    if(!hit){
      if(event.target.closest("a"))event.preventDefault();
      return;
    }
    event.preventDefault();event.stopPropagation();
    const {owner,index,edit:key}=hit.dataset;
    edit({owner,key,index:index==null?undefined:Number(index)});
  }
  return <div onClick={edit?undefined:navigate} onClickCapture={edit?activate:undefined} data-editing={edit?"true":undefined} className={[css.canvas,page.design==="Tropics"?coast.page:"",forest?forestCss.forest:forestCss.chrome].join(" ")} data-preview={preview?"yes":"no"} style={{backgroundColor:page.paper||"#ffffff",color:page.ink||"#202731","--accent":page.accent||"#09685e","--button-ink":buttonInk(page.accent),"--radius":page.radius+"px","--popup-bg":page.paper||"white","--font":page.font}}>
    {(page.showHeader??forest)&&<Header page={page} visible={rendered} contact={jump}/>}
    {rendered.map(b=>{
      const section=<Section tools={tools} edit={edit} contact={contact} key={b.id} b={b} page={page} preview={preview} heading={heading===b.id}
      firstContact={jump} select={select} selected={selected===b.id} focus={selected===b.id?focus:undefined}/>;
      return tools?tools.section(b,section):section;
    })}
    {tools?.end()}
    {forest&&(page.showHeader??forest)&&firstContact&&page.headerButton&&!preview&&<div className={forestCss.mobileBar}>
      <a {...element(page,"headerButton")} className={forestCss.price} href={"#"+jump}>{page.headerButton}</a><Chat page={page}/>
    </div>}
    {(page.showFooter??forest)&&<footer className={forestCss.footer} {...element(page,"footer")}><span {...element(page,page.footerText?"footerText":"brand")}>{page.footerText||page.brand||page.name}</span><a {...element(page,"privacyLabel")} href="/privacy-policy">{page.privacyLabel||defaults.privacyLabel}</a><Chat page={page}/></footer>}
    {!edit&&form&&<dialog ref={dialog} className={css.popup} aria-label={form.title||"Enquiry"} onClick={e=>{if(e.target===e.currentTarget)dialog.current.close()}}>
      <div style={{padding:28,color:form.color||page.ink,background:form.background||page.paper}}><button type="button" aria-label="Close enquiry" style={{float:"right",fontSize:24}} onClick={()=>dialog.current.close()}>×</button>
      <h2>{form.title||"Enquire now"}</h2><p>{form.body}</p>
      <Enquiry b={form} page={page} preview={preview}/></div>
    </dialog>}
  </div>
}
