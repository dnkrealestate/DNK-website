const base="/assets/the-tropics/";
const sand="#faf7ef", sea="#073d42", pearl="#fffdf7", gold="#e9cc97";
const scene=(file,title,alt,body="")=>({title,body,image:base+file+".webp",alt});
const section=(id,type,fields)=>({id,type,items:[],spacing:84,align:"left",...fields});

export function tropics(){
  return {
    name:"The Tropics by DAMAC",slug:"the-tropics",design:"Tropics",
    seo:"The Tropics by DAMAC | Studios & 1-Bedroom Apartments in Dubai",
    description:"Explore The Tropics at DAMAC Islands in Dubai. View the apartment interiors, lagoons and pool, and request floor plans and pricing from DNK Real Estate.",
    shareImage:base+"hero.webp",brand:"DAMAC",logo:base+"damac.svg",
    font:"Georgia",paper:sand,ink:sea,accent:sea,radius:4,
    showHeader:true,showFooter:true,headerButton:"Register interest",headerButtonColor:sea,headerButtonFill:pearl,
    footerText:"The Tropics by DAMAC   ·   Enquiries by DNK Real Estate",footerFill:sea,
    popupForm:true,blocks:[
      section("welcome","hero",{headingTag:"h1",kicker:"DAMAC ISLANDS   /   DUBAI",height:670,shade:0,spacing:80,
        button:"Get prices & floor plans",link:"#popup",buttonColor:sea,buttonFill:gold,
        items:[
          scene("hero","The Tropics","Beach and palm-lined apartment buildings at The Tropics","Studios and one-bedroom apartments by DAMAC"),
          scene("pool","The Beach Club","Pool and loungers surrounded by palm trees","A morning swim, a shaded cabana and time to linger."),
          scene("lagoon","Lagoon life","Paddleboards on a turquoise lagoon","A different view of the community from the water.")
        ]}),
      section("details","facts",{columns:4,spacing:35,align:"center",background:sand,items:[
        {title:"DAMAC Islands",body:"Community"},{title:"Studio & 1 BR",body:"Residences"},
        {title:"DAMAC",body:"Developer"},{title:"On request",body:"Current pricing"}]}),
      section("residences","story",{menu:"Residences",kicker:"01   /   THE RESIDENCES",title:"A quieter side of Dubai",background:pearl,
        body:"At The Tropics, warm stone tones and soft fabrics frame views of the palms. Choose a studio for an open layout, or a one-bedroom apartment for a separate place to unwind.",
        image:base+"bedroom.webp",alt:"Sunlit bedroom with floor-to-ceiling windows overlooking palms",
        button:"Compare floor plans",link:"#popup"}),
      section("island-life","gallery",{menu:"Island life",kicker:"02   /   THE COMMUNITY",title:"A day by the lagoon",presentation:"Tabs",background:sea,color:pearl,items:[
        scene("yoga","Yoga decks","Floating yoga decks on the lagoon","Start the morning with a stretch on the water, before the sun reaches the palms."),
        scene("lagoon","Lagoon","Paddlers crossing the lagoon","Follow the shoreline by paddleboard, or take the long way home along the water."),
        scene("pool","Pool & beach club","Loungers and cabanas beside the pool","Cool off in the pool, then settle into a shaded spot by the water.")
      ]}),
      section("gallery","gallery",{menu:"Gallery",kicker:"03   /   GALLERY",title:"Inside The Tropics",presentation:"Thumbnails",background:sand,items:[
        scene("interior","Arrival","Cream stone lobby with a sculptural ceiling and lounge seating"),
        scene("bedroom","Bedroom","Bedroom in soft sand and cream tones"),
        scene("pool","Pool terrace","Palm-lined terrace by the swimming pool"),
        scene("hero","The residences","Architectural rendering of The Tropics by DAMAC")
      ]}),
      section("questions","faq",{menu:"FAQ",kicker:"04   /   PROJECT DETAILS",title:"Before you enquire",faqStyle:"Split",background:pearl,items:[
        {title:"Where is The Tropics?",body:"The Tropics is a residential project by DAMAC in the DAMAC Islands community in Dubai. Ask DNK for the latest community plan and building locations."},
        {title:"Which layouts can I request?",body:"You can request studio and one-bedroom plans. Select your preference in the form so an adviser can check available layouts and sizes."},
        {title:"What are the prices and payment terms?",body:"Request the latest developer price list and payment schedule for your preferred apartment. Prices and availability can change."},
        {title:"When is handover expected?",body:"Ask for the latest written handover schedule from DAMAC. The images on this page are illustrative renderings and may differ from the completed development."}
      ]}),
      section("enquire","contact",{kicker:"05   /   PRIVATE ENQUIRIES",title:"Find your residence",body:"Request the latest pricing, floor plans and availability for The Tropics. A DNK Real Estate adviser will contact you.",
        background:sea,color:pearl,boxImage:base+"lagoon.webp",boxTint:"#002c30",boxOverlay:76,
        options:"Studio\nOne-bedroom apartment\nBoth layouts",residenceLabel:"Preferred residence",residenceHint:"Select a layout",
        nameHint:"Your full name",phoneHint:"Mobile number",emailHint:"Email address",button:"Request project details",buttonFill:sea,buttonColor:pearl,
        formFill:sand,formColor:sea,formPadding:30,inputBorder:"#b5c9c4",success:"Thank you. A DNK adviser will be in touch about The Tropics."})
    ]
  };
}
