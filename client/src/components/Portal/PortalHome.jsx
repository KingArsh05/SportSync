import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { generateQr } from "../../common/generateOR";
import { LoadingExperience } from "../../common/loading";
import ProfileIncompletePrompt from "../../common/ProfileIncompletePrompt";
import CaptainTeamQRPopup from "./Features/EventManagement/CaptainTeamQRPopup";
import {
  Trophy,
  Calendar,
  MapPin,
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
  QrCode,
  Users,
  ShieldCheck,
  Activity,
  Layers,
  PlusCircle,
  Eye,
  ScanLine,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

export default function PortalHome() {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const userRole = user?.role?.toLowerCase();
  const isTeacher = userRole === "teacher";
  const isManager = userRole === "manager";
  const isStudent = userRole === "student";

  const isProfileComplete = Boolean(
    user?.is_profile_complete ??
    user?.is_profile_completed ??
    user?.is_athlete_profile_details_exists
  );
  const isProvisional = Boolean(
    user?.profile_details?.is_provisional ?? user?.is_provisional
  );
  const provisionalExpiresAt =
    user?.profile_details?.provisional_expires_at ??
    user?.provisional_expires_at;
  const isProvisionalExpired = Boolean(
    isProvisional &&
    (!provisionalExpiresAt ||
      Date.now() >= new Date(provisionalExpiresAt).getTime())
  );

  const [isLoading, setIsLoading] = useState(true);
  const [registeredEvents, setRegisteredEvents] = useState([]);
  const [athleteProfile, setAthleteProfile] = useState(null);
  const [managementEvents, setManagementEvents] = useState([]);

  // Attendance QR pass for student / manager
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [isQrGenerating, setIsQrGenerating] = useState(false);

  // Captain Team QR Modal State
  const [selectedCaptainEvent, setSelectedCaptainEvent] = useState(null);
  const [isCaptainQrOpen, setIsCaptainQrOpen] = useState(false);

  // Fetch Dashboard Data
  const fetchDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);

      // 1. If teacher or manager, fetch events list for management stats
      if (isTeacher || isManager) {
        try {
          const { data: res } = await axios.get(`${API_URL}/user/events`, {
            withCredentials: true,
          });
          if (res?.data) {
            setManagementEvents(res.data);
          }
        } catch (err) {
          console.warn("Could not fetch management events:", err);
        }
      }

      // 2. If student or manager, fetch athlete profile and registered events
      if (isStudent || isManager) {
        const [profileRes, eventsRes] = await Promise.allSettled([
          axios.get(`${API_URL}/user/athlete-profile`, {
            withCredentials: true,
          }),
          axios.get(`${API_URL}/user/registered-events`, {
            withCredentials: true,
          }),
        ]);

        if (profileRes.status === "fulfilled" && profileRes.value.data?.data) {
          setAthleteProfile(profileRes.value.data.data);
        }
        if (eventsRes.status === "fulfilled" && eventsRes.value.data?.data) {
          setRegisteredEvents(eventsRes.value.data.data);
        }
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [isTeacher, isManager, isStudent]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Generate Attendance QR code containing pure username
  useEffect(() => {
    // Both Students and Managers can participate in events and have an attendance pass
    if (isTeacher || !user?.username) return;

    let isSubscribed = true;
    setIsQrGenerating(true);

    generateQr(user.username, {
      darkMode,
      width: 220,
      margin: 2,
    })
      .then((url) => {
        if (isSubscribed) {
          setQrCodeDataUrl(url);
          setIsQrGenerating(false);
        }
      })
      .catch((err) => {
        console.error("Failed to generate student attendance QR:", err);
        if (isSubscribed) setIsQrGenerating(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [user?.username, darkMode, isTeacher]);

  // Handlers for Captain QR modal
  const handleOpenCaptainQR = (eventItem) => {
    setSelectedCaptainEvent(eventItem);
    setIsCaptainQrOpen(true);
  };

  const handleCloseCaptainQR = () => {
    setSelectedCaptainEvent(null);
    setIsCaptainQrOpen(false);
  };

  // Calculations for KPI Cards
  const stats = useMemo(() => {
    if (isTeacher) {
      const totalEvents = managementEvents.length;
      const activeEvents = managementEvents.filter(
        (e) => e.status === "active"
      ).length;
      const soloEvents = managementEvents.filter(
        (e) => e.event_type?.type === "individual"
      ).length;
      const teamEvents = managementEvents.filter(
        (e) => e.event_type?.type === "team"
      ).length;

      return {
        totalEvents,
        activeEvents,
        soloEvents,
        teamEvents,
      };
    }

    const totalRegistered = registeredEvents.length;
    const attendedCount = registeredEvents.filter(
      (e) => e.status === "present"
    ).length;
    const podiumCount = registeredEvents.filter(
      (e) => e.position && e.position > 0
    ).length;

    return {
      totalRegistered,
      upcomingCount: totalRegistered, // active registrations
      attendedCount,
      podiumCount,
    };
  }, [isTeacher, managementEvents, registeredEvents]);

  if (isLoading) {
    return (
      <LoadingExperience
        phase="loading"
        title="Loading Dashboard"
        description="Fetching your sports participation profile and upcoming schedules..."
        identity="Dashboard"
        identityType="module"
      />
    );
  }

  // Student Profile Incomplete Prompt
  if (isStudent && (!isProfileComplete || isProvisionalExpired)) {
    return (
      <div className="w-full min-h-[calc(100vh-160px)] flex flex-col justify-center">
        <ProfileIncompletePrompt
          title={
            isProvisionalExpired
              ? "Provisional Account Expired"
              : "Complete Athlete Profile to View Dashboard"
          }
          description={
            isProvisionalExpired
              ? "Your provisional student access has expired. Please verify your official college email and complete your profile to access your attendance pass and competition history."
              : "Institutional guidelines require students to complete their sports profile before accessing their official digital attendance pass and registered meets."
          }
          badgeText={
            isProvisionalExpired ? "Access Expired" : "Profile Incomplete"
          }
          isExpired={isProvisionalExpired}
          ctaText={
            isProvisionalExpired
              ? "Update Email & Complete Profile"
              : "Complete Athlete Profile"
          }
        />
      </div>
    );
  }

  const displayName = athleteProfile?.full_name || user?.name || user?.username || "Athlete";
  const roleLabel =
    user?.role === "manager"
      ? "Student Manager Dashboard"
      : user?.role === "teacher"
        ? "Faculty Control Center"
        : "Athlete Portal Dashboard";

  return (
    <div className="w-full min-h-[calc(100vh-140px)] flex flex-col gap-6 pb-12">
      {/* ── 1. Hero Welcome Banner ── */}
      <div className="relative overflow-hidden rounded-3xl border border-[#D8CCBD]/80 bg-[#FAF7F2] p-6 sm:p-8 dark:border-[#C18A49]/20 dark:bg-[#1E1B18] shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border border-[#D8CCBD] bg-[#ECE4D8]/60 text-[#825329] dark:border-[#C18A49]/30 dark:bg-[#C18A49]/10 dark:text-[#E9C99B]">
              <span className="size-1.5 rounded-full bg-[#825329] dark:bg-[#E9C99B]" />
              {roleLabel}
            </span>
            <h1 className="mt-3 font-['Outfit'] font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight text-[#171717] dark:text-[#F9F6F0]">
              Welcome back, {displayName}!
            </h1>
            <p className="mt-2 text-xs sm:text-sm font-medium text-[#8E8271] max-w-2xl leading-relaxed">
              {isTeacher
                ? "Manage institutional sports competitions, student participation passes, and ground attendance."
                : isManager
                  ? "Track your athlete registrations, personal attendance pass, and coordinate events."
                  : "Track your registered sports meets, attendance, and instant digital pass for GNDEC sports trials."}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate(isTeacher ? "/portal/events" : "/portal/events")}
              className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-bold bg-[#C18A49] text-[#171717] shadow-sm hover:bg-[#d69c57] transition-all cursor-pointer"
            >
              <span>{isTeacher ? "Manage Events" : "Events Directory"}</span>
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── 2. KPI / Metrics Row ── */}
      {isTeacher ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#D8CCBD]/80 bg-white p-5 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8E8271]">Total Events</span>
              <div className="p-2 rounded-xl bg-[#ECE4D8]/50 dark:bg-white/5 text-[#825329] dark:text-[#E9C99B]">
                <Layers className="size-4" />
              </div>
            </div>
            <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#171717] dark:text-[#F9F6F0]">
              {stats.totalEvents}
            </div>
            <span className="text-[11px] font-medium text-[#8E8271] block mt-0.5">
              Created sports meets
            </span>
          </div>

          <div className="rounded-2xl border border-[#D8CCBD]/80 bg-white p-5 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8E8271]">Active Meets</span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                <Activity className="size-4" />
              </div>
            </div>
            <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#171717] dark:text-[#F9F6F0]">
              {stats.activeEvents}
            </div>
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block mt-0.5">
              Open for registrations
            </span>
          </div>

          <div className="rounded-2xl border border-[#D8CCBD]/80 bg-white p-5 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8E8271]">Solo Trials</span>
              <div className="p-2 rounded-xl bg-[#ECE4D8]/50 dark:bg-white/5 text-[#825329] dark:text-[#E9C99B]">
                <Trophy className="size-4" />
              </div>
            </div>
            <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#171717] dark:text-[#F9F6F0]">
              {stats.soloEvents}
            </div>
            <span className="text-[11px] font-medium text-[#8E8271] block mt-0.5">
              Individual competitions
            </span>
          </div>

          <div className="rounded-2xl border border-[#D8CCBD]/80 bg-white p-5 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8E8271]">Tournaments</span>
              <div className="p-2 rounded-xl bg-[#ECE4D8]/50 dark:bg-white/5 text-[#825329] dark:text-[#E9C99B]">
                <Users className="size-4" />
              </div>
            </div>
            <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#171717] dark:text-[#F9F6F0]">
              {stats.teamEvents}
            </div>
            <span className="text-[11px] font-medium text-[#8E8271] block mt-0.5">
              Team matches
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[#D8CCBD]/80 bg-white p-5 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8E8271]">Total Registered</span>
              <div className="p-2 rounded-xl bg-[#ECE4D8]/50 dark:bg-white/5 text-[#825329] dark:text-[#E9C99B]">
                <Trophy className="size-4" />
              </div>
            </div>
            <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#171717] dark:text-[#F9F6F0]">
              {stats.totalRegistered}
            </div>
            <span className="text-[11px] font-medium text-[#8E8271] block mt-0.5">
              Total entries joined
            </span>
          </div>

          <div className="rounded-2xl border border-[#D8CCBD]/80 bg-white p-5 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8E8271]">Upcoming Events</span>
              <div className="p-2 rounded-xl bg-[#ECE4D8]/50 dark:bg-white/5 text-[#825329] dark:text-[#E9C99B]">
                <Calendar className="size-4" />
              </div>
            </div>
            <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#171717] dark:text-[#F9F6F0]">
              {stats.upcomingCount}
            </div>
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 block mt-0.5">
              Scheduled trials
            </span>
          </div>

          <div className="rounded-2xl border border-[#D8CCBD]/80 bg-white p-5 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8E8271]">Attended Meets</span>
              <div className="p-2 rounded-xl bg-[#ECE4D8]/50 dark:bg-white/5 text-[#825329] dark:text-[#E9C99B]">
                <CheckCircle2 className="size-4" />
              </div>
            </div>
            <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#171717] dark:text-[#F9F6F0]">
              {stats.attendedCount}
            </div>
            <span className="text-[11px] font-medium text-[#8E8271] block mt-0.5">
              Attendance marked
            </span>
          </div>

          <div className="rounded-2xl border border-[#D8CCBD]/80 bg-white p-5 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#8E8271]">Podiums & Positions</span>
              <div className="p-2 rounded-xl bg-[#ECE4D8]/50 dark:bg-white/5 text-[#825329] dark:text-[#E9C99B]">
                <Award className="size-4" />
              </div>
            </div>
            <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#171717] dark:text-[#F9F6F0]">
              {stats.podiumCount}
            </div>
            <span className="text-[11px] font-medium text-[#8E8271] block mt-0.5">
              Top 3 awards
            </span>
          </div>
        </div>
      )}

      {/* ── 3. Quick Management Actions for Teacher & Manager ── */}
      {(isTeacher || isManager) && (
        <div className="rounded-3xl border border-[#D8CCBD]/80 bg-white p-6 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs flex flex-col gap-4">
          <h2 className="font-['Outfit'] font-bold text-base text-[#171717] dark:text-[#F9F6F0]">
            Quick Management Actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => navigate("/portal/events")}
              className="flex items-center gap-3.5 p-4 rounded-2xl border border-[#D8CCBD]/60 bg-[#FAF7F2] dark:border-white/5 dark:bg-[#1A1815] hover:border-[#C18A49]/50 transition-all text-left cursor-pointer group"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#C18A49]/15 text-[#C18A49] dark:bg-[#C18A49]/25 dark:text-[#E9C99B] group-hover:scale-105 transition-transform">
                <PlusCircle className="size-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-[#171717] dark:text-[#F9F6F0] block">
                  Create New Event
                </span>
                <span className="text-[11px] text-[#8E8271] block">
                  Post trials & schedules
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate("/portal/scanner")}
              className="flex items-center gap-3.5 p-4 rounded-2xl border border-[#D8CCBD]/60 bg-[#FAF7F2] dark:border-white/5 dark:bg-[#1A1815] hover:border-[#C18A49]/50 transition-all text-left cursor-pointer group"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#C18A49]/15 text-[#C18A49] dark:bg-[#C18A49]/25 dark:text-[#E9C99B] group-hover:scale-105 transition-transform">
                <ScanLine className="size-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-[#171717] dark:text-[#F9F6F0] block">
                  Attendance Scanner
                </span>
                <span className="text-[11px] text-[#8E8271] block">
                  Scan student QR pass
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate("/portal/events")}
              className="flex items-center gap-3.5 p-4 rounded-2xl border border-[#D8CCBD]/60 bg-[#FAF7F2] dark:border-white/5 dark:bg-[#1A1815] hover:border-[#C18A49]/50 transition-all text-left cursor-pointer group"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#C18A49]/15 text-[#C18A49] dark:bg-[#C18A49]/25 dark:text-[#E9C99B] group-hover:scale-105 transition-transform">
                <Eye className="size-5" />
              </div>
              <div>
                <span className="font-bold text-xs text-[#171717] dark:text-[#F9F6F0] block">
                  View All Meets
                </span>
                <span className="text-[11px] text-[#8E8271] block">
                  Toggle visibility & delete
                </span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* ── 4. Main Content: Student/Manager Events & Digital Pass ── */}
      {!isTeacher && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Digital Attendance Pass (100% Username QR) */}
          <div className="lg:col-span-4 rounded-3xl border border-[#D8CCBD]/80 bg-white p-6 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs flex flex-col items-center text-center">
            <div className="w-full flex items-center justify-between pb-3 border-b border-[#D8CCBD]/40 dark:border-white/5">
              <div className="flex items-center gap-2">
                <QrCode className="size-4 text-[#825329] dark:text-[#E9C99B]" />
                <h3 className="font-['Outfit'] font-bold text-sm text-[#171717] dark:text-[#F9F6F0]">
                  Attendance Pass
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-500/20">
                LIVE PASS
              </span>
            </div>

            {/* QR Viewport */}
            <div className="mt-5 size-56 flex items-center justify-center rounded-2xl border border-[#D8CCBD]/80 bg-[#F9F6F0] dark:border-[#C18A49]/30 dark:bg-[#171513] p-3 shadow-inner">
              {isQrGenerating ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="size-8 rounded-full border-3 border-[#C18A49] border-t-transparent animate-spin" />
                  <span className="text-xs font-semibold text-[#8E8271]">
                    Generating Pass...
                  </span>
                </div>
              ) : qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="Student Attendance Pass"
                  className="size-full object-contain rounded-xl"
                />
              ) : (
                <span className="text-xs text-[#8E8271]">QR unavailable</span>
              )}
            </div>

            {/* Identity Info */}
            <div className="mt-4">
              <h4 className="font-['Outfit'] font-black text-base text-[#171717] dark:text-[#F9F6F0]">
                {displayName}
              </h4>
              <span className="text-xs font-semibold text-[#825329] dark:text-[#E9C99B] block mt-0.5">
                @{user?.username}
              </span>
              <span className="mt-2 inline-block px-3 py-0.5 rounded-md text-[11px] font-semibold bg-[#FAF7F2] dark:bg-white/5 border border-[#D8CCBD]/60 dark:border-white/5 text-[#8E8271]">
                Role: {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Student"}
              </span>
            </div>

            <p className="mt-4 text-[11px] text-[#8E8271] leading-relaxed max-w-xs border-t border-[#D8CCBD]/40 dark:border-white/5 pt-3">
              Show this QR code to the ground coordinator or teacher to mark your official attendance.
            </p>
          </div>

          {/* Right Column: Registered Events List */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-['Outfit'] font-bold text-base text-[#171717] dark:text-[#F9F6F0]">
                Your Registered Events ({registeredEvents.length})
              </h2>
              <button
                type="button"
                onClick={() => navigate("/portal/events")}
                className="text-xs font-bold text-[#825329] hover:underline dark:text-[#E9C99B] cursor-pointer"
              >
                Browse More Events →
              </button>
            </div>

            {registeredEvents.length === 0 ? (
              <div className="rounded-3xl border border-[#D8CCBD]/80 bg-white p-12 text-center dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs">
                <div className="size-14 mx-auto rounded-2xl bg-[#FAF7F2] dark:bg-[#1A1815] flex items-center justify-center text-[#8E8271]">
                  <Trophy className="size-6" />
                </div>
                <h3 className="mt-4 font-['Outfit'] font-bold text-base text-[#171717] dark:text-[#F9F6F0]">
                  No Events Joined Yet
                </h3>
                <p className="mt-1 text-xs text-[#8E8271] max-w-sm mx-auto">
                  You haven't registered for any sports meets yet. Browse active competitions and register using the portal or QR scanner.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/portal/events")}
                  className="mt-4 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#C18A49] text-[#171717] hover:bg-[#d69c57] cursor-pointer shadow-xs"
                >
                  Browse Competitions →
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {registeredEvents.map((item) => {
                  const isTeamCaptain = item.registration_type === "team-captain";
                  const isTeamMember = item.registration_type === "team-member";
                  const isPresent = item.status === "present";
                  const isAbsent = item.status === "absent";

                  return (
                    <div
                      key={item.registration_id || item.event_id}
                      className="rounded-2xl border border-[#D8CCBD]/80 bg-white p-5 dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        {/* Badges row */}
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-500/20">
                            INSTITUTE LEVEL
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#FAF7F2] text-[#825329] dark:bg-white/5 dark:text-[#E9C99B] border border-[#D8CCBD]/60 dark:border-white/5">
                            {isTeamCaptain
                              ? "Team Captain"
                              : isTeamMember
                                ? "Team Member"
                                : item.event_type === "team"
                                  ? "Team Event"
                                  : "Individual"}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-['Outfit'] font-black text-base text-[#171717] dark:text-[#F9F6F0] truncate">
                          {item.event_name}
                        </h3>

                        {/* Event Details */}
                        <div className="mt-2 flex items-center gap-4 text-xs font-medium text-[#8E8271] flex-wrap">
                          {item.date && (
                            <span className="flex items-center gap-1.5">
                              <Calendar className="size-3.5" />
                              {item.date}
                            </span>
                          )}
                          {item.time && (
                            <span className="flex items-center gap-1.5">
                              <Clock className="size-3.5" />
                              {item.time}
                            </span>
                          )}
                          {item.venue && (
                            <span className="flex items-center gap-1.5">
                              <MapPin className="size-3.5" />
                              {item.venue}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right Side: Status and Captain Team QR Trigger */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2.5 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-[#D8CCBD]/40 dark:border-white/5">
                        {/* Attendance Status Badge (Present, Absent, Not-Marked) */}
                        <span
                          className={`text-xs font-bold px-3 py-1 rounded-full border ${
                            isPresent
                              ? "bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/25 dark:text-emerald-400 border-emerald-500/30"
                              : isAbsent
                                ? "bg-rose-500/15 text-rose-600 dark:bg-rose-500/25 dark:text-rose-400 border-rose-500/30"
                                : "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border-amber-500/20"
                          }`}
                        >
                          ● {isPresent ? "Present" : isAbsent ? "Absent" : "Not-Marked"}
                        </span>

                        {/* Team Captain QR Popup Trigger */}
                        {isTeamCaptain && (
                          <button
                            type="button"
                            onClick={() => handleOpenCaptainQR(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FAF7F2] text-[#825329] border border-[#D8CCBD] hover:bg-[#ECE4D8] dark:bg-white/5 dark:text-[#E9C99B] dark:border-white/10 dark:hover:bg-white/10 transition-all cursor-pointer shadow-xs"
                          >
                            <QrCode className="size-3.5" />
                            <span>Team QR Pass</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── 5. Team Captain QR Pass Modal ── */}
      <CaptainTeamQRPopup
        isOpen={isCaptainQrOpen}
        onClose={handleCloseCaptainQR}
        event={selectedCaptainEvent}
      />
    </div>
  );
}
