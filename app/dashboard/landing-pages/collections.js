import {block,template} from "./templates";
import {tropics} from "../../landing/tropics";
import {modernPages,modernSections} from "./modern";
import {designs} from "./sections";

const pine="#123730",paper="#faf7ef",night="#192434",white="#ffffff";
const asset=path=>"/assets/yas-riva-reserve/"+path+".webp";
const slide=(title,path,body,alt)=>({title,image:asset(path),body,alt:alt||title});
const views=()=>[
  slide("Waterfront","hero/hero-2","Follow the canal to the waterfront terrace and find a place to sit by the water.","Canal and waterfront villas"),
  slide("Gardens","amenities/hobby-garden","Explore the community garden and paths connecting the homes.","Landscaped community garden"),
  slide("Interiors","gallery/gallery-4br","Look inside a four-bedroom villa and see how the living spaces connect.","Villa living space")
];
const homes=()=>[4,5,6].map(n=>slide(n+" bedrooms","units/villa-"+n+"br-rear","Compare the "+n+"-bedroom villa’s outdoor space and ask for the latest layout.","Garden side of a "+n+"-bedroom villa"));
function preset(type,props){return {...block(type),background:white,color:pine,...props}}
const gallery=(presentation,title,items=views(),props={})=>preset("gallery",{presentation,title,items,...props});
const hero=(title,path,props={})=>preset("hero",{color:white,background:pine,headingTag:"h1",kicker:"Yas Island   /   Abu Dhabi",items:[slide(title,path,"Discover the villa collection and request a private viewing.","Yas Island villa development")],seconds:0,...props});
const questions=()=>[
  {title:"Which homes can I compare?",body:"Explore four-, five- and six-bedroom layouts. Request the current availability list for individual plots."},
  {title:"How do I get a floor plan?",body:"Tell us your preferred number of bedrooms in the enquiry form. An adviser can share the matching plans."},
  {title:"Can I arrange a viewing?",body:"Leave your phone number and preferred day. Our team will contact you to agree on a time."},
  {title:"What should I ask about before booking?",body:"Ask for the current price sheet, payment schedule and a breakdown of any additional charges."}
];
const faq=(faqStyle,props)=>preset("faq",{faqStyle,title:"Questions about the villas",items:questions(),...props});
const location=(title,path,props)=>preset("story",{kicker:"Location",title,image:asset(path),alt:title,body:"Explore the setting on Yas Island, Abu Dhabi. Open the island map or ask us for directions to your appointment.",button:"Open island map ↗",link:"https://www.google.com/maps/search/?api=1&query=Yas+Island+Abu+Dhabi",...props});
const strip=(items,props)=>preset("facts",{items:items.map(([title,body])=>({title,body})),title:"",columns:items.length,spacing:26,align:"center",...props});
const logos=reverse=>gallery("Logo loop","",["Emaar","Sobha","Damac","Meraas","Binghatti","Aldar"].map((alt,i)=>({image:"/assets/dubaiApaetment/logo0"+(i+1)+".webp",alt})),{reverse,spacing:22,loopSpeed:28,logoHeight:50,background:reverse?paper:white});
export const extras=[
 ["Banners","Sunset showcase",()=>hero("At the water’s edge","hero/hero-2",{align:"center",height:680,shade:54})],
 ["Banners","Garden cinema",()=>hero("A day on Yas Island","renders/overview-parks",{video:"/assets/yas-riva-reserve/video/life-video.mp4",height:640,shade:48})],
 ["Banners","Design edition",()=>hero("The villa collection","units/villa-6br-rear",{align:"right",height:520,kicker:"Architecture    /    The collection",buttonFill:paper,buttonColor:pine})],
 ["Sliders","Waterfront slideshow",()=>hero("By the canal","hero/hero-2",{items:views(),seconds:5,height:620})],
 ["Sliders","Villa showcase",()=>hero("Villa collection","hero/hero-1",{items:homes(),seconds:6,align:"center",shade:56,button:"Get the plans"})],
 ["Sliders","Gallery with thumbnails",()=>gallery("Thumbnails","Explore the community",views(),{seconds:5})],
 ["Sliders","Split carousel",()=>gallery("Split","Inside the collection",homes(),{seconds:6,background:night,color:white})],
 ["Tabs","Residence selector",()=>gallery("Tabs","Compare the villas",homes(),{background:paper})],
 ["Tabs","Lifestyle tabs",()=>gallery("Tabs","Life on the island",views(),{background:pine,color:white})],
 ["Scroll","Waterfront chapters",()=>gallery("Scroll","From canal to courtyard",views(),{background:paper})],
 ["Scroll","Villa walkthrough",()=>gallery("Scroll","A closer look",homes(),{background:night,color:white,reverse:true})],
 ["Galleries","Editorial mosaic",()=>gallery("Mosaic","Scenes from Yas Island",[...views(),...homes()])],
 ["Galleries","Photo contact sheet",()=>gallery("Grid","The villa gallery",[...homes(),...views()],{background:paper})],
 ["Compact rows","Project snapshot",()=>strip([["Yas Island","Location"],["Villas","Property type"],["4–6","Bedrooms"],["On request","Availability"]],{background:pine,color:white})],
 ["Compact rows","Three steps",()=>strip([["01   Explore","Compare the layouts"],["02   Enquire","Request a price list"],["03   Visit","Meet an adviser"]],{background:paper,align:"left"})],
 ["Compact rows","Villa sizes",()=>strip([["4 bedrooms","Garden villa"],["5 bedrooms","Family villa"],["6 bedrooms","Large villa"]],{background:night,color:white})],
 ["Logos","Developer ribbon",()=>logos(false)],
 ["Logos","Reverse logo loop",()=>logos(true)],
 ["FAQ","Numbered accordion",()=>faq("Numbered",{background:paper})],
 ["FAQ","Two-column cards",()=>faq("Cards",{background:night,color:white})],
 ["FAQ","Side-by-side guide",()=>faq("Split",{background:pine,color:white})],
 ["Location","Aerial map",()=>location("Yas Island, Abu Dhabi","renders/location-aerial",{background:paper})],
 ["Location","Master plan",()=>location("Explore the master plan","renders/masterplan",{background:night,color:white,reverse:true})],
 ["Location","Park connections",()=>location("Around the neighbourhood","renders/overview-parks",{background:white})]
];
export const sections=[...modernSections,...designs,...extras];
function campaign(name,accent,background,names){
  const blocks=names.map(entry=>{
    const [label,menu]=entry.split("|");
    const build=sections.find(([,title])=>title===label)[2];
    return {...build(),menu:menu||""};
  });
  return {...template(true),name,brand:"DNK Real Estate",showHeader:true,showFooter:true,headerButton:"Enquire",accent,paper:background,ink:pine,font:"Georgia",radius:8,blocks};
}
export const homepages=[
 ["Waterfront","The Tropics",tropics],
 ...modernPages,
 ["Waterfront","Canal House",()=>campaign("Canal House","#886238",paper,["Waterfront slideshow","Project snapshot","Editorial introduction|Overview","Residence selector|Villas","Editorial mosaic|Gallery","Aerial map|Location","Numbered accordion|FAQ","Private viewing"])],
 ["Architecture","The Design Collection",()=>campaign("The Design Collection",pine,white,["Architectural split","Three steps","Villa walkthrough|Residences","Gallery with thumbnails|Gallery","Master plan|Location","Two-column cards|FAQ","Brochure request"])],
 ["Lifestyle","Garden Living",()=>campaign("Garden Living","#35684b",paper,["Garden cinema","Lifestyle tabs|Lifestyle","Garden triptych|Gardens","Residence comparison|Villas","Park connections|Location","Side-by-side guide|FAQ","Private viewing"])],
 ["Architecture","Villa Portfolio",()=>campaign("Villa Portfolio","#253a50",white,["Villa showcase","Villa sizes","Waterfront chapters|Overview","Photo contact sheet|Gallery","Island location|Location","Numbered accordion|FAQ","Brochure request"])],
 ["Waterfront","Island Journal",()=>campaign("Island Journal","#7f5134",paper,["Sunset showcase","Project snapshot","Split carousel|Villas","Garden triptych|Lifestyle","Master plan|Location","Private viewing"])],
 ["Lifestyle","Property Studio",()=>campaign("Property Studio","#315e58",white,["Design edition","Developer ribbon","Residence comparison|Collection","Lifestyle tabs|Community","Film and introduction|Film","Aerial map|Location","Two-column cards|FAQ","Brochure request"])]
];
