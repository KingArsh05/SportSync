import { useRef, useState, useEffect } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

// Modular Landing Page Sections
import LandingHeader from "./LandingHeader";
import HeroSection from "./HeroSection";
import StatsSection from "./StatsSection";
import EventHighlights from "./EventHighlights";
import SportsCategories from "./SportsCategories";
import PlatformFeatures from "./PlatformFeatures";
import AchievementsSection from "./AchievementsSection";
import CallToAction from "./CallToAction";
import LandingFooter from "./LandingFooter";

// Clean GNDEC Mock Events structured for live API parity
const FALLBACK_EVENTS = [
  {
    id: "gndec-evt-1",
    title: "GNDEC Annual Athletic Meet 2026",
    sport: "Athletics & Track",
    sportIcon: "🏃",
    date: "March 28, 2026",
    time: "08:30 AM",
    venue: "GNDEC Main Sports Stadium",
    eventType: "State Invitational",
    status: "Upcoming",
    isFeatured: true,
    organizer: "GNDEC Physical Education Dept",
    description:
      "Guru Nanak Dev Engineering College's flagship track & field championship uniting collegiate athletes in sprints, 4x100m relays, long jump, javelin, and shot put.",
  },
  {
    id: "gndec-evt-2",
    title: "Inter-Department Football Tournament",
    sport: "Football",
    sportIcon: "⚽",
    date: "March 22, 2026",
    time: "04:00 PM",
    venue: "GNDEC Football Ground",
    eventType: "Knockout Cup",
    status: "Upcoming",
    isFeatured: false,
    organizer: "GNDEC Sports Council",
    description:
      "Computer Science & Engineering vs Mechanical Engineering squads face off in the semi-finals for the college championship cup.",
  },
  {
    id: "gndec-evt-3",
    title: "Collegiate Basketball League Match",
    sport: "Basketball",
    sportIcon: "🏀",
    date: "Today",
    time: "05:30 PM",
    venue: "Indoor Sports Complex - Court 1",
    eventType: "Intra-College League",
    status: "Ongoing",
    isFeatured: false,
    organizer: "GNDEC Basketball Club",
    description:
      "Civil Engineering vs Electrical Engineering in a high-intensity quarter-final fixture. Live attendance open at courtside.",
  },
  {
    id: "gndec-evt-4",
    title: "All-College Badminton Open Trophy",
    sport: "Badminton",
    sportIcon: "🏸",
    date: "April 05, 2026",
    time: "10:00 AM",
    venue: "GNDEC Gymnasium Hall",
    eventType: "Tournament",
    status: "Upcoming",
    isFeatured: false,
    organizer: "Racquet Sports Board",
    description:
      "Men's & Women's singles and doubles knockout open. Trophies, college merit certificates, and university team trial points.",
  },
  {
    id: "gndec-evt-5",
    title: "IKGPTU Inter-College Cricket Championship",
    sport: "Cricket",
    sportIcon: "🏏",
    date: "April 12, 2026",
    time: "09:00 AM",
    venue: "GNDEC Cricket Pavilion",
    eventType: "University Tournament",
    status: "Upcoming",
    isFeatured: false,
    organizer: "Varsity Cricket Board",
    description:
      "16 premier engineering college cricket teams battle in the 12th edition of the state university cricket cup.",
  },
  {
    id: "gndec-evt-6",
    title: "State Inter-Collegiate Volleyball Cup",
    sport: "Volleyball",
    sportIcon: "🏐",
    date: "March 10, 2026",
    time: "03:00 PM",
    venue: "East Sports Arena",
    eventType: "State Tournament",
    status: "Completed",
    isFeatured: false,
    organizer: "GNDEC Sports Board",
    description:
      "GNDEC varsity volleyball team secured the championship in straight sets (3-0), lifting the state engineering trophy.",
  },
];

const SPORTS_CATEGORIES = [
  {
    id: "football",
    name: "Football",
    icon: "⚽",
    tagline: "Varsity squads & departmental leagues at GNDEC grounds.",
    teamsCount: 8,
    upcomingCount: 2,
  },
  {
    id: "athletics",
    name: "Track & Athletics",
    icon: "🏃‍♂️",
    tagline: "Sprints, middle-distance, relays, jumps & throws.",
    teamsCount: 12,
    upcomingCount: 4,
  },
  {
    id: "basketball",
    name: "Basketball",
    icon: "🏀",
    tagline: "Indoor hardwood courts with regular collegiate leagues.",
    teamsCount: 6,
    upcomingCount: 1,
  },
  {
    id: "badminton",
    name: "Badminton",
    icon: "🏸",
    tagline: "Singles and doubles championships in GNDEC indoor halls.",
    teamsCount: 10,
    upcomingCount: 2,
  },
  {
    id: "cricket",
    name: "Cricket",
    icon: "🏏",
    tagline: "Inter-college championships, leather-ball tournaments.",
    teamsCount: 8,
    upcomingCount: 1,
  },
  {
    id: "volleyball",
    name: "Volleyball",
    icon: "🏐",
    tagline: "Intramural cups and state university athletic qualifiers.",
    teamsCount: 6,
    upcomingCount: 1,
  },
  {
    id: "table-tennis",
    name: "Table Tennis",
    icon: "🏓",
    tagline: "Precision indoor rallies and collegiate opens.",
    teamsCount: 8,
    upcomingCount: 0,
  },
  {
    id: "chess",
    name: "Chess & Mind Sports",
    icon: "♟️",
    tagline: "Classical, rapid and blitz inter-department championships.",
    teamsCount: 4,
    upcomingCount: 1,
  },
];

const PLATFORM_STATS = [
  { label: "Active Sports", value: 24, suffix: "+", icon: "🏅" },
  { label: "Annual Matches", value: 140, suffix: "+", icon: "⚔️" },
  { label: "Student Athletes", value: 3500, suffix: "+", icon: "🏃" },
  { label: "Championship Titles", value: 48, suffix: "+", icon: "🏆" },
];

export default function LandingPage() {
  const { darkMode } = useTheme();
  const location = useLocation();

  const [events, setEvents] = useState(FALLBACK_EVENTS);
  const [sports] = useState(SPORTS_CATEGORIES);
  const [stats] = useState(PLATFORM_STATS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Section Refs for smooth in-page navigation driven by React Router pathnames
  const eventsRef = useRef(null);
  const sportsRef = useRef(null);
  const featuresRef = useRef(null);
  const achievementsRef = useRef(null);

  // Handle React Router URL path scrolling (/events, /sports, /features, /achievements)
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

  // Graceful API integration with mock fallback
  useEffect(() => {
    let isMounted = true;
    const fetchLiveEvents = async () => {
      try {
        setLoading(true);
        setError(null);
        const apiUrl = import.meta.env.VITE_API_URL || "/api/v1";
        const response = await axios.get(`${apiUrl}/events/public`, {
          timeout: 2000,
        });

        if (
          isMounted &&
          response.data &&
          response.data.success &&
          response.data.data?.length > 0
        ) {
          setEvents(response.data.data);
        }
      } catch {
        // Fallback gracefully without crash or UI disruption
        if (isMounted) {
          setError("live_data_unavailable");
          setEvents(FALLBACK_EVENTS);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    // fetchLiveEvents();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleScrollToEvents = () => {
    if (eventsRef.current) {
      eventsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        darkMode ? "bg-[#040813] text-white" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Semantic Sticky Header with GNDEC Branding & React Router Navigation */}
      <LandingHeader />

      {/* Semantic Main Content Container */}
      <main>
        {/* 1. Hero Section with single H1, LCP-optimized visual, and GNDEC context */}
        <HeroSection onExploreClick={handleScrollToEvents} />

        {/* 2. College Athletic Metrics Bar (24+ Sports, 140+ Matches, 3,500+ Athletes, 48+ Trophies) */}
        <StatsSection stats={stats} />

        {/* 3. Event Highlights ("What's Happening in GNDEC Sports") */}
        <div ref={eventsRef}>
          <EventHighlights events={events} loading={loading} error={error} />
        </div>

        {/* 4. GNDEC Sports Disciplines */}
        <div ref={sportsRef}>
          <SportsCategories sports={sports} />
        </div>

        {/* 5. Platform Architecture ("Everything. One Arena.") */}
        <div ref={featuresRef}>
          <PlatformFeatures />
        </div>

        {/* 6. Recent Honors & Records (Editorial Showcase) */}
        <div ref={achievementsRef}>
          <AchievementsSection />
        </div>

        {/* 7. Conversion Call to Action */}
        <CallToAction />
      </main>

      {/* Semantic Institutional Footer */}
      <LandingFooter />
    </div>
  );
}
