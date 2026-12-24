// Content for The Tropics by DAMAC Properties landing page (/the-tropics).
// Facts come from the project's published marketing material. Pricing,
// sizes, payment plan and handover are not yet released by DAMAC Properties, so the
// page sells the Expression of Interest (EOI) rather than inventing numbers.
// Update the "TBA" values here once DAMAC Properties publishes the launch details.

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
  { value: "Studio & 1 BR", label: "Apartments" },
  { value: "26+", label: "Resort Amenities" },
  { value: "24", label: "Residential Buildings" },
  { value: "8 Min", label: "To Global Village" },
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
  { value: "2", label: "Basement levels in every building" },
  { value: "2027", label: "Expected first launch of the year by DAMAC Properties" },
];

export const RESIDENCES = [
  {
    id: "studio",
    title: "Studio Apartment",
    badge: "Compact Living",
    subtitle: "An open, light-filled layout for first-time buyers, professionals and investors.",
    image: IMAGES.interior,
    alt: "Marble-clad arrival lobby at The Tropics by DAMAC Properties",
    details: [
      { label: "Layout", value: "Open-plan studio" },
      { label: "Size", value: "To be announced" },
      { label: "Launch price", value: "To be announced" },
    ],
  },
  {
    id: "1br",
    title: "1-Bedroom Apartment",
    badge: "Extra Space",
    subtitle: "A separate bedroom to unwind in, with resort living on your doorstep.",
    image: IMAGES.bedroom,
    alt: "Sunlit bedroom with floor-to-ceiling windows overlooking palm trees",
    details: [
      { label: "Layout", value: "1 bedroom + living" },
      { label: "Size", value: "To be announced" },
      { label: "Launch price", value: "To be announced" },
    ],
  },
];

export const EOI_STEPS = [
  {
    step: "01",
    title: "Register Your Interest",
    desc: "Share your preferred layout. Registering is free and places you on the priority list.",
  },
  {
    step: "02",
    title: "Receive Launch Details",
    desc: "Get the official price list, floor plans and payment plan the moment DAMAC Properties releases them.",
  },
  {
    step: "03",
    title: "Choose Your Unit Early",
    desc: "Your DNK adviser helps you select a unit and complete the booking at launch.",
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
  { src: IMAGES.bedroom, alt: "Bedroom interior with palm views", label: "Bedroom" },
  { src: IMAGES.waterfallYoga, alt: "Waterfall and beach beside the lagoon", label: "Waterfall Beach" },
  { src: IMAGES.interior, alt: "Marble lobby with sculptural chandelier", label: "Arrival Lobby" },
  { src: IMAGES.jungleRiver, alt: "Jungle river with kayakers and bird towers", label: "Jungle River" },
  { src: IMAGES.socialPool, alt: "Clubhouse pool deck at dusk", label: "Clubhouse" },
  { src: IMAGES.communitySquare, alt: "Community square with library pavilions and gardens", label: "Community Square" },
  { src: IMAGES.lagoon, alt: "Lagoon activities at DAMAC Islands", label: "Lagoon Life" },
];

export const LOCATION_TIMES = [
  { time: "8", place: "Global Village" },
  { time: "12", place: "IMG Worlds of Adventure" },
  { time: "13", place: "Dubai Miracle Garden" },
  { time: "30", place: "Burj Al Arab" },
  { time: "30–40", place: "Al Maktoum International Airport" },
  { time: "40", place: "The Dubai Mall" },
  { time: "40", place: "Palm Jumeirah" },
  { time: "45", place: "Dubai International Airport" },
];

export const FAQ_ITEMS = [
  {
    q: "Where is The Tropics by DAMAC Properties located?",
    a: "The Tropics is part of DAMAC Islands, the island-themed master community by DAMAC Properties in Al Yalayis 1, Dubailand, Dubai. It is about 8 minutes from Global Village and 30–40 minutes from Al Maktoum International Airport.",
  },
  {
    q: "What types of homes are available at The Tropics?",
    a: "The Tropics offers studio and 1-bedroom apartments. They add compact home options to DAMAC Islands, alongside the community's townhouses and villas, and suit first-time buyers, working professionals, couples and investors.",
  },
  {
    q: "What is the starting price of The Tropics?",
    a: "DAMAC Properties has not yet announced launch prices. Register your interest and a DNK adviser will send you the official price list as soon as it is released.",
  },
  {
    q: "What is the payment plan?",
    a: "The payment plan, booking amount and payment milestones will be announced by DAMAC Properties at launch. Registered clients receive the details first.",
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
    a: "Registering through this page is a free, no-obligation enquiry. It puts you on DNK's priority list for launch details. It is not a reservation or payment; any booking is made directly with the developer at launch.",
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
