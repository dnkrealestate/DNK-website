"use client";

import { useState } from "react";
import { useSplash } from "../context/SplashContext";
import { usePathname, useParams } from "next/navigation";
import SplashScreen from "./splashScreen/SplashScreen";
import HeaderMain from "./header/headerMain";
import FooterSection from "./footer/FooterSection";
import HeaderProject from "./header/HeaderProject";
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import NewYearTheme from "./newYear/NewYearTheme";

export default function ClientWrapper({ children, spclLogo,  developerSlugs = [] }) {
    const pathname = usePathname();
    const { showSplash } = useSplash();
    const [isSplashComplete, setIsSplashComplete] = useState(!showSplash);


  // ✅ Get first URL segment
  const currentSlug = pathname.split("/")[1];

  // ✅ Check if it matches developer slug
  const isDeveloperPage =
    currentSlug && developerSlugs.includes(currentSlug);


    const isProjectPage = pathname.startsWith("/projects");
    const isAdminPage = pathname.startsWith("/admin");
    const isLoginPage = pathname.startsWith("/login");
    const isDashboardPage = pathname.startsWith("/dashboard");
    const isRoadshowPage = pathname.startsWith("/roadshow");
    const isAddressVillas = pathname.startsWith("/address-villas-the-oasis");
    const isGrandPolo = pathname.startsWith("/grand-polo-club-resort");
    const isDubaiApartments = pathname.startsWith("/dubai-apartments");
    const isNadAlSheba = pathname.startsWith("/nad-al-sheba-gardens");
    const isRoadshowLive = pathname.startsWith("/live"); 
    const isAttendance = pathname.startsWith("/attendance");
    const isForgotPassword = pathname.startsWith("/forgot-password");
    const isIslands = pathname.startsWith("/damac-islands");
    const isCampaign = useParams()?.slug === currentSlug && !isDeveloperPage && pathname.split("/").filter(Boolean).length === 1;
    const isPromotion = isCampaign ||  pathname.startsWith("/promotion") || pathname.startsWith("/landing/");
    const isHudayriyat = pathname.startsWith("/hudayriyat-island");
    const isPalmJebelAli = pathname.startsWith("/palmjebelali");
    const isDamacLagoons = pathname.startsWith("/damac-lagoons-apartments");
    const isManchesterCityYas = pathname.startsWith("/manchester-city-yas-residences");
    const isYasRivaReserve = pathname.startsWith("/yas-riva-reserve");
    const isAldarDubaiLaunch = pathname.startsWith("/aldar-dubai-new-launch");
    // Prefix match deliberately also covers /palm-springs-nakheel-premium.
    const isPalmSpringsNakheel = pathname.startsWith("/palm-springs-nakheel");
    const isMasaar = pathname.startsWith("/masaar");
    const isTheTropics = pathname.startsWith("/the-tropics");

    // Apply the floating New Year 2027 snowfall & sparkle theme to all
    // standalone campaign landing pages, /promotion/* microsites, /landing/*
    // & live Studio pages (isPromotion/isCampaign), and developer landings.
    const isLandingPageWithNewYear =
      !isAdminPage &&
      !isDashboardPage &&
      !isLoginPage &&
      !isRoadshowPage &&
      !isRoadshowLive &&
      !isAttendance &&
      !isForgotPassword &&
      !pathname.startsWith("/meeting") &&
      (isAddressVillas ||
        isGrandPolo ||
        isDubaiApartments ||
        isNadAlSheba ||
        isIslands ||
        isPromotion ||
        isHudayriyat ||
        isPalmJebelAli ||
        isDamacLagoons ||
        isManchesterCityYas ||
        isYasRivaReserve ||
        isAldarDubaiLaunch ||
        isPalmSpringsNakheel ||
        isMasaar ||
        isTheTropics ||
        isDeveloperPage);

    const isRtlLanding =
      pathname.startsWith("/aldar-dubai-new-launch-ar") ||
      pathname.startsWith("/palm-springs-nakheel-premium-ar");

    return (
        <>
            {!isProjectPage && !isAdminPage && !isDashboardPage && !isLoginPage && !isRoadshowPage && !isAddressVillas && !isGrandPolo && !isDubaiApartments && !isNadAlSheba && !isForgotPassword && !isIslands && !isPromotion && !isHudayriyat && !isPalmJebelAli && !isDamacLagoons && !isManchesterCityYas && !isYasRivaReserve && !isAldarDubaiLaunch && !isPalmSpringsNakheel && !isMasaar && !isTheTropics && !isDeveloperPage && !isRoadshowLive && !isAttendance && <HeaderMain logoData={spclLogo} />}
            {children}
            {isLandingPageWithNewYear && <NewYearTheme variant="floating" align={isRtlLanding ? "right" : "left"} />}
            <SpeedInsights />
            <Analytics />
            {!isAdminPage && !isDashboardPage && !isLoginPage && !isRoadshowPage && !isAddressVillas && !isGrandPolo && !isDubaiApartments && !isNadAlSheba && !isForgotPassword && !isIslands && !isPromotion && !isHudayriyat && !isPalmJebelAli && !isDamacLagoons && !isManchesterCityYas && !isYasRivaReserve && !isAldarDubaiLaunch && !isPalmSpringsNakheel && !isMasaar && !isTheTropics && !isDeveloperPage && !isRoadshowLive && !isAttendance && <FooterSection />}
            {pathname !== "/dashboard/landing-pages" && !isSplashComplete && !isAddressVillas && !isGrandPolo && !isNadAlSheba && !isForgotPassword && !isIslands && !isPromotion && !isHudayriyat && !isPalmJebelAli && !isDamacLagoons && !isManchesterCityYas && !isYasRivaReserve && !isAldarDubaiLaunch && !isPalmSpringsNakheel && !isMasaar && !isTheTropics && <SplashScreen logoData={spclLogo} onFadeComplete={() => setIsSplashComplete(true)} />}
        </>
    );
}
