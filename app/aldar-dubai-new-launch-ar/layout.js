import { Alexandria, Cairo } from "next/font/google";
import content from "./content";

const alexandria = Alexandria({
  subsets: ["arabic", "latin"],
  weight: ["300", "400"],
  variable: "--font-display",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

const OG_IMAGE = "/assets/aldar-dubai-launch/grounds/og-the-grounds.jpg";
const PAGE_URL = "https://www.dnkre.com/aldar-dubai-new-launch-ar";

export const metadata = {
  title: "The Grounds من ألدار في دبي | تاون هاوس من 2.65 مليون درهم",
  description:
    "The Grounds من ألدار بالقرب من واحة دبي للسيليكون: تاون هاوس 3 و4 غرف نوم من 2.65 مليون درهم، وفيلات شبه منفصلة ومستقلة. دفعة أولى 5% وخطة دفع 60/40.",
  keywords:
    "The Grounds by Aldar, The Grounds من ألدار, تاون هاوس ألدار دبي, فيلات ألدار دبي, فيلات شبه منفصلة دبي, تاون هاوس واحة دبي للسيليكون, دبي القابضة ألدار, خطة دفع 60/40",
  icons: {
    icon: [
      { url: "/assets/aldar-dubai-launch/logos/logo-aldar-ink.svg", type: "image/svg+xml" },
    ],
    shortcut: "/assets/aldar-dubai-launch/logos/logo-aldar-ink.svg",
    apple: "/assets/aldar-dubai-launch/logos/logo-aldar-ink.svg",
  },
  openGraph: {
    title: "The Grounds من ألدار في دبي | تاون هاوس من 2.65 مليون درهم",
    description:
      "تاون هاوس 3 و4 غرف نوم من 2.65 مليون درهم، وفيلات شبه منفصلة ومستقلة. دفعة أولى 5% وخطة دفع 60/40. سجّل اهتمامك مع DNK العقارية.",
    url: PAGE_URL,
    siteName: "DNK Real Estate",
    type: "website",
    locale: "ar_AE",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "عدّاؤون على مسار مضاء بين حدائق The Grounds من ألدار",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Grounds من ألدار في دبي | تاون هاوس من 2.65 مليون درهم",
    description:
      "تاون هاوس 3 و4 غرف نوم من 2.65 مليون درهم، وفيلات شبه منفصلة ومستقلة. دفعة أولى 5% وخطة دفع 60/40.",
    images: [OG_IMAGE],
  },
  alternates: {
    canonical: PAGE_URL,
    languages: {
      en: "https://www.dnkre.com/aldar-dubai-new-launch",
      ar: PAGE_URL,
    },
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
  name: "The Grounds من ألدار",
  description:
    "The Grounds من ألدار مشروع سكني جديد بالقرب من واحة دبي للسيليكون بالشراكة مع دبي القابضة، ويضم تاون هاوس بثلاث وأربع غرف نوم، وفيلات شبه منفصلة بأربع غرف نوم، وفيلات مستقلة بثلاث وأربع غرف نوم.",
  url: PAGE_URL,
  image: `https://www.dnkre.com${OG_IMAGE}`,
  brand: {
    "@type": "Organization",
    name: "ألدار",
  },
  additionalProperty: [
    { "@type": "PropertyValue", name: "أنواع الوحدات", value: "تاون هاوس 3 و4 غرف نوم، فيلات شبه منفصلة 4 غرف نوم، فيلات مستقلة 3 و4 غرف نوم" },
    { "@type": "PropertyValue", name: "خطة الدفع", value: "60/40، دفعة أولى 5%" },
  ],
  offers: {
    "@type": "Offer",
    price: "2650000",
    priceCurrency: "AED",
    availability: "https://schema.org/PreOrder",
    url: PAGE_URL,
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
    { "@type": "ListItem", position: 1, name: "الرئيسية", item: "https://www.dnkre.com" },
    {
      "@type": "ListItem",
      position: 2,
      name: "The Grounds من ألدار",
      item: PAGE_URL,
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

export default function AldarDubaiNewLaunchArLayout({ children }) {
  return (
    <div dir="rtl" lang="ar" className={`${alexandria.variable} ${cairo.variable}`}>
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
