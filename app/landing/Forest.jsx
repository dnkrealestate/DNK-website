"use client";
import {useState} from "react";
import {FaWhatsapp} from "react-icons/fa";
import {element,defaults} from "./elements";
import css from "./forest.module.css";

export const lines = text => String(text||"").split("\n").map(t=>t.trim()).filter(Boolean);
export function Chat({page}){
  const phone=String(page.whatsapp||"").replace(/\D/g,"");
  if(!phone)return null;
  return <a {...element(page,"chatLabel")} className={css.chat} href={"https://wa.me/"+phone+"?text="+encodeURIComponent("Please send me details about "+page.name)} target="_blank" rel="noreferrer"><FaWhatsapp/> {page.chatLabel||defaults.chatLabel}</a>;
}

export function Header({page,visible,contact}){
  const [open,setOpen]=useState(false);
  const links=visible.filter(b=>b.menu);
  return <header {...element(page,"header")} className={css.header}>
    <a {...element(page,"brand")} className={css.brand} href={"#"+visible[0]?.id}>{page.logo?<img {...element(page,"logo")} src={page.logo} alt={page.brand||page.name}/>:page.brand||page.name}</a>
    {links.length>0&&<>
      <nav data-open={open}>{links.map(b=><a {...element(b,"menu",b.id)} key={b.id} href={"#"+b.id} onClick={()=>setOpen(false)}>{b.menu}</a>)}</nav>
      <button type="button" aria-label="Toggle navigation" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?"×":"☰"}</button>
    </>}
    {page.headerButton&&<a {...element(page,"headerButton")} className={css.price} href={contact?"#"+contact:"/contact"} onClick={()=>setOpen(false)}>{page.headerButton}</a>}
  </header>
}

export function Highlights({b}){
  return <>
    {b.stats&&<div {...element(b,"stats",b.id)} className={css.stats}>{lines(b.stats).map((line,i)=>{
      const [value,label]=line.split("|");
      return <div key={i}><strong {...element(b,"factValue"+i,b.id)}>{value?.trim()}</strong><span {...element(b,"factLabel"+i,b.id)}>{label?.trim()}</span></div>
    })}</div>}
    {b.highlights&&<ul {...element(b,"highlights",b.id)} className={css.checks}>{lines(b.highlights).map((text,i)=><li key={i} {...element(b,"highlight"+i,b.id)}>{text}</li>)}</ul>}
  </>;
}

export function Calculator({items,b}){
  const [price,setPrice]=useState("");
  const shares=items.map(it=>Number(String(it.body||"").replace(/%$/,"")));
  const valid=shares.every(x=>x>=0)&&Math.abs(shares.reduce((a,b)=>a+b,0)-100)<0.001;
  if(!valid)return <p>Payment estimates are available when the milestones total 100%.</p>;
  return <div className={css.calc}>
    <label {...element(b,"calcLabel",b.id)}>{b.calcLabel||defaults.calcLabel}
      <input type="number" min="0" placeholder={b.priceHint||defaults.priceHint} value={price} onChange={e=>setPrice(e.target.value)}/>
    </label>
    <div aria-live="polite">{items.map((it,i)=><div key={i}><span {...element(it,"title",b.id,i)}>{it.title}</span>
      <strong>{price>0?"AED "+(price*shares[i]/100).toLocaleString("en-US",{maximumFractionDigits:2}):"—"}</strong></div>)}</div>
  </div>
}
