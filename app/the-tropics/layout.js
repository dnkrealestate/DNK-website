import { Cormorant_Garamond, Manrope } from "next/font/google";
import { FAQ_ITEMS, IMAGES, PAGE_URL, PHONE } from "./content";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-tropics-display",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-tropics-body",
  display: "swap",
});

const TITLE = "The Tropics by DAMAC Properties | From AED 699K at DAMAC Islands";
const DESCRIPTION =
  "The Tropics by DAMAC Properties at DAMAC Islands, Dubailand — studios from AED 699K, 1BR from AED 1.1M. 50/50 payment plan, handover 2030, EOI from AED 15K. Get the price list & floor plans.";
const OG_IMAGE = `https://www.dnkre.com${IMAGES.hero}`;

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords:
    "The Tropics by DAMAC Properties, The Tropics by DAMAC, The Tropics DAMAC Islands, DAMAC Islands apartments, DAMAC Islands studio, DAMAC 1 bedroom apartment Dubai, DAMAC Islands 50/50 payment plan, DAMAC Islands Dubailand, The Tropics price, The Tropics payment plan",
  openGraph: {
    title: TITLE,
    description:
      "Studios from AED 699K at DAMAC Islands — 50/50 payment plan, handover 2030, EOI from AED 15K. Lagoons, Aqua Dome and 26+ resort amenities.",
    url: PAGE_URL,
    siteName: "DNK Real Estate",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 2560,
        height: 1162,
        alt: "The Tropics by DAMAC Properties residences beside a palm-lined beach at DAMAC Islands",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Tropics by DAMAC Properties | DAMAC Islands",
    description: "Studios from AED 699K, 50/50 payment plan, handover 2030. EOI from AED 15K.",
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: PAGE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const residenceSchema = {
  "@context": "https://schema.org",
  "@type": "ApartmentComplex",
  name: "The Tropics by DAMAC Properties",
  description:
    "Studios, 1-bedroom and 1-bedroom + maid's apartments by DAMAC Properties at DAMAC Islands, Al Yalayis 1, Dubailand, Dubai. Prices from AED 699K, 50/50 payment plan and expected handover in 2030, with lagoons, an Aqua Dome, hot springs spa and more than 26 amenities.",
  url: PAGE_URL,
  image: OG_IMAGE,
  address: {
    "@type": "PostalAddress",
    streetAddress: "DAMAC Islands, Al Yalayis 1",
    addressLocality: "Dubailand, Dubai",
    addressCountry: "AE",
  },
  containedInPlace: { "@type": "Place", name: "DAMAC Islands" },
  amenityFeature: [
    "Lagoons",
    "Aqua Dome",
    "Hot springs spa",
    "Jungle river",
    "Mini-golf island",
    "Exclusive clubhouses",
  ].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
};

const agentSchema = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: "DNK Real Estate",
  url: "https://www.dnkre.com",
  telephone: PHONE,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Suite No: 603, Sama Building, Al Barsha 1",
    addressLocality: "Dubai",
    addressCountry: "AE",
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.dnkre.com" },
    { "@type": "ListItem", position: 2, name: "The Tropics by DAMAC Properties", item: PAGE_URL },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export default function TheTropicsLayout({ children }) {
  return (
    <div className={`${cormorant.variable} ${manrope.variable} font-[family-name:var(--font-tropics-body)]`}>
      {[residenceSchema, agentSchema, breadcrumbSchema, faqSchema].map((schema) => (
        <script
          key={schema["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      {children}
    </div>
  );
}
