import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import { useTheme } from "../../../../context/ThemeContext";
import { LoadingExperience } from "../../../../common/loading";
import { TrophyIcon } from "../../../../icons/Portal/HamburgerMenuIcons";
import { RefreshIcon } from "../../../../icons/Portal/AllUsersIcons";
import {
  PlusCircleIcon,
  QrScanCodeIcon,
} from "../../../../icons/Portal/EventsIcons";
import ORPopup from "./ORPopup";
import ProfileIncompletePrompt from "../../../../common/ProfileIncompletePrompt";

const API_URL = import.meta.env.VITE_API_URL;

const roleAccessPoints = (role) => {
  if (role === "manager") return 4;
  if (role === "teacher") return 3;
  if (role === "admin") return 2;
  if (role === "student") return 1;
  return 0;
};

// Color badge per event level
const LEVEL_BADGES = {
  "International Level":
    "bg-purple-500/10 text-purple-700 border-purple-500/20 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30",
  "National Level / Inter-University Level":
    "bg-sky-500/10 text-sky-700 border-sky-500/20 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
  "State Level / University Level":
    "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  "Institute Level":
    "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
};

export default function DisplayingEvents() {
  const { user } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const [events, setEvents] = useState();
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState(null);
  const [selectedQrEvent, setSelectedQrEvent] = useState(null);

  const openQrModal = (event) => {
    setSelectedQrEvent({
      event_id: event.event_id,
      event_name: event.event_name,
      is_team_event: event.event_type?.type === "team",
      generated_at: new Date().toISOString(),
    });
  };

  const isStaff = roleAccessPoints(user?.role) >= 3;
  const canRegister = roleAccessPoints(user?.role) <= 2;

  const isProvisional = Boolean(
    user?.profile_details?.is_provisional ?? user?.is_provisional,
  );
  const provisionalExpiresAt =
    user?.profile_details?.provisional_expires_at ??
    user?.provisional_expires_at;
  const isProvisionalExpired = Boolean(
    isProvisional &&
    (!provisionalExpiresAt ||
      new Date().getTime() >= new Date(provisionalExpiresAt).getTime()),
  );

  const getActiveEvents = async (silent = false) => {
    try {
      if (silent) {
        setIsRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const { data: response } = await axios.get(`${API_URL}/user/get-events`, {
        withCredentials: true,
      });
      console.log(response);
      setEvents(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      console.error("Error while fetching events:", err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getActiveEvents();
  }, []);

  const toggleEventStatus = async (eventId, currentStatus) => {
    const nextStatus = currentStatus === "active" ? "deactive" : "active";
    try {
      setTogglingId(eventId);
      const { data: response } = await axios.post(
        `${API_URL}/teacher/toggle-event-visibility`,
        {
          event_id: eventId,
          currect_status: currentStatus,
        },
        { withCredentials: true },
      );
      if (response?.success) {
        setEvents((prev) =>
          prev?.map((ev) =>
            ev.event_id === eventId || ev._id === eventId
              ? { ...ev, status: nextStatus }
              : ev,
          ),
        );
      }
    } catch (err) {
      console.error("Failed to toggle event visibility:", err);
    } finally {
      setTogglingId(null);
    }
  };

  const registerForEvent = async (eventId) => {
    const response = await axios.post(
      `${API_URL}/user/event/${eventId}/registrations`,
      {},
      { withCredentials: true },
    );
    console.log({ response });
  };

  // Fullscreen Coordinated Loading State matching AllUsers / OTPManagement
  if (loading && !events && !error) {
    return (
      <LoadingExperience
        phase="loading"
        title="Loading sports events"
        description="Retrieving active and upcoming collegiate tournaments..."
        identity="Sports Events"
        identityType="module"
        icon={TrophyIcon}
        variant="fullscreen"
      />
    );
  }

  return (
    <div className="w-full min-h-[calc(100vh-140px)] flex flex-col gap-6 pb-8">
      {/* When user profile is complete then show data else show interface to update profile */}
      {user.role === "student" && !user?.is_profile_completed ? (
        <div className="w-full flex-1 flex flex-col justify-center">
          <ProfileIncompletePrompt
            title={
              isProvisionalExpired
                ? "Provisional Account Expired"
                : "Complete Athlete Profile to View Events"
            }
            description={
              isProvisionalExpired
                ? "Your provisional student access has expired. Please update and verify your official college email and complete your profile to continue accessing events."
                : "Institutional regulations require all collegiate participants to register their department, course, and gender verification before viewing active tournament listings."
            }
            badgeText={
              isProvisionalExpired ? "Access Expired" : "Profile Incomplete"
            }
            isExpired={isProvisionalExpired}
            ctaText={
              isProvisionalExpired
                ? "Update Email & Complete Profile"
                : "Complete Profile to Unlock Events"
            }
          />
        </div>
      ) : (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-5 ${
            darkMode ? "border-[#C18A49]/20" : "border-[#D8CCBD]/60"
          }`}
        >
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-['Outfit'] font-black text-2xl sm:text-3xl tracking-tight text-[#171717] dark:text-[#F9F6F0]">
                Upcoming Events
              </h1>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                  darkMode
                    ? "border-[#C18A49]/30 bg-[#C18A49]/10 text-[#E9C99B]"
                    : "border-[#D8CCBD] bg-[#ECE4D8]/60 text-[#825329]"
                }`}
              >
                {user?.role === "manager" || user?.role === "teacher"
                  ? "Tournament Directory"
                  : "Live Events"}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#8E8271]">
              {user?.role === "manager" || user?.role === "teacher"
                ? "All created institutional tournaments, active registrations, and historical sports meets across GNDEC."
                : "Browse and register for all currently open and active sports events across GNDEC."}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Create Event CTA for Staff */}
            {(user.role === "manager" || user.role === "teacher") && (
              <button
                type="button"
                onClick={() => navigate("/portal/event/create")}
                className={`h-10 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all active:scale-[0.98] ${
                  darkMode
                    ? "bg-[#C18A49] text-[#171717] border-[#C18A49] hover:bg-[#d69c57]"
                    : "bg-[#825329] text-white border-[#825329] hover:bg-[#6c4320]"
                }`}
              >
                <PlusCircleIcon className="w-4 h-4" />
                <span>Create Event</span>
              </button>
            )}

            {/* Refresh Button */}
            <button
              type="button"
              onClick={() => getActiveEvents(true)}
              disabled={isRefreshing || loading}
              aria-label="Refresh events"
              className={`h-10 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${
                darkMode
                  ? "bg-[#292522] border-[#C18A49]/30 text-[#E9C99B] hover:bg-[#332B25]"
                  : "bg-white border-[#D8CCBD] text-[#171717] hover:bg-[#ECE4D8]/60"
              }`}
            >
              <RefreshIcon
                className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Summary Stats Row (Only shown when profile is complete) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {/* 1. Total / Active Events */}
        <div className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
            {isStaff ? "Total Events" : "Active Events"}
          </span>
          <div className="mt-2 font-['Outfit'] font-black text-2xl text-[#171717] dark:text-[#F9F6F0]">
            {isStaff
              ? events?.length || 0
              : events?.filter((e) => e.status === "active").length || 0}
          </div>
          <p className="mt-0.5 text-[11px] text-[#8E8271]">
            {isStaff
              ? "All created sports meets"
              : "Open for your participation"}
          </p>
        </div>

        {/* 2. Active Meets / Open Trials */}
        <div className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
            {isStaff ? "Active Meets" : "Open Trials"}
          </span>
          <div className="mt-2 font-['Outfit'] font-black text-2xl text-emerald-700 dark:text-emerald-400">
            {events?.filter((e) => e.status === "active").length || 0}
          </div>
          <p className="mt-0.5 text-[11px] text-[#8E8271]">
            {isStaff ? "Live on student portal" : "Registration ongoing"}
          </p>
        </div>

        {/* 3. Team Tournaments */}
        <div className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
            Team Tournaments
          </span>
          <div className="mt-2 font-['Outfit'] font-black text-2xl text-amber-700 dark:text-amber-400">
            {events?.filter((e) => e.event_type?.type === "team").length || 0}
          </div>
          <p className="mt-0.5 text-[11px] text-[#8E8271]">
            Squad registrations
          </p>
        </div>

        {/* 4. Individual Sports */}
        <div className="rounded-2xl border border-[#D8CCBD]/70 bg-white p-4 shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
            Individual Sports
          </span>
          <div className="mt-2 font-['Outfit'] font-black text-2xl text-[#825329] dark:text-[#E9C99B]">
            {events?.filter((e) => e.event_type?.type === "individual")
              .length || 0}
          </div>
          <p className="mt-0.5 text-[11px] text-[#8E8271]">
            Solo athletic trials
          </p>
        </div>
      </div>

      {/* ── Empty State ── */}
      {!events?.length ? (
        <div className="w-full flex-1 min-h-[50vh] flex items-center justify-center rounded-[22px] border border-[#D8CCBD]/70 bg-white px-6 py-16 text-center shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
          <div className="flex flex-col items-center max-w-sm">
            <div
              className={`flex size-16 items-center justify-center rounded-[22px] border text-[#825329] dark:text-[#E9C99B] mb-5 ${
                darkMode
                  ? "border-[#C18A49]/20 bg-[#C18A49]/10"
                  : "border-[#D8CCBD]/60 bg-[#F9F6F0]"
              }`}
            >
              <TrophyIcon className="w-8 h-8 text-[#C18A49]" />
            </div>
            <h3 className="font-['Outfit'] text-lg font-bold tracking-tight text-[#171717] dark:text-[#F9F6F0]">
              No Active Events
            </h3>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#8E8271]">
              There are currently no sports tournaments or trials published. New
              meets will appear here once scheduled.
            </p>
            {isStaff && (
              <button
                type="button"
                onClick={() => navigate("/portal/event/create")}
                className={`mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold cursor-pointer transition-colors ${
                  darkMode
                    ? "bg-[#C18A49] text-[#171717] hover:bg-[#d69c57]"
                    : "bg-[#825329] text-white hover:bg-[#6c4320]"
                }`}
              >
                <PlusCircleIcon className="w-4 h-4" />
                <span>Publish New Event</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {events.map((event, index) => {
            const eventId = event.event_id || event._id || `event-${index}`;
            const isTeam = event.event_type?.type === "team";
            const isActive = event.status === "active";
            const isToggling = togglingId === eventId;
            const levelBadge =
              LEVEL_BADGES[event.event_level] ||
              "bg-stone-500/10 text-stone-700 border-stone-500/20";

            return (
              <article
                key={eventId}
                className="group relative flex flex-col justify-between h-full rounded-[22px] border border-[#D8CCBD]/75 bg-white p-5 shadow-[0_4px_18px_rgba(41,37,34,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(41,37,34,0.06)] dark:border-[#C18A49]/20 dark:bg-[#202020] dark:shadow-none dark:hover:border-[#C18A49]/40"
              >
                {/* Upper Body Area */}
                <div className="flex-1 flex flex-col">
                  {/* Card Top Header: Level Badge + Switch / Pill (Fixed height container) */}
                  <div className="h-8 flex items-center justify-between gap-2 pb-3 border-b border-[#D8CCBD]/40 dark:border-white/5">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider truncate max-w-[58%] ${levelBadge}`}
                      title={event.event_level || "Tournament"}
                    >
                      <span className="truncate">
                        {event.event_level || "Tournament"}
                      </span>
                    </span>

                    {/* Status Display or Staff Toggle Switch */}
                    {isStaff ? (
                      <div className="flex items-center gap-2 shrink-0">
                        {/* Standard Accessible Toggle Switch */}
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isActive}
                          aria-label={`Toggle event visibility for ${event.event_name}`}
                          disabled={isToggling}
                          onClick={() =>
                            toggleEventStatus(eventId, event.status)
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C18A49] disabled:cursor-not-allowed ${
                            isActive
                              ? "bg-emerald-600 dark:bg-emerald-500"
                              : "bg-rose-600 dark:bg-rose-500"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`pointer-events-none flex size-5 transform items-center justify-center rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                              isActive ? "translate-x-5" : "translate-x-0"
                            }`}
                          >
                            {isToggling ? (
                              <span
                                className={`size-3 rounded-full border-2 border-t-transparent animate-spin ${
                                  isActive
                                    ? "border-emerald-600"
                                    : "border-rose-600"
                                }`}
                              />
                            ) : (
                              <span
                                className={`size-1.5 rounded-full ${
                                  isActive ? "bg-emerald-600" : "bg-rose-600"
                                }`}
                              />
                            )}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider ${
                          isActive
                            ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30"
                            : "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            isActive
                              ? "bg-emerald-500 animate-pulse"
                              : "bg-rose-500"
                          }`}
                        />
                        <span>{isActive ? "Active" : "Closed"}</span>
                      </span>
                    )}
                  </div>

                  {/* Title & Description: Clamped & Fixed Height Blocks */}
                  <div className="mt-3.5">
                    <h3
                      className="font-['Outfit'] font-bold text-base text-[#171717] dark:text-[#F9F6F0] tracking-tight leading-snug line-clamp-2 h-11"
                      title={event.event_name}
                    >
                      {event.event_name}
                    </h3>
                    <p
                      className="mt-1.5 text-xs font-medium text-[#8E8271] line-clamp-2 leading-relaxed h-9"
                      title={event.description}
                    >
                      {event.description ||
                        "No additional description provided."}
                    </p>
                  </div>

                  {/* ── Metadata Grid (Strict 3-Row Invariant Heights matching UserCard) ── */}
                  <div className="mt-4 rounded-2xl bg-[#F9F6F0]/90 p-3.5 dark:bg-[#292522]/80 space-y-3">
                    {/* Row 1: Date & Time */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                          Date
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-semibold text-[#171717] dark:text-[#F9F6F0]">
                          {event.event_date
                            ? new Date(event.event_date).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )
                            : "TBD"}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                          Time
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-semibold text-[#171717] dark:text-[#F9F6F0]">
                          {event.event_time
                            ? new Date(
                                `2000-01-01T${event.event_time}:00`,
                              ).toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                              })
                            : "TBD"}
                        </span>
                      </div>
                    </div>

                    <div className="h-px w-full bg-[#D8CCBD]/40 dark:bg-white/5" />

                    {/* Row 2: Category & Format */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                          Category
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-semibold text-[#171717] dark:text-[#F9F6F0]">
                          {event.category || "Open"}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                          Format
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-semibold capitalize text-[#825329] dark:text-[#E9C99B]">
                          {isTeam ? "Team Tournament" : "Individual Sport"}
                        </span>
                      </div>
                    </div>

                    <div className="h-px w-full bg-[#D8CCBD]/40 dark:bg-white/5" />

                    {/* Row 3: Venue */}
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                        Venue
                      </span>
                      <span
                        className="mt-0.5 block text-xs font-semibold text-[#171717] dark:text-[#F9F6F0] truncate"
                        title={event.venue}
                      >
                        {event.venue || "Campus Sports Grounds"}
                      </span>
                    </div>
                  </div>

                  {/* ── Participation Quotas (Standardized Height Box) ── */}
                  <div className="relative mt-3.5 rounded-xl border border-[#D8CCBD]/60 pl-3 pr-11 py-2.5 bg-white/60 dark:bg-[#1E1B18]/60 dark:border-[#C18A49]/20 min-h-13.5 flex flex-col justify-center">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
                      Participation Limits
                    </span>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#171717] dark:text-[#F9F6F0] truncate">
                      {isTeam ? (
                        <>
                          <span className="truncate">
                            Max Teams:{" "}
                            <strong className="text-[#825329] dark:text-[#E9C99B]">
                              {event.event_type?.max_teams || "—"}
                            </strong>
                          </span>
                          <span className="text-[#8E8271]">·</span>
                          <span className="truncate">
                            Members / Team:{" "}
                            <strong className="text-[#825329] dark:text-[#E9C99B]">
                              {event.event_type?.max_members || "—"}
                            </strong>
                          </span>
                        </>
                      ) : (
                        <span className="truncate">
                          Participants Limit:{" "}
                          <strong className="text-[#825329] dark:text-[#E9C99B]">
                            {event.event_type?.max_participants ||
                              "Unspecified"}
                          </strong>
                        </span>
                      )}
                    </div>

                    {/* Staff-only QR Generator Button (Vertically Centered on Right) */}
                    {isStaff && (
                      <button
                        type="button"
                        onClick={() => openQrModal(event)}
                        aria-label={`Generate attendance QR code for ${event.event_name}`}
                        title="Generate Attendance QR Code"
                        className="group/qr absolute right-2.5 top-1/2 -translate-y-1/2 flex size-7 items-center justify-center rounded-lg border border-[#D8CCBD]/70 bg-[#F9F6F0] text-[#825329] hover:border-[#825329] hover:bg-[#825329] hover:text-white dark:border-[#C18A49]/30 dark:bg-[#292522] dark:text-[#E9C99B] dark:hover:border-[#C18A49] dark:hover:bg-[#C18A49] dark:hover:text-[#171717] transition-all cursor-pointer shadow-xs active:scale-95"
                      >
                        <QrScanCodeIcon className="size-4 transition-transform duration-200 group-hover/qr:scale-110" />
                      </button>
                    )}
                  </div>
                </div>

                {/* ── Card Footer Actions (Always aligned at the bottom) ── */}
                {canRegister && (
                  <div className="mt-4 pt-3.5 border-t border-[#D8CCBD]/40 dark:border-white/5">
                    <button
                      type="button"
                      disabled={!isActive}
                      onClick={() => registerForEvent(event.event_id)}
                      className={`w-full h-10 rounded-xl font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] ${
                        isActive
                          ? "bg-[#825329] text-white hover:bg-[#6c4320] dark:bg-[#C18A49] dark:hover:bg-[#a97539] dark:text-[#171717]"
                          : "bg-[#D8CCBD]/40 text-[#8E8271] cursor-not-allowed dark:bg-white/5 dark:text-stone-500"
                      }`}
                    >
                      <span>
                        {isActive
                          ? "Register for Event"
                          : "Registration Closed"}
                      </span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* ── Event Registration QR Modal (Staff Only) ── */}
      <ORPopup
        isOpen={Boolean(selectedQrEvent)}
        onClose={() => setSelectedQrEvent(null)}
        selectedQrEventDetails={selectedQrEvent}
      />
    </div>
  );
}
