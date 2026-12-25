// Content for The Tropics by DAMAC Properties landing page (/the-tropics).
// Facts come from the project's published marketing material and DNK's launch
// sheet (starting prices, 50/50 payment plan, 2030 handover, EOI from AED 15K).
// Unit sizes are not published yet, so the page offers floor plans on request.

const BASE = "/assets/the-tropics/";

export const PAGE_URL = "https://www.dnkre.com/the-tropics";

export const PHONE = "+971555769195";
export const PHONE_DISPLAY = "+971 55 576 9195";
export const WHATSAPP_TEXT =
  "Hello, I am interested in The Tropics by DAMAC Properties at DAMAC Islands (studios & 1-bedroom apartments). Please register my interest and share the launch price list and floor plans.";

export const IMAGES = {
  damacLogo: `${BASE}damac.svg`,
  hero: `${BASE}hero.webp`,
  pool: `${BASE}pool.webp`,
  lagoon: `${BASE}lagoon.webp`,
  yoga: `${BASE}yoga.webp`,
  bedroom: `${BASE}bedroom.webp`,
  interior: `${BASE}interior.webp`,
  studio: `${BASE}studio-apartment.webp`,
  campaign: `${BASE}campaign.webp`,
  jungleRiver: `${BASE}jungle-river.webp`,
  communitySquare: `${BASE}community-square.webp`,
  lagoonWide: `${BASE}lagoon-wide.webp`,
  waterfallYoga: `${BASE}waterfall-yoga.webp`,
  socialPool: `${BASE}social-pool.webp`,
  floatingPavilions: `${BASE}floating-pavilions.webp`,
  reelVideo: `${BASE}reel.mp4`,
  reelPoster: `${BASE}reel-poster.webp`,
  // Background textures
  textureGreen: `${BASE}texture-green.webp`,
  texturePalms: `${BASE}texture-palms.webp`,
  textureMarble: `${BASE}texture-marble.webp`,
};

export const HERO_STATS = [
  { value: "AED 699K", label: "Starting Price" },
  { value: "50/50", label: "Payment Plan" },
  { value: "2030", label: "Handover" },
  { value: "AED 15K", label: "EOI From" },
];

// Shown in the payment plan panel.
export const PRICE_HIGHLIGHTS = [
  { label: "Launching from", value: "AED 699K", note: "≈ INR 1.77 Cr" },
  { label: "Expected handover", value: "2030", note: "Pay 50% on completion" },
  { label: "EOI from", value: "AED 15K", note: "Secure your unit early" },
];

// Percentages must add up to 100 — they also size the progress bar.
export const PAYMENT_PLAN = [
  { percent: 5, title: "Booking", when: "On booking", color: "#2FB7B3" },
  { percent: 10, title: "Within 30 days", when: "Of booking", color: "#5EEAD4" },
  { percent: 35, title: "During construction", when: "Over 3.5 years", color: "#D4AF7A" },
  { percent: 50, title: "On handover", when: "Expected 2030", color: "#E7CB98" },
];

export const TRUST_PILLARS = [
  "Priority EOI Registration",
  "Launch Price List First",
  "Free Site Visit Assistance",
  "End-to-End Purchase Support",
];

export const MARQUEE = [
  "Lagoon Living",
  "Aqua Dome",
  "Hot Springs Spa",
  "Jungle River",
  "Cascading Waterfalls",
  "Mini-Golf Island",
  "Exclusive Clubhouses",
  "Paddle-Boat Rides",
  "Bird Park",
  "Fresh Fruit Market",
];

export const PROJECT_FACTS = [
  { value: "24", label: "Residential buildings across two phases" },
  { value: "9", label: "Residential floors above ground & podium" },
  { value: "2030", label: "Expected handover" },
  { value: "50/50", label: "Payment plan — half on handover" },
];

export const RESIDENCES = [
  {
    id: "studio",
    title: "Studio Apartment",
    badge: "Compact Living",
    image: IMAGES.studio,
    alt: "Bright apartment bedroom with blue accents, floor-to-ceiling windows and built-in wardrobes",
    formUnit: "Studio",
    details: [
      { label: "Layout", value: "Open-plan studio" },
      { label: "Starting price", value: "AED 699K" },
      { label: "Handover", value: "2030" },
    ],
  },
  {
    id: "1br",
    title: "1-Bedroom Apartment",
    badge: "Extra Space",
    image: IMAGES.bedroom,
    alt: "Sunlit bedroom with floor-to-ceiling windows overlooking palm trees",
    formUnit: "1 Bedroom",
    details: [
      { label: "Layout", value: "1 bedroom + living" },
      { label: "Starting price", value: "AED 1.1M" },
      { label: "Handover", value: "2030" },
    ],
  },
  {
    id: "1br-maid",
    title: "1-Bedroom + Maid's",
    badge: "Flexible Room",
    image: IMAGES.interior,
    alt: "Marble-clad interior with living and dining area at The Tropics by DAMAC Properties",
    formUnit: "1 Bedroom + Maid's",
    details: [
      { label: "Layout", value: "1 bedroom + maid's room" },
      { label: "Starting price", value: "AED 1.4M" },
      { label: "Handover", value: "2030" },
    ],
  },
];

export const EOI_STEPS = [
  {
    step: "01",
    title: "Register Your Interest",
    desc: "Share your preferred layout and buying purpose. Registering is free and places you on the priority list.",
  },
  {
    step: "02",
    title: "Get Prices & Floor Plans",
    desc: "Your DNK adviser sends the full price list, floor plans and current availability.",
  },
  {
    step: "03",
    title: "Secure Your Unit with an EOI",
    desc: "Reserve your preferred unit with an EOI from AED 15K, then complete the booking with DAMAC Properties.",
  },
];

export const LIFESTYLE = [
  {
    id: "lagoon",
    tab: "Lagoon Living",
    title: "Turquoise lagoons at your door",
    desc: "Glide across the lagoon on a paddle-boat, follow the jungle river and cool off beneath cascading waterfalls.",
    image: IMAGES.lagoonWide,
    alt: "Wide turquoise lagoon with beach cabanas, islands and palm-lined walkways",
    points: ["Turquoise lagoons", "Jungle river", "Cascading waterfalls", "Paddle-boat rides"],
  },
  {
    id: "wellness",
    tab: "Wellness",
    title: "Slow mornings, restored evenings",
    desc: "Begin the day with yoga beside the waterfall, then unwind in the hot springs pools and wellness pavilions.",
    image: IMAGES.waterfallYoga,
    alt: "Yoga deck beside a waterfall and turquoise lagoon beach",
    points: ["Hot springs spa", "Floating yoga decks", "Wellness experiences", "Jogging trails"],
  },
  {
    id: "play",
    tab: "Play & Leisure",
    title: "Island adventures for every age",
    desc: "Take a paddle-boat along the jungle river, visit the bird park, enjoy indoor water fun in the Aqua Dome or a round on the mini-golf island.",
    image: IMAGES.jungleRiver,
    alt: "Kayakers on a jungle river with timber bird-watching towers at sunset",
    points: ["Aqua Dome", "Mini-golf island", "Golf simulator", "Jungle swings"],
  },
  {
    id: "social",
    tab: "Social Life",
    title: "Everyday life, resort-style",
    desc: "Exclusive clubhouses, dining destinations and a fresh fruit market keep daily life close to home.",
    image: IMAGES.socialPool,
    alt: "Clubhouse pool deck with lounge pods and seating islands at dusk",
    points: ["Exclusive clubhouses", "Dining destinations", "Fresh fruit market", "Retail outlets"],
  },
];

export const AMENITIES = [
  { icon: "water", title: "Lagoons & Waterfalls" },
  { icon: "dome", title: "Aqua Dome" },
  { icon: "spa", title: "Hot Springs Spa" },
  { icon: "river", title: "Jungle River" },
  { icon: "golf", title: "Mini-Golf Island" },
  { icon: "simulator", title: "Golf Simulator" },
  { icon: "club", title: "Exclusive Clubhouses" },
  { icon: "boat", title: "Paddle-Boat Rides" },
  { icon: "bird", title: "Bird Park & Tortoise Garden" },
  { icon: "dining", title: "Dining Destinations" },
  { icon: "kids", title: "Children's Play Area" },
  { icon: "run", title: "Jogging Trails" },
];

export const GALLERY_ITEMS = [
  { src: IMAGES.hero, alt: "The Tropics by DAMAC Properties residences beside a palm-lined beach", label: "The Residences" },
  { src: IMAGES.pool, alt: "Resort-style pool and cabanas at The Tropics", label: "The Beach Club" },
  { src: IMAGES.floatingPavilions, alt: "Floating pavilions and hot springs pools along the lagoon", label: "Hot Springs" },
  { src: IMAGES.yoga, alt: "Floating yoga decks on the lagoon", label: "Floating Yoga" },
  { src: IMAGES.lagoonWide, alt: "Lagoon with beach cabanas and tropical islands", label: "The Lagoon" },
  { src: IMAGES.bedroom, alt: "Bedroom interior with floor-to-ceiling windows", label: "Bedroom" },
  { src: IMAGES.waterfallYoga, alt: "Waterfall and beach beside the lagoon", label: "Waterfall Beach" },
  { src: IMAGES.interior, alt: "Marble lobby with sculptural chandelier", label: "Arrival Lobby" },
  { src: IMAGES.jungleRiver, alt: "Jungle river with kayakers and bird towers", label: "Jungle River" },
  { src: IMAGES.socialPool, alt: "Clubhouse pool deck at dusk", label: "Clubhouse" },
  { src: IMAGES.communitySquare, alt: "Community square with library pavilions and gardens", label: "Community Square" },
  { src: IMAGES.lagoon, alt: "Lagoon activities at DAMAC Islands", label: "Lagoon Life" },
];

export const LOCATION_TIMES = [
  { time: "10", place: "Al Maktoum International Airport" },
  { time: "15", place: "Global Village" },
  { time: "20", place: "Downtown Dubai & Burj Khalifa" },
  { time: "20", place: "Dubai Marina & Palm Jumeirah" },
  { time: "30", place: "JAFZA (Jebel Ali Free Zone)" },
];

export const FAQ_ITEMS = [
  {
    q: "Where is The Tropics by DAMAC Properties located?",
    a: "The Tropics is part of DAMAC Islands, the island-themed master community by DAMAC Properties in Al Yalayis 1, Dubailand, Dubai. It is about 10 minutes from Al Maktoum International Airport, 15 minutes from Global Village and 20 minutes from Downtown Dubai, Dubai Marina and Palm Jumeirah.",
  },
  {
    q: "What types of homes are available at The Tropics?",
    a: "The Tropics offers studios, 1-bedroom apartments and 1-bedroom apartments with a maid's room. They add compact home options to DAMAC Islands, alongside the community's townhouses and villas, and suit first-time buyers, working professionals, couples and investors.",
  },
  {
    q: "What is the starting price of The Tropics?",
    a: "Studios start from AED 699K (about INR 1.77 Cr), 1-bedroom apartments from AED 1.1M and 1-bedroom + maid's apartments from AED 1.4M. Register your interest and a DNK adviser will send you the full price list and current availability.",
  },
  {
    q: "What is the payment plan?",
    a: "The Tropics has a 50/50 payment plan: 5% on booking, 10% within 30 days, 35% over 3.5 years during construction and the remaining 50% on handover.",
  },
  {
    q: "When is the expected handover?",
    a: "Handover is expected in 2030.",
  },
  {
    q: "How big is the project?",
    a: "The development is planned as 24 residential buildings across two phases. Each building has nine residential floors above the ground and podium levels, plus two basement levels.",
  },
  {
    q: "What amenities will residents enjoy?",
    a: "Residents have access to more than 26 amenities at DAMAC Islands, including lagoons, cascading waterfalls, a jungle river, the Aqua Dome, a hot springs spa, mini-golf island, golf simulator, exclusive clubhouses, paddle-boat rides, a bird park and tortoise garden, dining and a fresh fruit market.",
  },
  {
    q: "What does registering an Expression of Interest (EOI) mean?",
    a: "An EOI lets you secure your preferred unit early, starting from AED 15K. Registering your interest through this page is separate: it is free, has no obligation and is not a booking. A DNK adviser will explain the EOI and booking steps with DAMAC Properties.",
  },
  {
    q: "Can brokers or agents register through this page?",
    a: "No. This page is for home buyers and investors only. Enquiries from brokers or agents are not accepted through this form.",
  },
  {
    q: "Who is the developer of The Tropics?",
    a: "The Tropics is developed by DAMAC Properties, founded by Hussain Sajwani in 2002 and known for master communities such as DAMAC Hills and DAMAC Lagoons.",
  },
];
