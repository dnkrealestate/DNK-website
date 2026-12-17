import Script from "next/script";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { FAQ_ITEMS, IMAGES } from "./content";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-masaar-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-masaar-body",
  display: "swap",
});

const PAGE_URL = "https://www.dnkre.com/masaar";

export const metadata = {
  title: "Masaar by Arada | Forest Townhouses & Villas from AED 1.9M",
  description:
    "Explore Masaar by Arada in Sharjah — 2 to 5-bedroom forested townhouses and villas starting from AED 1.9M. 5% down payment, 40/60 plan, 50,000+ trees, swimmable lagoon. Register with DNK Real Estate.",
  keywords:
    "Masaar by Arada, Masaar Sharjah, Masaar Villas, Masaar Townhouses, Masaar 3 Arada, Arada Sharjah properties, Masaar payment plan, Masaar starting price AED 1.9M",
  openGraph: {
    title: "Masaar by Arada | Forest Townhouses & Villas from AED 1.9M",
    description:
      "2–5BR forested townhouses & villas by Arada starting from AED 1.9M with 5% booking and 40/60 payment plan. Unlock floor plans and live unit availability.",
    url: PAGE_URL,
    siteName: "DNK Real Estate",
    type: "website",
    images: [
      {
        url: IMAGES.heroDesktop,
        width: 1200,
        height: 630,
        alt: "Masaar by Arada forested townhouse and villa community in Sharjah",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Masaar by Arada | Starting AED 1.9M",
    description:
      "2–5BR forest townhouses and villas in Sharjah with 5% down payment and 40/60 plan.",
    images: [IMAGES.heroDesktop],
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

const productSchema = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Masaar by Arada",
  description:
    "Master-planned forest residential community by Arada in Al Suyoh, Sharjah, featuring 2, 3, and 4-bedroom townhouses and 4 and 5-bedroom villas starting from AED 1.9M.",
  url: PAGE_URL,
  image: IMAGES.heroDesktop,
  brand: {
    "@type": "Organization",
    name: "Arada",
  },
  additionalProperty: [
    { "@type": "PropertyValue", name: "Unit Types", value: "2-4 BR Townhouses & 4-5 BR Villas" },
    { "@type": "PropertyValue", name: "Payment Plan", value: "40/60, 5% Down Payment" },
    { "@type": "PropertyValue", name: "Ownership", value: "100% Freehold" },
  ],
  offers: {
    "@type": "Offer",
    price: "1900000",
    priceCurrency: "AED",
    availability: "https://schema.org/InStock",
    url: PAGE_URL,
    seller: {
      "@type": "RealEstateAgent",
      name: "DNK Real Estate",
      url: "https://www.dnkre.com",
      telephone: "+971555769195",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Suite No: 603, Sama Building, Al Barsha 1",
        addressLocality: "Dubai",
        addressCountry: "AE",
      },
    },
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.dnkre.com" },
    { "@type": "ListItem", position: 2, name: "Masaar by Arada", item: PAGE_URL },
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

export default function MasaarLayout({ children }) {
  return (
    <div className={`${cormorant.variable} ${jakarta.variable} font-[family-name:var(--font-masaar-body)]`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Google Ads conversion tag — reuses the gtag.js library loaded in root layout */}
      <Script id="masaar-gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('config', 'AW-16927541094');
        `}
      </Script>

      {children}
    </div>
  );
}
