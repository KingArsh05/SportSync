import { useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import LandingHeader from "./LandingHeader";
import HeroSection from "./HeroSection";
import StatsSection from "./StatsSection";
import EventHighlights from "./EventHighlights";
import SportsCategories from "./SportsCategories";
import PlatformFeatures from "./PlatformFeatures";
import AchievementsSection from "./AchievementsSection";
import CallToAction from "./CallToAction";
import LandingFooter from "./LandingFooter";

export default function LandingPage() {
  const location = useLocation();

  const eventsRef = useRef(null);
  const sportsRef = useRef(null);
  const featuresRef = useRef(null);
  const achievementsRef = useRef(null);

  useEffect(() => {
    const pathToRef = {
      "/events": eventsRef,
      "/sports": sportsRef,
      "/features": featuresRef,
      "/achievements": achievementsRef,
    };

    const targetRef = pathToRef[location.pathname];
    if (targetRef && targetRef.current) {
      targetRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#201C16] dark:bg-[#0E0D0B] dark:text-[#F5F1E8]">
      <LandingHeader />
      <main>
        <HeroSection />
        <StatsSection />
        <div ref={eventsRef}>
          <EventHighlights />
        </div>
        <div ref={sportsRef}>
          <SportsCategories />
        </div>
        <div ref={featuresRef}>
          <PlatformFeatures />
        </div>
        <div ref={achievementsRef}>
          <AchievementsSection />
        </div>
        <CallToAction />
      </main>
      <LandingFooter />
    </div>
  );
}
