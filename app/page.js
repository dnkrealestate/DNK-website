
import BannerHome from "./components/BannerHome";
import AboutSection from "./components/about/AboutSection";
import { URL } from "@/url/axios";
import ProjectList from "./components/projectList/ProjectList";
import { getAd, getEvent, getHomeBanner } from "@/services/projectServices";
import { getNews } from "@/services/newsServices";
import NewsList from "./components/news/NewsList";
import ServiceSection from "./components/serviceSection/ServiceSection";
import { getTeamList } from "@/services/teamServices";
import TeamSection from "./components/team/TeamSection";
import OurProcess from "./components/ourProcess/OurProcess";
import { getPartner } from "@/services/partnerServices";
import { getReview } from "@/services/reviewServices";
import ReviewSection from "./components/reviewSection/ReviewSection";
import { getCreatedTime } from "@/utils/projectSort";
import { getProjectUnitTypes } from "@/utils/projectFilters";
import PartnerSection from "./components/partner/PartnerSection";
import TalkSection from "./components/talkSection/TalkSection";
import LazyRender from "./components/LazyRender";
import NewYearTheme from "./components/newYear/NewYearTheme";
import NewYearHeroOverlay from "./components/newYear/NewYearHeroOverlay";
import HomeMegaSearch from "./components/homeSearch/HomeMegaSearch";


/* ✅ ISR: regenerate once per month */
export const revalidate = 2592000;

/* ===============================
   Monthly Seeded Random Helpers
================================ */
function seededRandom(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}


function getMonthlySeed() {
  const now = new Date();
  return now.getFullYear() * 100 + (now.getMonth() + 1);
}


async function fetchProjects() {
  const res = await fetch(`${URL}task/get-task-public`);
  const data = await res.json();
  return data.success ? data.data : [];
}



export default async function Home() {
  let projects = [];
  let bannerData = null;
  let eventData = null;
  let adData = null;
  let mainNews = [];
  let SliderNews = [];
  let teamData = [];
  let reviewData = [];
  let partnerData = [];
  let allPartners = [];



  try {
    // Fetch all data concurrently
    const [projectsData, banners, event, ad, news, team, review, partner] = await Promise.all([
      fetchProjects(),
      getHomeBanner(),
      getEvent(),
      getAd(),
      getNews(),
      getTeamList(),
      getReview(),
      getPartner(),
    ]);

    const monthSeed = getMonthlySeed();

    projects = projectsData;
    bannerData = banners.length > 0 ? banners[0] : null;
    eventData = event.length > 0 ? event[0] : null;
    adData = ad.length > 0 ? ad[0] : null;
    reviewData = review;
    partnerData = partner;
    
    
    /* ✅ Monthly random TEAM */
    if (Array.isArray(team)) {
      teamData = team
        .map((item, index) => ({
          ...item,
          sortKey: seededRandom(monthSeed + index),
        }))
        .sort((a, b) => a.sortKey - b.sortKey)
        .slice(0, 6);
    }

    /* ✅ Latest NEWS */
    if (news && Array.isArray(news)) {
      const sortedNews = news
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
      mainNews = sortedNews.length > 0 ? sortedNews[0] : null;
      SliderNews = sortedNews.length > 0 ? sortedNews.slice(1) : null;
    }

    /* ✅ Monthly random PARTNER */
    if (Array.isArray(partner)) {
      allPartners = partner
        .map((p) => ({ partnername: p.partnername }))
        .filter((p) => Boolean(p.partnername))
        .sort((a, b) => a.partnername.localeCompare(b.partnername));
      partnerData = partner
        .map((item, index) => ({
          ...item,
          sortKey: seededRandom(monthSeed + index + 1000),
        }))
        .sort((a, b) => a.sortKey - b.sortKey)
        .slice(0, 12);
    }

  } catch (error) {
    console.error("Error fetching data:", error);
  }

  const sortedAllProjects = [...projects].sort(
    (a, b) => getCreatedTime(b) - getCreatedTime(a)
  );

  const matchUnitCategory = (project, patterns) => {
    const keys = [...getProjectUnitTypes(project).keys()];
    return keys.some((k) => patterns.includes(k));
  };

  const getFirstMatchingTypeKey = (list, fallback) => {
    for (const p of list) {
      for (const k of getProjectUnitTypes(p).keys()) {
        if (k.includes(fallback)) return k;
      }
    }
    return fallback;
  };

  const sortReview = reviewData
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))

  // Trim project records to only the lightweight fields needed by the
  // homepage mega searchbox & category sliders so we don't bloat the RSC/HTML payload.
  const searchableProjects = sortedAllProjects.map((p) => ({
    _id: p._id,
    projectname: p.projectname || "",
    developer: p.developer || "",
    locationname: p.locationname || "",
    startingprice: p.startingprice || "",
    bedroom: p.bedroom || "",
    handover: p.handover || "",
    status: p.status || "",
    runingstatus: p.runingstatus || "",
    constructionStatus: p.constructionStatus || "",
    thumbnail: p.thumbnail || "",
    altthumbnail: p.altthumbnail || "",
    type: p.type || "",
    type2: p.type2 || "",
    type3: p.type3 || "",
    type4: p.type4 || "",
    type5: p.type5 || "",
    type6: p.type6 || "",
    createdAt: p.createdAt || null,
  }));

  const filteredProjects = searchableProjects
    .filter((data) => data.status === "off-plan")
    .slice(0, 6);

  const villaProjects = searchableProjects
    .filter((p) => matchUnitCategory(p, ["villa", "villas", "skyvilla", "mansion", "mansions"]))
    .slice(0, 8);

  const townhouseProjects = searchableProjects
    .filter((p) => matchUnitCategory(p, ["townhouse", "townhouses"]))
    .slice(0, 8);

  const apartmentProjects = searchableProjects
    .filter((p) => matchUnitCategory(p, ["apartment", "apartments"]))
    .slice(0, 8);

  const villaTypeParam = getFirstMatchingTypeKey(villaProjects, "villa");
  const townhouseTypeParam = getFirstMatchingTypeKey(townhouseProjects, "townhouse");
  const apartmentTypeParam = getFirstMatchingTypeKey(apartmentProjects, "apartment");
  
  return (
    <div className="ny-home-root relative">
      <NewYearTheme />
      <div className="ny-hero-stage relative overflow-hidden">
        <BannerHome banner={bannerData} event={eventData} ad={adData} />
        <NewYearHeroOverlay />
      </div>
      <HomeMegaSearch projects={searchableProjects} partners={allPartners} />
      <ProjectList
        projects={filteredProjects}
        title="Discover Featured Off-Plan Projects"
        subtitle="In Dubai"
        viewMoreHref="/off-plan-project"
        listName="Featured Off Plan Slider"
        maxItems={6}
        autoplayDelay={5000}
        priorityImages={true}
      />
      {villaProjects.length > 0 && (
        <LazyRender>
          <ProjectList
            projects={villaProjects}
            title="Luxury Villas for Sale"
            subtitle="Private Sanctuary Living"
            viewMoreHref={`/off-plan-project?unitTypes=${encodeURIComponent(villaTypeParam)}`}
            viewMoreLabel="View All Villas"
            listName="Villas Slider"
            maxItems={8}
            autoplayDelay={5800}
            priorityImages={false}
            subtleBg={true}
            bordered={true}
          />
        </LazyRender>
      )}
      {townhouseProjects.length > 0 && (
        <LazyRender>
          <ProjectList
            projects={townhouseProjects}
            title="Modern Townhouses for Sale"
            subtitle="Family Communities"
            viewMoreHref={`/off-plan-project?unitTypes=${encodeURIComponent(townhouseTypeParam)}`}
            viewMoreLabel="View All Townhouses"
            listName="Townhouses Slider"
            maxItems={8}
            autoplayDelay={6500}
            priorityImages={false}
            bordered={true}
          />
        </LazyRender>
      )}
      {apartmentProjects.length > 0 && (
        <LazyRender>
          <ProjectList
            projects={apartmentProjects}
            title="Exclusive Apartments for Sale"
            subtitle="Skyline & Waterfront"
            viewMoreHref={`/off-plan-project?unitTypes=${encodeURIComponent(apartmentTypeParam)}`}
            viewMoreLabel="View All Apartments"
            listName="Apartments Slider"
            maxItems={8}
            autoplayDelay={7200}
            priorityImages={false}
            subtleBg={true}
            bordered={true}
          />
        </LazyRender>
      )}
      <AboutSection banner={bannerData}/>
      <NewsList mainNews={mainNews} SliderNews={SliderNews} />
      <ServiceSection />
      <LazyRender>
        <TeamSection teamData={teamData} />
      </LazyRender>
      <OurProcess />
      <LazyRender>
        <ReviewSection reviewData={sortReview} />
      </LazyRender>
      <LazyRender>
        <PartnerSection partnerData={partnerData} />
      </LazyRender>
      <TalkSection />
    </div>
  );
}

