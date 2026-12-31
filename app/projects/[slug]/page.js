import { getProjectById } from '@/services/projectServices';
import { getCachedProjectList } from '@/services/projectListServer';
import React from 'react';
import { getTeamList } from '@/services/teamServices';
import { WWURL } from '@/url/axios';
import ProjectDetailClient from './components/ProjectDetailClient';
import { getCreatedTime } from '@/utils/projectSort';

// Utility function to generate slug
// Must match the card/search slug (ProjectCard, HomeMegaSearch): trim first,
// so names saved with stray spaces (e.g. " Golf Trails at Emaar South")
// still resolve instead of becoming "-golf-trails-...".
function generateSlug(name) {
  return String(name || '').trim().replace(/\s+/g, '-').toLowerCase();
}

// Get day number of the year (1–366)
function getDayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff =
    date - start +
    (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

// Pick 1 item daily per project (deterministic)
function pickDailyItemPerProject(list, projectId) {
  if (!Array.isArray(list) || list.length === 0) return [];
  
  // Simple hash from project ID
  const hash =
    projectId
      .split('')
      .reduce((acc, char) => acc + char.charCodeAt(0), 0) || 0;

  const day = getDayOfYear();
  const index = (day + hash) % list.length;

  return [list[index]];
}

// Static Paths
export async function generateStaticParams() {
  const projects = await getCachedProjectList();
  if (!projects) return [];

  return projects.map((project) => ({
    slug: generateSlug(project?.projectname),
  }));

}

// Metadata
export async function generateMetadata({ params }) {
  const { slug } = await params;

  const projects = await getCachedProjectList();
  const matchedProject = projects.find(
    (p) => generateSlug(p.projectname) === slug
  );

  if (!matchedProject) {
    return { title: 'Project Not Found' };
  }

  const project = await getProjectById({ projectname: matchedProject.projectname });

  if (!project || !project.data) {
    return { title: 'Project Not Found' };
  }
  project.data.projectname = String(project.data.projectname || '').trim();

  const {
    projectname,
    locationname,
    developer,
    projectdescription,
    projectkeyword,
    coverimage,
    developerlogo,
    thumbnail,
    gallary1,
  } = project.data;

  const currentYear = new Date().getFullYear();

  const title = `${projectname} at ${locationname} - ${developer.replace(/-/g, ' ')}`;
  const description = `${projectdescription}`;
  const keywords = [
    projectname,
    projectkeyword,
    developer.replace(/-/g, ' '),
    `${projectname} by ${developer.replace(/-/g, ' ')}`,
    `${projectname} at ${locationname}`,
    `${locationname} properties`,
    `Best property ${currentYear}`,
    `Luxury properties in Dubai`,
    `Dubai off-plan properties`,
    `Cheap property for sale in Dubai`,
    `Dubai property market ${currentYear}`,
    `${currentYear} Dubai real estate`,
    `${developer.replace(/-/g, ' ')} Best Project?`,
  ];

  const canonicalUrl = `https://www.dnkre.com/projects/${slug}`;
  const coverImageUrl = coverimage ? `${WWURL}${coverimage}` : null;
  const developerLogoUrl = developerlogo
    ? `${WWURL}${encodeURIComponent(developerlogo)}`
    : 'https://www.dnkre.com/favicon.ico';
  const thumbnailUrl = thumbnail ? `${WWURL}${gallary1}` : null;

  return {
    title,
    description,
    keywords: keywords.join(', '),
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'DNK Real Estate',
      type: 'website',
      images: [
        {
          url: thumbnailUrl,
          width: 1200,
          height: 630,
          alt: title,
          type: 'image/webp',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [thumbnailUrl],
    },
    alternates: {
      canonical: canonicalUrl,
    },
    link: [
      { rel: 'canonical', href: canonicalUrl },
      { rel: 'preload', as: 'image', href: coverImageUrl, type: 'image/webp', fetchpriority: 'high' },
      { rel: 'preload', as: 'image', href: developerLogoUrl, type: 'image/webp', fetchpriority: 'high' },
      { rel: 'shortcut icon', href: 'https://www.dnkre.com/favicon.ico' },
    ],
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-96x96.png", sizes: "96x96" },
        { url: "/favicon.svg", type: "image/svg+xml" }
      ],
      apple: "/apple-touch-icon.png",
    },
    meta: {
      author: 'DNK Real Estate',
      robots: 'index, follow',
    },
    metadataBase: "https://www.dnkre.com",
  };
}

// JSON-LD builders — rendered as real <script> tags directly in the page
// component's JSX (see ProjectDetail below), since Next's Metadata API has
// no built-in "jsonLd" field; a custom one silently renders nothing.
// Shared DNK office details for structured data (kept in sync with app/layout.js).
const DNK_LOGO = "https://www.dnkre.com/web-app-manifest-512x512.png";
const DNK_OFFICE_IMAGE =
  "https://lh3.googleusercontent.com/p/AF1QipMGg3wpa6l31rxUQyV7-wHeGDKZ0GKjyPsso52e=s1360-w1360-h1020";
const DNK_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "Suite No: 603, Sama Building, Al Barsha 1",
  addressLocality: "Dubai",
  addressRegion: "Dubai",
  postalCode: "26048",
  addressCountry: "AE",
};

function buildOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "DNK Real Estate",
    logo: DNK_LOGO,
    image: DNK_OFFICE_IMAGE,
    url: "https://www.dnkre.com",
    sameAs: [
      "https://www.instagram.com/dnk_re/",
      "https://www.facebook.com/dnkrealestate1/",
      "https://www.linkedin.com/company/dnkrealestate/",
      "https://www.youtube.com/channel/UCKH7d3Sx2dkfb4pEXXaMpFA",
    ],
    telephone: "+971555769195",
    email: "info@dnkre.com",
    address: DNK_ADDRESS,
  };
}

function buildBreadcrumbSchema({ developer, projectname, canonicalUrl }) {
  // Per Google's BreadcrumbList spec, "item" must be a plain URL string (or
  // omitted for the final/current page) with "name" on the ListItem itself —
  // nesting an object with an arbitrary "@type" like "Place"/"Brand"/"House"
  // here is invalid and is what Search Console flags as "Invalid object type".
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.dnkre.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: developer.replace(/-/g, " "),
        item: `https://www.dnkre.com/developer/${developer.toLowerCase()}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: projectname,
        item: canonicalUrl,
      },
    ],
    numberOfItems: 3,
  };
}

function buildItemPageSchema({ title, about, keywordsStr, canonicalUrl, thumbnailUrl, startingprice, developer }) {
  return {
    "@context": "http://schema.org",
    "@type": "ItemPage",
    mainEntity: {
      "@type": "WebPage",
      name: title,
      // Plain-text summary: `about` is rich HTML and can be long.
      description: String(about || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 300),
      keywords: keywordsStr,
      url: canonicalUrl,
      image: thumbnailUrl,

      // No aggregateRating: there are no on-page reviews of this project, and
      // Google treats copied or self-serving ratings as spammy structured data.

      offers: [
        {
          "@type": "Offer",
          name: title,
          price: startingprice,
          priceCurrency: "AED",
          itemOffered: {
            "@type": "House",
            name: title,
            logo: thumbnailUrl,
            url: canonicalUrl,
            image: thumbnailUrl,
          },
          offeredBy: {
            "@type": "Organization",
            name: "DNK Real Estate",
            url: "https://www.dnkre.com",
            logo: DNK_LOGO,
            address: DNK_ADDRESS,
            telephone: "+971555769195",
            email: "info@dnkre.com",
            image: DNK_OFFICE_IMAGE,
            sponsor: {
              "@type": "Organization",
              url: canonicalUrl,
              name: developer.replace(/-/g, " "),
            },
          },
        },
      ],
    },
  };
}

// Component
export default async function ProjectDetail({ params }) {
  const { slug } = await params;

  let projectData = null;
  let teamData = null;
  let projects = [];

  try {
    const projectsData = await getCachedProjectList();
    const matched = projectsData.find(
      (proj) => generateSlug(proj.projectname) === slug
    );

    if (!matched) {
      return <div>Error: Project not found</div>;
    }

    const [project, team] = await Promise.all([
      getProjectById({ projectname: matched.projectname }),
      getTeamList(),
    ]);

    // `getProjectById` returns null on any failure (network error, 404,
    // etc.) — bail out the same way the !matched check above does, instead
    // of assuming `.data` is always present.
    if (!project || !project.data) {
      return <div>Error: Project not found</div>;
    }

    projectData = {
      ...project.data,
      projectname: String(project.data.projectname || '').trim(),
    };
    projects = projectsData;

    if (team && Array.isArray(team)) {
      const salesTeam = team
        .filter((member) => member.department === "Sales")
        .sort((a, b) => a._id.localeCompare(b._id)); // stable order

      // ✅ PICK 1 DAILY PER PROJECT
      teamData = pickDailyItemPerProject(salesTeam, projectData.projectname);
    }
  } catch (error) {
    console.error("Error fetching data:", error);
  }

  const filteredProjects = projects
    .filter((data) => data.status === "off-plan")
    .sort((a, b) => getCreatedTime(b) - getCreatedTime(a))
    .slice(0, 6);

  if (!projectData) {
    return <div>Error: Project not found</div>;
  }

  const {
    projectname,
    locationname,
    developer,
    about,
    projectkeyword,
    thumbnail,
    gallary1,
    startingprice,
  } = projectData;

  const currentYear = new Date().getFullYear();
  const canonicalUrl = `https://www.dnkre.com/projects/${slug}`;
  const title = `${projectname} at ${locationname} - ${developer.replace(/-/g, ' ')}`;
  const thumbnailUrl = thumbnail ? `${WWURL}${gallary1}` : null;
  const keywordsStr = [
    projectname,
    projectkeyword,
    developer.replace(/-/g, ' '),
    `${projectname} by ${developer.replace(/-/g, ' ')}`,
    `${projectname} at ${locationname}`,
    `${locationname} properties`,
    `Best property ${currentYear}`,
    `Luxury properties in Dubai`,
    `Dubai off-plan properties`,
    `Cheap property for sale in Dubai`,
    `Dubai property market ${currentYear}`,
    `${currentYear} Dubai real estate`,
    `${developer.replace(/-/g, ' ')} Best Project?`,
  ].join(', ');

  const organizationSchema = buildOrganizationSchema();
  const breadcrumbSchema = buildBreadcrumbSchema({ developer, projectname, canonicalUrl });
  const itemPageSchema = buildItemPageSchema({
    title,
    about,
    keywordsStr,
    canonicalUrl,
    thumbnailUrl,
    startingprice,
    developer,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemPageSchema) }}
      />
      <ProjectDetailClient
        projectData={projectData}
        teamData={teamData}
        filteredProjects={filteredProjects}
      />
    </>
  );
}
