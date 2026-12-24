import {block,uid} from "./templates";

const cream="#f6f2e9",pine="#102f2b",gold="#e9c68e",white="#ffffff",ink="#18282a";
const asset=name=>"/assets/yas-riva-reserve/"+name+".webp";
const field=(widget,props)=>({id:uid(),widget,...props});
const label=(body,color=pine)=>field("text",{body,bodySize:12,bodyWeight:"700",bodyTracking:20,bodyCase:"uppercase",bodyColor:color});
const title=(text,size=42,tag="h2")=>field("heading",{title:text,tag,titleSize:size,titleMobileSize:Math.min(size,33),titleHeight:110,titleFont:"Georgia"});
const copy=(body,maxWidth=480)=>field("text",{body,bodySize:17,bodyHeight:156,maxWidth});
const photo=(src,alt,imageRatio="3/2",imageRadius=0)=>field("image",{image:asset(src),alt,imageRatio,imageRadius,imageFit:"cover"});
const action=(button,light=false)=>field("button",{button,link:"#enquire",buttonFill:light?cream:pine,buttonColor:light?pine:white,buttonRadius:4,buttonGap:8});
const form=button=>field("form",{title:"",button,buttonFill:pine,buttonColor:white,inputFill:white,inputBorder:"#c0cdc8",inputRadius:6,formColor:ink});
function row(columns,style={}){
  const count=columns.length;
  return {...block("container"),columns:count,ratio:Array(count).fill(1).join(":"),background:cream,color:ink,
    gap:36,spacing:64,widgetGap:18,alignItems:"center",...style,
    items:columns.flatMap((items,column)=>items.map(item=>({...item,column})))};
}
function group(columns,style){
  return {...row(columns,{spacing:0,background:"",color:"",gap:20,...style}),widget:"container"};
}
const backdrop=(src,overlay=52)=>({boxImage:asset(src),boxOverlay:overlay,boxTint:"#061b20",background:pine,color:white});
const scenes=[
  ["amenities/waterfront-terrace","Waterfront terrace","By the water"],
  ["amenities/linear-parks","Landscaped park paths","Through the parks"],
  ["amenities/hobby-garden","Community garden","In the garden"]
];
export {row,group,title,label,copy,action,form,photo};
export const designs=[
  ["Banners","Canal panorama",()=>row([[
    label("Yas Island   /   Abu Dhabi",gold),title("A home by the water",66,"h1"),
    copy("Explore the villas, walk the waterfront and choose the view you want to wake up to."),action("Request a private tour",true)
  ]],{...backdrop("hero/hero-2"),spacing:130,maxWidth:1100})],
  ["Banners","Architectural split",()=>row([[
    label("The villa collection"),title("Room to grow",60,"h1"),copy("Compare villa layouts, garden spaces and the way each home opens to the outdoors."),action("Explore availability")
  ],[photo("units/villa-5br-rear","Garden side of a five-bedroom villa","1/1",18)]],{background:"#eee5d6",gap:52})],
  ["Banners","Garden retreat",()=>row([[label("Private residences",gold),title("Life among the gardens",56,"h1"),action("Plan a visit",true)]],
    {...backdrop("renders/overview-parks",46),align:"center",spacing:144})],
  ["Overview","Editorial introduction",()=>row([[photo("gallery/gallery-4br","Four-bedroom villa","4/3")],[
    label("01   /   The residences"),title("Inside the villa"),copy("Start with the spaces you use most. See how the living room connects to the terrace and where your family can gather."),
    action("Get the floor plans")
  ]],{ratio:"2:1",background:white,gap:48})],
  ["Overview","Island location",()=>row([[label("Location",gold),title("Find your way around Yas Island"),copy("See the waterfront, nearby parks and access roads from above. Ask our team for directions to your viewing."),action("Request directions",true)],
    [photo("renders/location-aerial","Aerial view of the development and surrounding roads","3/2",10)]],{background:pine,color:white,ratio:"1:2"})],
  ["Overview","Residence comparison",()=>row([[label("Villa collection"),title("Choose your layout"),
    group([4,5,6].map(n=>[photo("units/unit-"+n+"br-inland",n+"-bedroom villa","4/3",8),title(n+" bedrooms",26,"h3"),action("Ask about this villa")]),{alignItems:"stretch"})
  ]],{background:"#f2f4f1"})],
  ["Galleries","Garden triptych",()=>row([[label("Community spaces",gold),title("A day outdoors"),
    group(scenes.map(([src,alt,name])=>[photo(src,alt,"1/1"),title(name,25,"h3")]),{alignItems:"stretch",gap:16})
  ]],{background:pine,color:white})],
  ["Galleries","Asymmetric photo wall",()=>row([[photo("hero/hero-3","Villa exterior","3/2",10)],
    [photo("gallery/gallery-walkway","Walkway through the development","16/10",10),photo("gallery/gallery-kids","Children’s play area","16/10",10)]],
    {ratio:"2:1",gap:16,widgetGap:16,background:white,spacing:36})],
  ["Galleries","Film and introduction",()=>row([[field("video",{video:"/assets/yas-riva-reserve/video/life-video.mp4",image:asset("hero/hero-1"),controlsMode:"Show",soundMode:"Muted",videoRatio:"16/9",videoRadius:12})],
    [label("Watch the film",gold),title("A closer look",38),copy("Take a video tour of the homes and surrounding landscape.")]],{background:"#17202b",color:white,ratio:"2:1"})],
  ["Enquiries","Private viewing",()=>row([[label("Private appointments",gold),title("See the villas in person",54),copy("Tell us how to reach you. A property adviser will contact you to arrange a viewing.")],
    [{...title("Book a visit",28,"h3"),titleColor:pine},form("Request a viewing")]],{...backdrop("hero/hero-1",60),col1Bg:cream,col1Padding:28,col1Radius:14,col1Gap:12,ratio:"1:1",gap:52})],
  ["Enquiries","Brochure request",()=>row([[photo("units/unit-waterfront","Waterfront villa","4/3",12)],
    [label("Digital brochure"),title("Request the collection",36),form("Request my brochure")]],{background:cream,gap:52})],
  ["Enquiries","Closing invitation",()=>row([[label("Speak with an adviser",gold),title("Which home fits your plans?",36)],[action("Request a callback",true)]],
    {ratio:"2:1",col1Align:"center",background:"#153e3b",color:white,spacing:54})]
];
