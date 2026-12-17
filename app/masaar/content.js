const CF_BASE = "https://d1k91sbs9n9dpy.cloudfront.net/image/";
const cf = (file) => `${CF_BASE}${encodeURIComponent(file)}`;

export const PHONE = "+971555769195";
export const PHONE_DISPLAY = "+971 55 576 9195";
export const WHATSAPP_TEXT =
  "Hello, I am interested in Masaar by Arada in Sharjah (starting AED 1.9M). Please share the latest price list, floor plans, and available units.";

export const IMAGES = {
  aradaLogo: cf("636a765f-1954-40ff-9664-2b55d1dabc0blogo.webp"),
  masaarLogo: cf("2abaf4ca-0dc4-4135-a367-32370e6b087dlogo.webp"),
  masaarLogoAlt: cf("c6120a06-f76e-4256-9091-f9262d112d2elogo masaar.webp"),
  heroDesktop: cf("7b3e94df-dd48-4192-b840-98128a8f8c4bcover.webp"),
  heroMobile: cf("35a4c3ae-a8fe-4a61-a2d2-4231235e8fb1Masaar 3 by arada.webp"),
  main3: cf("2232e370-1e22-4f4b-bd6f-d9ff516f351bmain.webp"),
  gallery3_1: cf("485bfdd2-3690-4751-8bf6-5f4b61e3bb53gallery01.webp"),
  gallery3_2: cf("0a5faea7-17f1-47f3-a1a8-0cf0658d5dbdgallery02.webp"),
  gallery3_3: cf("02f77cbf-98dc-4ccf-bba7-1d3ca0a8d200gallery03.webp"),
  cover2: cf("58a8ca32-4870-455b-b350-408f8e33f6d5coverr.webp"),
  main2: cf("3818ee25-2da0-42b4-a679-a45fc6287659main masaar.webp"),
  gallery2_1: cf("820a4344-1859-49fe-a90b-adeade350397gallery 1 masaar.webp"),
  gallery2_2: cf("43a32638-7d26-4e97-86e4-549611824820gallery 2 masaar.webp"),
  gallery2_3: cf("8a2243ea-a2de-42f1-b19a-923e3d90d912gallery 3 masaar.webp"),
};

export const HERO_STATS = [
  { value: "AED 1.9M", label: "Starting Price" },
  { value: "5%", label: "Down Payment" },
  { value: "40 / 60", label: "Payment Plan" },
  { value: "2 – 5 BR", label: "Townhouses & Villas" },
];

export const TRUST_PILLARS = [
  "Direct Arada Inventory",
  "0% Commission",
  "100% Freehold (All Nationalities)",
  "Smart Home & Appliances Included",
];

export const UNIT_TIERS = [
  {
    id: "2br-townhouse",
    category: "townhouse",
    badge: "Best Entry Value",
    title: "2-Bedroom Townhouse",
    subtitle: "Warm modern architecture framed by shaded forest pathways",
    priceAed: 1_900_000,
    priceLabel: "AED 1.9M",
    area: "From 1,959 sq.ft",
    specs: ["Private Garden & Covered Parking", "Smart Home System Standard", "European Kitchen Appliances"],
    image: IMAGES.main3,
  },
  {
    id: "3br-townhouse",
    category: "townhouse",
    badge: "Most Popular",
    title: "3-Bedroom Townhouse",
    subtitle: "Mid & corner layouts with floor-to-ceiling woodland glazing",
    priceAed: 2_350_000,
    priceLabel: "From AED 2.35M*",
    area: "2,150 – 2,580 sq.ft",
    specs: ["Maid's Room + En-Suite Bedrooms", "Double Covered Carport", "Golden Visa Eligible (AED 2M+)"],
    image: IMAGES.gallery2_1,
  },
  {
    id: "4br-townhouse",
    category: "townhouse",
    badge: "Corner Plot",
    title: "4-Bedroom End Townhouse",
    subtitle: "Expansive corner plot designed for growing families",
    priceAed: 2_950_000,
    priceLabel: "From AED 2.95M*",
    area: "2,630 – 3,180 sq.ft",
    specs: ["Wrap-Around Private Garden", "Dual Living & Dining Zones", "Direct Access to Green Spine"],
    image: IMAGES.gallery3_1,
  },
  {
    id: "4br-villa",
    category: "villa",
    badge: "Standalone Villa",
    title: "4-Bedroom Forest Villa",
    subtitle: "Detached privacy with rooftop terrace and private pool option",
    priceAed: 4_100_000,
    priceLabel: "From AED 4.1M*",
    area: "3,780 – 4,600 sq.ft",
    specs: ["Detached Villa Plot", "Maid's & Driver's Quarters", "Private Garden & Terrace"],
    image: IMAGES.main2,
  },
  {
    id: "5br-villa",
    category: "villa",
    badge: "Signature Collection",
    title: "5-Bedroom Signature Forest Villa",
    subtitle: "Flagship multi-level sanctuary overlooking the deepest woodland",
    priceAed: 5_600_000,
    priceLabel: "From AED 5.6M*",
    area: "5,200 – 6,735 sq.ft",
    specs: ["Private Swimming Pool Included", "Double-Height Living Atrium", "VIP Forest Park Frontage"],
    image: IMAGES.gallery3_3,
  },
];

export const PAYMENT_MILESTONES = [
  { step: "01", pct: "5%", title: "On Booking", desc: "Reserve your preferred unit with instant allocation" },
  { step: "02", pct: "35%", title: "During Construction", desc: "Flexible stage-linked installments through handover" },
  { step: "03", pct: "60%", title: "On Handover (Q4 2028)", desc: "Pay the balance upon key handover or via mortgage" },
];

export const AMENITIES = [
  {
    title: "Swimmable Forest Lagoon",
    desc: "Crystal-clear central lagoon with natural rock waterfalls, shaded cabanas, and lakeside dining.",
    image: IMAGES.gallery3_2,
    tag: "Signature Feature",
  },
  {
    title: "50,000+ Tree Green Spine",
    desc: "A lush woodland heart linking every cluster via shaded walkways and cooler microclimates.",
    image: IMAGES.gallery2_1,
    tag: "Nature First",
  },
  {
    title: "5 km Cycling & Woodland Tracks",
    desc: "Dedicated looped cycling highway and 4.1 km forested jogging trail free from road traffic.",
    image: IMAGES.gallery2_2,
    tag: "Active Living",
  },
  {
    title: "Padel, Tennis & Sports Hub",
    desc: "Full-size football pitch, padel tennis courts, basketball courts, skate park, and fitness pavilion.",
    image: IMAGES.gallery3_3,
    tag: "Wellness",
  },
  {
    title: "Smart Homes & European Kitchens",
    desc: "Integrated lighting, climate, and security automation plus built-in cooker, hood, and washer/dryer.",
    image: IMAGES.gallery2_3,
    tag: "Standard Spec",
  },
  {
    title: "ZAD Park, Retail & Schools",
    desc: "Community market, cafés, outdoor forest cinema, mosque, and international school nearby.",
    image: IMAGES.main3,
    tag: "Self-Sustained",
  },
];

export const GALLERY_ITEMS = [
  { src: IMAGES.main2, alt: "Masaar by Arada forested villa sanctuary", label: "Forest Masterplan" },
  { src: IMAGES.main3, alt: "Contemporary Masaar townhouse exterior surrounded by trees", label: "Townhouse Facade" },
  { src: IMAGES.gallery3_1, alt: "Masaar villa terrace and landscaped private garden", label: "Private Garden" },
  { src: IMAGES.gallery3_2, alt: "Masaar living room with floor-to-ceiling natural light", label: "Sunlit Interiors" },
  { src: IMAGES.gallery2_2, alt: "Woodland jogging and cycling paths at Masaar", label: "Woodland Trails" },
  { src: IMAGES.gallery3_3, alt: "Masaar community recreation and signature villas", label: "Signature Villas" },
];

export const LOCATION_TIMES = [
  { time: "2 Mins", place: "Tilal Mall & Nasma Central Park", note: "Retail, leisure & green parks next door" },
  { time: "2 Mins", place: "Sharjah Mosque & Emirates Road (E611)", note: "Direct highway exit to Dubai & Northern Emirates" },
  { time: "15 Mins", place: "Sharjah International Airport & University City", note: "Top universities and aviation hub" },
  { time: "20 Mins", place: "Dubai International Airport (DXB) & Corniche", note: "Seamless daily Dubai commute" },
];

export const FAQ_ITEMS = [
  {
    q: "What is the starting price at Masaar by Arada?",
    a: "Residences at Masaar start from AED 1.9M for 2-bedroom townhouses, with 3 & 4-bedroom townhouses and 4 & 5-bedroom standalone forest villas also available. Register to receive the live inventory sheet with exact unit pricing.",
  },
  {
    q: "What is the payment plan for Masaar?",
    a: "Current releases offer an investor-friendly 40/60 payment structure: just 5% down payment on booking, 35% in scheduled construction installments, and 60% due upon handover (scheduled Q4 2028 for the latest phase).",
  },
  {
    q: "Can foreign buyers purchase freehold property in Masaar?",
    a: "Yes. Masaar offers 100% freehold ownership for all nationalities — both UAE residents and international investors can buy and hold full title deeds.",
  },
  {
    q: "Does buying in Masaar qualify for the UAE 10-Year Golden Visa?",
    a: "Yes. Properties priced at AED 2 million or above (including 3-bedroom townhouses and larger villas) meet the UAE property investment threshold for a 10-year Golden Visa, subject to current UAE government regulations.",
  },
  {
    q: "What features are included as standard inside each home?",
    a: "Every Masaar townhouse and villa comes with smart home automation (climate, lighting, and access control), floor-to-ceiling windows, private gardens, covered parking, and European-branded kitchen appliances including cooker, hood, and washer/dryer.",
  },
  {
    q: "How close is Masaar to Dubai?",
    a: "Located directly on Emirates Road (E611) and Khorfakkan Road in Al Suyoh, Sharjah, Masaar is approximately 20 minutes from Dubai International Airport (DXB) and 2 minutes from Tilal Mall and Sharjah Mosque.",
  },
];
