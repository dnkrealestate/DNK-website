import { block, template } from "./templates";

const assets = "/assets/yas-riva-reserve/";
const image = (title, path, body = "") => ({ title, image: assets + path + ".webp", alt: title, body });

export function forestTemplate() {
  const contact = {
    ...block("contact"), title: "Request a private consultation",
    body: "Tell us which villa you prefer. Our team will share the latest floor plans and availability.",
    button: "Request prices & floor plans", background: "#0b2119", color: "#ffffff",
    options: "4-bedroom villa\n5-bedroom villa\n6-bedroom villa\nStill exploring",
  };
  return {
    ...template(true), design: "Forest", paper: "#f5f3ee", ink: "#12251c", accent: "#d7ae71",
    font: "Georgia", radius: 16, brand: "DNK Real Estate", whatsapp: "971555769195",
    headerButton: "Get price list", formHeading: "Get prices & floor plans",
    formIntro: "Choose a residence and request the latest availability from DNK.",
    blocks: [
      {...block("hero"), kicker: "Aldar  ·  Yas Island, Abu Dhabi", height: 730, shade: 22,
        button: "Explore residences", seconds: 0, link: "#residences",
        stats: "4–6 BR | Villa sizes\nYas Island | Location\nAldar | Developer\nOn request | Pricing",
        highlights: "Canal-side setting\nInland and waterfront homes\nLandscaped parks\nOutdoor terraces",
        items: [
          {...image("Yas Riva Reserve","hero/hero-1","Explore four, five and six-bedroom villas among the gardens and waterways of Yas Island."), mobile: assets+"units/villa-5br-rear.webp"},
          image("Life by the canal","hero/hero-2","Compare villa layouts and find the outdoor space that suits your family."),
        ],
      },
      {...block("cards"), id:"residences", menu:"Residences", kicker:"Residences & pricing", title:"Choose your villa",
        items:[4,5,6].map(n=>image(n+"-bedroom villa","units/villa-"+n+"br-rear","Request the floor plan and current price.")),button:"Request availability",link:"#enquire"},
      {...block("facts"),menu:"Payment plan",kicker:"Payment milestones",title:"Plan your purchase",background:"#0b2119",color:"#ffffff",
        body:"Use this illustrative split to estimate payments. Ask for the current developer schedule before booking.",
        calculator:true,items:[{title:"On booking",body:"10%"},{title:"During construction",body:"40%"},{title:"On handover",body:"50%"}]},
      {...block("cards"),menu:"Amenities",kicker:"Community life",title:"Time outdoors, close to home",background:"#ffffff",
        items:[image("Waterfront terrace","amenities/waterfront-terrace"),image("Linear parks","amenities/linear-parks"),image("Community garden","amenities/hobby-garden")]},
      {...block("gallery"),menu:"Gallery",kicker:"Gallery",title:"Inside Yas Riva Reserve",items:[
        image("Villa interiors","gallery/gallery-4br"),image("Community walkways","gallery/gallery-walkway"),image("Play spaces","gallery/gallery-kids")]},
      {...block("story"),menu:"Location",kicker:"Location",title:"Yas Island, Abu Dhabi",body:"See how the residential neighbourhood connects to the waterfront. Ask DNK for directions and viewing appointments.",
        image:assets+"renders/location-aerial.webp",alt:"Aerial view of Yas Island",button:"View on map",link:"https://www.google.com/maps/search/?api=1&query=Yas+Island+Abu+Dhabi",background:"#ffffff"},
      {...block("faq"),menu:"FAQ",title:"Frequently asked questions",items:[
        {title:"Which villas can I compare?",body:"The range includes four, five and six-bedroom designs. Contact us to check which plots are available."},
        {title:"How do I get a floor plan?",body:"Select your preferred residence in the enquiry form and request the plan from DNK."},
        {title:"Can I arrange a viewing?",body:"Share your contact details and our team will discuss available appointments with you."}]},
      contact,
    ],
  };
}
