import {block,template} from "./templates";
import {row,group,title,label,copy,action,form,photo} from "./sections";

const palettes=[
  {name:"Dune Atelier",ink:"#38281e",paper:"#faf5ed",tint:"#e9dccc",accent:"#89472d",font:"Georgia",radius:2,
    folder:"palm-springs-nakheel/images",place:"Palm Springs",gallery:"Thumbnails",
    photos:[["villa-5br-living-dining-1","Living and dining room"],["villa-4br-kitchen","Kitchen"],["villa-5br-master-bedroom","Main bedroom"],["landscape-garden-villas","Garden villas"],["community-pool-lifestyle","Community pool"]]},
  {name:"Lagoon Club",ink:"#062e39",paper:"#f4fbfb",tint:"#cceee7",accent:"#006959",font:"Arial",radius:24,
    folder:"damac-islands",place:"DAMAC Islands",gallery:"Mosaic",
    photos:[["hero-poster","Lagoon landscape"],["amenities/paddling","Paddling on the lagoon"],["amenities/lagoon-waterfalls","Waterfalls"],["amenities/water-platform","Water platform"],["amenities/jungle-river","River walk"],["amenities/aqua-park","Water park"]]},
  {name:"After Hours",ink:"#14171c",paper:"#f5f5f1",tint:"#e1e4e8",accent:"#3247bc",font:"Arial",radius:6,
    folder:"manchester-city-yas",place:"Yas Island",gallery:"Split",
    photos:[["amenities/amenity-rooftop-pool","Rooftop pool"],["units/unit-duplex-front","Duplex exterior"],["amenities/amenity-spa-wellness","Spa and wellness space"],["amenities/amenity-crystal-lagoon","Crystal lagoon"]]},
  {name:"The Green Edit",ink:"#19372b",paper:"#fafaf0",tint:"#e8edd9",accent:"#305b39",font:"Georgia",radius:18,
    folder:"aldar-dubai-launch/grounds",place:"Aldar communities",gallery:"Tabs",
    photos:[["haven-villa-garden","Haven garden villa"],["athlon-cyclists","Cycling at Athlon"],["the-wilds-river","The Wilds river"],["haven-villa-street","Haven streetscape"],["athlon-padel","Padel at Athlon"]]}
];
const asset=(p,i)=>"/assets/"+p.folder+"/"+p.photos[i][0]+".webp";
function kit(p){
  const {ink,paper,radius,font,accent}=p;
  const image=(i,ratio,r=radius)=>({...photo("",p.photos[i][1],ratio,r),image:asset(p,i)});
  const text=(value,size,tag="h2")=>({...title(value,size,tag),titleFont:font,titleWeight:font==="Arial"?"700":"400",titleTracking:font==="Arial"?-12:-6,titleHeight:104,titleMobileSize:Math.min(size,tag==="h1"?43:34)});
  const button=(value,fill=accent,color="#ffffff")=>({...action(value),buttonFill:fill,buttonColor:color,buttonRadius:radius?Math.max(radius,6):0});
  const section=(columns,props)=>row(columns,{background:paper,color:ink,spacing:56,widgetGap:20,...props});
  return {image,text,button,section};
}
function opening(i){
  const p=palettes[i],{ink,paper,tint}=p;
  const {section,image,text,button}=kit(p);
  switch(i){
    case 0:return section([[
      label("Palm Springs    /    Villa interiors",ink),text("The art of\nliving well",76,"h1"),
      copy("Step inside the villas, from the kitchen island to the garden terrace.",360),button("Request a private tour")
    ],[image(0,"5/4"),label("01     —     Living & dining",ink)]],{gap:38,spacing:42});
    case 1:return section([[
      label("DAMAC Islands   •   Dubai",ink),text("Meet me at\nthe lagoon.",72,"h1"),button("Explore the homes")
    ],[image(0,"1/1",32)],[image(1,"4/5",32),image(2,"4/5",32)]],{ratio:"2:2:1",gap:16,widgetGap:16,background:tint,spacing:44});
    case 2:return section([[label("Abu Dhabi    /    Yas Island","#c4d4ff"),text("YAS ISLAND\nAFTER HOURS",82,"h1"),
      button("Book a viewing  ↗","#cbd6ff",ink)]],{background:ink,color:paper,boxImage:asset(p,0),boxOverlay:55,boxTint:"#080f20",spacing:122});
    default:return section([[label("Aldar   /   Community guide",ink),text("A little more outdoors",66,"h1"),
      group([[image(0,"5/3")],[image(2,"5/3")],[image(1,"5/3")]],{gap:14}),
      button("Find a community")]],{align:"center",background:tint,spacing:42,widgetGap:26});
  }
}
function feature(i){
  const p=palettes[i],{ink,paper,tint}=p;
  const {section,image,text,button}=kit(p);
  switch(i){
    case 0:return section([[image(1,"3/4")],[label("Inside the home",paper),text("Space to gather.\nSpace to retreat.",42),copy("Compare how the kitchen, living room and private suites connect in each layout.")],[image(2,"3/4")]],{background:ink,color:paper,ratio:"1:2:1",align:"center"});
    case 1:return section([[label("The water guide",ink),text("Pick your pace",50),
      group([["Paddle",1],["Explore",4],["Play",5]].map(([name,n])=>[image(n,"4/3"),text(name,25,"h3")]),{gap:18})]]);
    case 2:return section([[image(1,"4/3")],[label("01   /   Architecture","#b9caff"),text("From the street to the skyline",46),copy("Compare the residences and ask about the outlook from each available home."),button("Request floor plans","#cbd6ff",ink)]],{background:ink,color:paper,ratio:"2:1"});
    default:return section([[image(3,"4/3")],[label("Community spotlight    /    Haven",ink),text("A garden at your door",52),copy("Browse the garden villas and take a closer look at the streets connecting them."),button("Ask about Haven")]],{gap:48});
  }
}
function enquiry(i){
  const p=palettes[i],{ink,paper,tint,accent,radius}=p;
  const {section,image,text}=kit(p);
  const heading=["Arrange a private tour","Plan your island visit","Get the residence guide","Which community suits you?"][i];
  const lead={...form("Request a callback"),inputRadius:radius,buttonRadius:radius,buttonFill:accent,formColor:ink,options:i===3?"Haven\nThe Wilds\nAthlon":"",residenceLabel:"Community"};
  const intro=[label(p.place,ink),text(heading,44),copy("Leave your details and a DNK adviser will contact you about availability and viewings.")];
  if(i===0||i===2)return section([[image(3,"1/1")],[...intro,lead]],{background:tint,gap:48});
  return section([[...intro],[lead]],{background:tint,col1Bg:paper,col1Padding:26,col1Radius:radius,gap:42});
}
export const modernSections=[opening,feature,enquiry].flatMap((build,n)=>palettes.map((p,i)=>["Modern",p.name+" · "+["Banner","Feature","Enquiry"][n],()=>build(i)]));
export const modernPages=palettes.map((p,i)=>["Modern",p.name,()=>{
  const {name,ink,paper,tint,accent,font,radius}=p;
  const gallery={...block("gallery"),title:["The interior collection","Around the lagoon","The residence tour","Explore the communities"][i],
    presentation:p.gallery,seconds:i===2?6:0,menu:"Gallery",color:ink,background:paper,
    items:p.photos.map(([,alt],n)=>({title:alt,alt,image:asset(p,n),body:""}))};
  const questions={...block("faq"),title:"Before your visit",menu:"FAQ",faqStyle:["Numbered","Cards","Split","Numbered"][i],background:i===2?ink:paper,color:i===2?paper:ink,items:[
    {title:"How can I compare floor plans?",body:"Tell us the rooms and features you need. An adviser can share the relevant plans."},
    {title:"Where can I check current pricing?",body:"Request the latest price sheet for the homes you are considering."},
    {title:"Can I schedule a viewing?",body:"Use the callback form below to discuss available dates and meeting points."}
  ]};
  return {...template(true),name,ink,paper,accent,font,radius,brand:"DNK Real Estate",showHeader:true,showFooter:true,
    headerFill:i===2?ink:tint,headerColor:i===2?paper:ink,headerButton:"Enquire",headerButtonFill:i===2?"#cbd6ff":accent,headerButtonColor:i===2?ink:"#ffffff",
    headerButtonRadius:radius,footerFill:ink,footerColor:paper,
    blocks:[opening(i),{...feature(i),menu:"Overview"},gallery,questions,enquiry(i)]};
}]);
