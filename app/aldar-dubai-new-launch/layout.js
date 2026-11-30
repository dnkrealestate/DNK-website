import { Josefin_Sans } from "next/font/google";
import content from "./content";

const josefin = Josefin_Sans({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-display",
  display: "swap",
});

const OG_IMAGE = "/assets/aldar-dubai-launch/grounds/og-the-grounds.jpg";

export const metadata = {
  title: "The Grounds by Aldar, Dubai | Townhouses from AED 2.65M",
  description:
    "The Grounds by Aldar near Dubai Silicon Oasis: 3 & 4-bedroom townhouses from AED 2.65M, semi-detached and independent villas. 5% down payment, 60/40 plan.",
  keywords:
    "The Grounds by Aldar, The Grounds Dubai, Aldar townhouses Dubai, Aldar villas Dubai, Aldar semi-detached villas, Dubai Silicon Oasis townhouses, Dubai Holding Aldar, The Grounds payment plan 60/40",
  icons: {
    icon: [
      { url: "/assets/aldar-dubai-launch/logos/logo-aldar-ink.svg", type: "image/svg+xml" },
    ],
    shortcut: "/assets/aldar-dubai-launch/logos/logo-aldar-ink.svg",
    apple: "/assets/aldar-dubai-launch/logos/logo-aldar-ink.svg",
  },
  openGraph: {
    title: "The Grounds by Aldar, Dubai | Townhouses from AED 2.65M",
    description:
      "3 & 4-bedroom townhouses from AED 2.65M, plus semi-detached and independent villas. 5% down payment, 60/40 plan. Register your interest with DNK Real Estate.",
    url: "https://www.dnkre.com/aldar-dubai-new-launch",
    siteName: "DNK Real Estate",
    type: "website",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Runners on a lit track through the gardens at The Grounds by Aldar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Grounds by Aldar, Dubai | Townhouses from AED 2.65M",
    description:
      "3 & 4-bedroom townhouses from AED 2.65M, plus semi-detached and independent villas. 5% down payment, 60/40 plan.",
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: "https://www.dnkre.com/aldar-dubai-new-launch",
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

const jsonLdSchema = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "The Grounds by Aldar",
  description:
    "The Grounds by Aldar is a new residential development near Dubai Silicon Oasis, created in partnership with Dubai Holding, with 3 and 4-bedroom townhouses, 4-bedroom semi-detached villas and 3 and 4-bedroom independent villas.",
  url: "https://www.dnkre.com/aldar-dubai-new-launch",
  image: `https://www.dnkre.com${OG_IMAGE}`,
  brand: {
    "@type": "Organization",
    name: "Aldar",
  },
  additionalProperty: [
    { "@type": "PropertyValue", name: "Unit Types", value: "3 & 4-Bedroom Townhouses, 4-Bedroom Semi-Detached Villas, 3 & 4-Bedroom Independent Villas" },
    { "@type": "PropertyValue", name: "Payment Plan", value: "60/40, 5% down payment" },
  ],
  offers: {
    "@type": "Offer",
    price: "2650000",
    priceCurrency: "AED",
    availability: "https://schema.org/PreOrder",
    url: "https://www.dnkre.com/aldar-dubai-new-launch",
    seller: {
      "@type": "RealEstateAgent",
      name: "DNK Real Estate",
      url: "https://dnkre.com",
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
    {
      "@type": "ListItem",
      position: 2,
      name: "The Grounds by Aldar",
      item: "https://www.dnkre.com/aldar-dubai-new-launch",
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: content.faq.items.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};

export default function AldarDubaiNewLaunchLayout({ children }) {
  return (
    <div className={josefin.variable}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {children}
    </div>
  );
}
