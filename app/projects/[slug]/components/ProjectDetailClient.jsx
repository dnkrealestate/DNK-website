"use client";

import React from "react";
import ProjectList from "@/app/components/projectList/ProjectList";
import TalkSection from "@/app/components/talkSection/TalkSection";
import { HeaderProject } from "@/app/components/header/HeaderProject";
import ProjectBanner from "./ProjectBanner";
import DetailProject from "./DetailProject";
import ProjectFaqSection from "./ProjectFaqSection";
import NewYearTheme from "@/app/components/newYear/NewYearTheme";
import NewYearHeroOverlay from "@/app/components/newYear/NewYearHeroOverlay";

export default function ProjectDetailClient({
  projectData,
  teamData,
  filteredProjects,
}) {
  return (
    <div className="ny-home-root relative">
      <HeaderProject projectId={projectData} />
      <NewYearTheme />
      <div className="ny-hero-stage relative overflow-hidden">
        <ProjectBanner projectId={projectData} />
        <NewYearHeroOverlay />
      </div>
      <DetailProject projectId={projectData} teamData={teamData} />
      <ProjectFaqSection projectId={projectData} />
      <ProjectList projects={filteredProjects} />
      <TalkSection />
    </div>
  );
}
