import {WWURL} from "@/url/axios";
import {stripHtml} from "@/utils/stripHtml";

export const uid = () => "s"+Math.random().toString(36).slice(2,11);
export const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90).replace(/-+$/,"");
export const themes = {
  Sand: {paper:"#faf8f3", ink:"#222f2b", accent:"#92522f", font:"Georgia", radius:2},
  Lagoon: {paper:"#eff7f6", ink:"#10393f", accent:"#00665c", font:"Arial", radius:16},
  Midnight: {paper:"#151922", ink:"#faf7ee", accent:"#945430", font:"Georgia", radius:8},
};
export const labels = {container:"Columns",hero:"Banner slider",story:"Image & text",gallery:"Gallery slider",cards:"Amenities",facts:"Project facts",floor:"Floor plans",faq:"FAQ",contact:"Enquiry form",video:"Video",cta:"Call to action"};
const media = "/assets/pojects/addressVilla/";
const slide = (title,image="",body="")=>({title,image,body,alt:""});
export function block(type) {
  const defaults = {
    container:{columns:2,layout:"grid",gap:24,spacing:36,stack:true,ratio:"1:1"},
    hero:{kicker:"DNK REAL ESTATE",button:"Request details",link:"#enquire",height:560,shade:42,seconds:6,
      items:[slide("Find your next home in Dubai",media+"sliderImg01.webp","Explore the residences and request current availability."),slide("A closer look at the community",media+"sliderImg02.webp")]},
    story:{title:"About the development",image:media+"gallary01.webp",body:"Compare the layouts, outdoor spaces and finishes. Ask our team which homes match your needs."},
    gallery:{title:"Explore the residences",items:[1,2,3].map(i=>slide("",media+"sliderImg0"+i+".webp"))},
    cards:{title:"Community highlights",items:["Outdoor spaces","Interiors","The neighbourhood"].map((t,i)=>slide(t,media+"sliderImg0"+(i+3)+".webp"))},
    facts:{items:[slide("Location","","Dubai"),slide("Starting price","","On request"),slide("Payment plan","","Ask an adviser")]},
    floor:{title:"Floor plans",items:[1,2].map(i=>slide("Layout "+i,media+"floorPlan0"+i+".webp"))},
    faq:{title:"Frequently asked questions",items:[slide("How can I check availability?","","Send us your contact details below. Our team will confirm available units.")]},
    contact:{title:"Request a callback",body:"Tell us how to reach you to discuss prices, floor plans and availability.",button:"Send enquiry",success:"Thank you. We have received your enquiry."},
    video:{title:"Take a tour",video:""},
    cta:{title:"Speak to a property adviser",button:"Get in touch",link:"#enquire"},
  };
  return {id:uid(),type,items:[],align:"left",spacing:52,...defaults[type]};
}
export function template(blank=false) {
  return {name:"New campaign",slug:"",...themes.Sand,seo:"",description:"",
    blocks:blank?[]:["hero","facts","story","gallery","floor","faq","contact"].map(block)};
}

export function fromPromotion(p){
  const url = file=>file ? (/^https:\/\//i.test(file)?file:WWURL+file) : "";
  const name = p.projectName || p.promoUrl || "Promotion";
  const blocks=[];
  const add=(type,data)=>blocks.push({...block(type),...data});
  add("hero",{logo:url(p.developerlogo),kicker:p.developer||"",video:url(p.bannerVideo),
    items:[{...slide(p.bannerTitle||name,url(p.bannerImage),stripHtml(p.subParagraph||p.subHead)),alt:p.altBannerImage||""}]});
  const facts=[["Location",p.location],["Starting price",p.startingPrice],["Handover",p.handover],["Payment plan",p.paymentPlanMain]].filter(v=>v[1]);
  if(facts.length)add("facts",{items:facts.map(([title,value])=>slide(title,"",value))});
  for(const n of [1,2]) if(p["about0"+n]||p["aboutImg"+n])add("story",{title:n===1?p.aboutBannerTitle||name:"",image:url(p["aboutImg"+n]),alt:p["altAboutImage0"+n]||"",body:stripHtml(p["about0"+n]),reverse:n===2});
  const photos=Object.keys(p).filter(k=>/^amenitieImage\d+$/.test(k)&&p[k]).sort((a,b)=>a.localeCompare(b,"en",{numeric:true}));
  if(photos.length)add("gallery",{title:p.amenitiesSectionTitle||"Amenities",items:photos.map(k=>({...slide("",url(p[k])),alt:p["altA"+k.slice(1)]||""}))});
  if(p.floorPlans?.length)add("floor",{title:p.floorPlanSectionTitle||"Floor plans",items:p.floorPlans.map(f=>({...slide(f.title||f.heading||"",url(f.image),stripHtml(f.content)),alt:f.altText||""}))});
  if(p.masterPlanImage)add("story",{title:p.masterPlanTitle||"Master plan",body:stripHtml(p.masterPlanDescription),image:url(p.masterPlanImage),alt:p.altMasterPlanImage||""});
  if(p.paymentPlan?.length)add("facts",{title:p.paymentPlanTitle||"Payment plan",items:p.paymentPlan.map(r=>slide(r.tableData1||"","",[r.tableData2,r.tableData3].filter(Boolean).join(" · ")))});
  const questions=[1,2,3,4,5].filter(i=>p["q"+i]);
  if(questions.length)add("faq",{title:p.faqTitle||"FAQs",items:questions.map(i=>slide(p["q"+i],"",stripHtml(p["a"+i])))});
  add("contact",{title:p.footerBannerTitle||"Request details",body:stripHtml(p.footerBannerSubTitle),button:p.footerBannerBtnName||"Send enquiry"});
  return {...template(true),name,slug:slugify(p.promoUrl||name),seo:p.seoTitle||"",description:stripHtml(p.projectdescription),
    accent:/^#[a-f0-9]{6}$/i.test(p.themeColor)?p.themeColor:themes.Sand.accent,blocks};
}
