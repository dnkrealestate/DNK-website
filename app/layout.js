import { Poppins } from "next/font/google";
import "./globals.css";
import { SplashProvider } from "./context/SplashContext";
import ClientWrapper from "./components/ClientWrapper";
import Script from "next/script";
import { getLogo } from "@/services/projectServices";
import { getDeveloperSlugs } from "@/utils/developerSlugs";
import PixelTracker from "./PixelTracker";
import ClarityProvider from "./components/ClarityProvider";
import PageViewTracker from "./components/PageViewTracker";
import GclidCapture from "./components/GclidCapture";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const coverImageUrl =
  "https://lh3.googleusercontent.com/p/AF1QipMGg3wpa6l31rxUQyV7-wHeGDKZ0GKjyPsso52e=s1360-w1360-h1020";

const jsonLdSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "DNK Real Estate",
  url: "https://www.dnkre.com",
  logo: "https://www.dnkre.com/logo.webp",
  sameAs: [
    "https://www.instagram.com/dnk_re/",
    "https://www.facebook.com/dnkrealestate1/",
    "https://www.linkedin.com/company/dnkrealestate/",
  ],
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+971555769195",
    contactType: "Sales",
    email: "info@dnkre.com",
    areaServed: "United Arab Emirates",
  },
  address: {
    "@type": "PostalAddress",
    addressCountry: "AE",
    streetAddress: "Suite No: 603, Sama Building, Al Barsha 1 - Al Barsha, Dubai, United Arab Emirates",
    addressLocality: "Al Barsha",
    addressRegion: "Dubai",
    postalCode: "26048",
  },
};

/* ✅ GLOBAL SEO (Next.js App Router supported only) */
export const metadata = {
  metadataBase: new URL("https://www.dnkre.com"),
  title: {
    default:
      "Best Off Plan Properties in Dubai | Apartments, Villas & Investments",
    // template: "%s | DNK Real Estate",
  },
  description:
    "Discover your ideal property in Dubai with DNK Real Estate. Explore off-plan projects, luxury apartments, villas, and high-ROI investment opportunities.",
  keywords:
    "Off Plan Properties Dubai, Dubai Real Estate, Apartments for Sale Dubai, Villas Dubai",
  alternates: {
    canonical: "https://www.dnkre.com",
  },
  openGraph: {
    title:
      "Best Off Plan Properties in Dubai | Apartments, Villas & Investments",
    description:
      "Explore premium off-plan properties in Dubai with high ROI potential.",
    url: "https://www.dnkre.com/",
    siteName: "DNK Real Estate",
    images: [
      {
        url: coverImageUrl,
        width: 1200,
        height: 630,
        alt: "DNK Real Estate Dubai",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    images: [coverImageUrl],
  },
  robots: "index, follow",
  // DNK favicon for every page (pages can still override).
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default async function RootLayout({ children }) {
  let logoData = null;
  const developerSlugs = await getDeveloperSlugs();

  try {
    const logo = await getLogo();
    logoData = logo?.[0] || null;
  } catch (error) {
    console.error("Logo fetch failed:", error);
  }

  return (
    <html lang="en">
      <head>
        {/* Google tag (gtag.js) - AW-16927541094 */}
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=AW-16927541094"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
              window.gtag('js', new Date());
              window.gtag('config', 'G-Q883FW1J89');
              window.gtag('config', 'AW-16927541094', { send_page_view: false });
              window.gtag('event', 'page_view', { send_to: 'AW-16927541094' });
              window.gtagSendEvent = function(url, eventName, params) {
                var navigated = false;
                var callback = function () {
                  if (navigated) return;
                  navigated = true;
                  if (typeof url === 'string') {
                    window.location = url;
                  }
                };
                var payload = Object.assign(
                  {
                    send_to: 'AW-16927541094',
                    event_callback: callback,
                    event_timeout: 2000
                  },
                  params || {}
                );
                window.gtag('event', eventName || 'page_view', payload);
                return false;
              };
            `,
          }}
        />
      </head>
      <body className={`antialiased ${poppins.className}`}>
        {/* ✅ Google Tag Manager */}
        <Script id="gtm-tf2h2j8z" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-TF2H2J8Z');`}
        </Script>
        {/* ✅ Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-TF2H2J8Z"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        {/* ✅ Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-Q883FW1J89"
          strategy="afterInteractive"
        />

      {/* ✅ Meta Pixel Code */}
        <Script
        id="meta-pixel"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '702378121580941');
            fbq('track', 'PageView');
          `,
        }}
      />

        {/* ✅ Meta Pixel NoScript Fallback */}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src={`https://www.facebook.com/tr?id=702378121580941&ev=PageView&noscript=1`}
            alt="meta-pixel"
          />
        </noscript>
        

        {/* ✅ JSON-LD (server-rendered so crawlers see it without running JS) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
        />

        {/* ✅ Snapchat Pixel */}
        <Script id="snapchat-pixel" strategy="afterInteractive">
          {`
            (function(e,t,n){
              if(e.snaptr)return;
              var a=e.snaptr=function(){
                a.handleRequest ? a.handleRequest.apply(a,arguments) : a.queue.push(arguments)
              };
              a.queue=[];
              var s='script';
              r=t.createElement(s);
              r.async=!0;
              r.src=n;
              var u=t.getElementsByTagName(s)[0];
              u.parentNode.insertBefore(r,u);
            })(window,document,'https://sc-static.net/scevent.min.js');

            snaptr('init', 'd67e3280-a2aa-4a97-9a37-b861892b7198');

            snaptr('track', 'PAGE_VIEW');
          `}
        </Script>

        <SplashProvider>
          <ClientWrapper developerSlugs={developerSlugs} spclLogo={logoData}>
            <PixelTracker />
            <ClarityProvider />
            <PageViewTracker />
            <GclidCapture />
            {children}
          </ClientWrapper>
        </SplashProvider>
      </body>
    </html>
  );
}
