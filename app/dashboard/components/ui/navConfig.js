import {
  MdSpaceDashboard,
  MdGroups,
  MdLocalOffer,
  MdApartment,
  MdArticle,
  MdPersonAdd,
  MdCampaign,
  MdRateReview,
  MdBusinessCenter,
  MdSettings,
  MdCelebration,
  MdPhotoLibrary,
  MdPeopleAlt,
  MdMail,
  MdFolder,
  MdWeb,
} from "react-icons/md";

export const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      {
        href: "/dashboard",
        label: "Dashboard",
        description: "Traffic analytics & server health",
        icon: MdSpaceDashboard,
        keywords: "home overview analytics stats traffic server status",
      },
      {
        href: "/dashboard/leads",
        label: "Leads",
        description: "Forms, WhatsApp, calls & AI chats",
        icon: MdPeopleAlt,
        keywords: "leads crm contacts whatsapp calls chatbot inquiry",
      },
    ],
  },
  {
    label: "Content",
    items: [
      {
        href: "/dashboard/addProject",
        label: "Projects",
        description: "Browse, create & edit listings",
        icon: MdApartment,
        keywords: "projects properties off-plan buy rent listings",
      },
      {
        href: "/dashboard/addPromotion",
        label: "Promotions",
        description: "Project microsites & payment plans",
        icon: MdLocalOffer,
        keywords: "promotion microsite floorplan offer",
      },
      {
        href: "/dashboard/landing-pages",
        label: "Landing Pages",
        description: "Visual campaign page builder",
        icon: MdWeb,
        keywords: "landing page studio builder campaigns",
      },
      {
        href: "/dashboard/addNews",
        label: "News & Blog",
        description: "Articles, insights & drafts",
        icon: MdArticle,
        keywords: "news blog articles press insights",
      },
      {
        href: "/dashboard/ad",
        label: "Pop-up Ad",
        description: "Manage site ad banner image",
        icon: MdCampaign,
        keywords: "ad advertisement poster popup banner",
      },
    ],
  },
  {
    label: "Marketing",
    items: [
      {
        href: "/dashboard/email-broadcast",
        label: "Email Broadcast",
        description: "Templates, scheduling & tracking",
        icon: MdMail,
        keywords: "email campaign broadcast newsletter blast",
      },
      {
        href: "/dashboard/contact-folders",
        label: "Contact Folders",
        description: "Organize & import client lists",
        icon: MdFolder,
        keywords: "contacts folders excel csv import list",
      },
    ],
  },
  {
    label: "People",
    items: [
      {
        href: "/dashboard/team",
        label: "All Team",
        description: "View full team directory",
        icon: MdGroups,
        keywords: "team directory staff agents list",
      },
      {
        href: "/dashboard/addTeam",
        label: "Manage Team",
        description: "Add, edit & reorder members",
        icon: MdPersonAdd,
        keywords: "add team member edit agent profile",
      },
      {
        href: "/dashboard/partner",
        label: "Developers",
        description: "Partner logos & descriptions",
        icon: MdBusinessCenter,
        keywords: "partner developer logo emaar damac",
      },
      {
        href: "/dashboard/review",
        label: "Reviews",
        description: "Client testimonials & feedback",
        icon: MdRateReview,
        keywords: "reviews testimonials ratings clients",
      },
    ],
  },
  {
    label: "Site Settings",
    items: [
      {
        href: "/dashboard/home-banner",
        label: "General Settings",
        description: "Hero banner, ticker & about image",
        icon: MdSettings,
        keywords: "home banner ticker announcement settings hero",
      },
      {
        href: "/dashboard/special-day",
        label: "Special Day Wish",
        description: "Holiday & event popup graphic",
        icon: MdCelebration,
        keywords: "special day holiday wish event notification",
      },
      {
        href: "/dashboard/special-day-logo",
        label: "Special Day Logo",
        description: "Override site header logo",
        icon: MdPhotoLibrary,
        keywords: "logo header brand override special",
      },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({ ...item, section: section.label }))
);

export function findActiveNav(pathname) {
  if (!pathname) return null;
  if (pathname === "/dashboard") return ALL_NAV_ITEMS[0];
  return (
    ALL_NAV_ITEMS.find((i) => i.href === pathname) ||
    ALL_NAV_ITEMS.find(
      (i) => i.href !== "/dashboard" && pathname.startsWith(i.href + "/")
    ) ||
    null
  );
}
