import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import ProfileIncompletePrompt from "../../../../common/ProfileIncompletePrompt";
import { LoadingExperience } from "../../../../common/loading";
import CustomDialog from "../../../../common/CustomDialog";
import { appToast } from "../../../../common/AppToast";
import { Trophy } from "lucide-react";
import ORPopup from "./ORPopup";

const event_descriptions = {
  manager:
    "Create and manage sports events, facilitate QR-based registrations, and register for eligible competitions.",
  teacher:
    "Create and manage sports events, facilitate QR-based registrations, and oversee student participation.",
  admin:
    "Explore active sports events and register for eligible competitions by scanning event QR codes.",
  student:
    "Discover active sports events and register for eligible competitions by scanning event QR codes.",
};

const API_URL = import.meta.env.VITE_API_URL;

export default function DisplayingEvents() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [events, setEvents] = useState([]);
  const [selectedQrEvent, setSelectedQrEvent] = useState(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [deleteConfirmationEvent, setDeleteConfirmationEvent] = useState(null);

  // Toggle Event Status & print full event
  const handleToggleEventStatus = async (event) => {
    try {
      setIsToggling(true);
      const { data: response } = await axios.patch(
        `${API_URL}/teacher/event/toggle-visibility`,
        { event_id: event.event_id, currect_status: event.status },
        {
          withCredentials: true,
        },
      );
      const newStatus = event.status === "active" ? "inactive" : "active";
      appToast.success(
        response?.message || `Event visibility changed to ${newStatus}!`,
      );
      setEvents((prevEvents) =>
        prevEvents.map((e) =>
          e.event_id === event.event_id ? { ...e, status: newStatus } : e,
        ),
      );
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message;
      appToast.error(errMsg || "Failed to update event visibility.");
    } finally {
      setIsToggling(false);
    }
  };

  // Open QR modal and print event details
  const handleOpenQrModal = (event) => {
    console.log({
      event_id: event.event_id,
      event_name: event.event_name,
      is_team_event: event.event_type?.type === "team",
      generated_at: Date.now(),
    });
    setSelectedQrEvent({
      event_id: event.event_id,
      event_name: event.event_name,
      is_team_event: event.event_type?.type === "team",
      generated_at: Date.now(),
    });
    setIsQrModalOpen(true);
  };

  // Confirm and delete event via backend API
  const handleDeleteEvent = async (event) => {
    if (!event?.event_id) return;
    try {
      setIsDeleting(true);
      const { data: response } = await axios.delete(
        `${API_URL}/teacher/event/delete`,
        {
          data: { event_id: event.event_id },
          withCredentials: true,
        },
      );
      appToast.success(response?.message || "Event deleted successfully!");
      setEvents((prev) => prev.filter((e) => e.event_id !== event.event_id));
      setDeleteConfirmationEvent(null);
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message;
      console.error("Failed to delete event:", errMsg);
      appToast.error(errMsg || "Failed to delete event. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEventRegisteration = async (event) => {
    try {
      const { data: response } = await axios.post(
        `${API_URL}/user/event/register`,
        { event_id: event.event_id },
        { withCredentials: true },
      );
      appToast.success(response?.message || "Event registered successfully!");
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message;
      console.error("Failed to register event:", errMsg);
      appToast.error(errMsg || "Failed to register event. Please try again.");
    }
  };

  const getEvents = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data: response } = await axios.get(`${API_URL}/user/events`, {
        withCredentials: true,
      });
      if (!response.success) {
        throw new Error(response.message || "Failed to fetch events");
      }
      setEvents(response.data);
    } catch (error) {
      const errMsg = error.response?.data?.message;

      if (
        error.response?.status === 403 &&
        errMsg?.toLowerCase().includes("profile incomplete")
      ) {
        return;
      }

      console.error(errMsg || error.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.is_profile_complete) {
      getEvents();
    }
  }, [getEvents, user?.is_profile_complete]);

  if (isLoading) {
    return (
      <LoadingExperience
        phase="loading"
        title="Loading Sports Events"
        description="Fetching event directory, schedule details, and participation records..."
        identity="Sports Events"
        identityType="module"
        icon={Trophy}
        variant="fullscreen"
      />
    );
  }

  if (!user?.is_profile_complete) {
    const isProvisional = Boolean(user?.profile_details?.is_provisional);
    const provisionalExpiresAt =
      user?.profile_details?.provisional_expires_at ?? null;
    const isProvisionalExpired = Boolean(
      isProvisional &&
      provisionalExpiresAt &&
      new Date().getTime() >= new Date(provisionalExpiresAt).getTime(),
    );

    return (
      <div className="w-full min-h-[calc(100vh-160px)] flex flex-col justify-center items-center">
        <ProfileIncompletePrompt
          title={
            isProvisionalExpired
              ? "Provisional Account Expired"
              : "Complete Athlete Profile to View Events"
          }
          description={
            isProvisionalExpired
              ? "Your provisional student access has expired. Please update and verify your official college email and complete your profile to access sports events."
              : "Institutional guidelines require collegiate athletes to record their academic branch, university roll number, and gender verification before viewing active tournament listings or registering for sports competitions."
          }
          badgeText={
            isProvisionalExpired ? "Access Expired" : "Profile Incomplete"
          }
          isExpired={isProvisionalExpired}
        />
      </div>
    );
  }

  return (
    <div>
      {/* Event Header Part */}
      <section className="flex flex-col gap-4 border-b border-[#D8CCBD]/60 pb-5 dark:border-[#C18A49]/20 sm:flex-row sm:items-center sm:justify-between">
        {/* Left section — Page information */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <h1 className="font-['Outfit'] font-black text-2xl sm:text-3xl tracking-tight text-[#171717] dark:text-[#F9F6F0]">
              Sports Events
            </h1>
            <span className="rounded-full border border-[#D8CCBD] bg-[#ECE4D8]/60 px-2.5 py-0.5 text-xs font-bold text-[#825329] dark:border-[#C18A49]/30 dark:bg-[#C18A49]/10 dark:text-[#E9C99B]">
              Directory
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#8E8271] dark:text-[#8E8271]">
            {event_descriptions[user.role]}
          </p>
        </div>

        {/* Right section — Page actions */}
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center lg:shrink-0">
          {["manager", "teacher"].includes(user.role) && (
            <button
              type="button"
              onClick={() => navigate("/portal/event/create")}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#EBCB72] to-[#C69B38] px-4 text-xs font-bold whitespace-nowrap text-[#211A0D] shadow-sm transition-all duration-150 hover:brightness-95 active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69B38] focus-visible:ring-offset-2 motion-reduce:transition-none sm:w-auto dark:focus-visible:ring-offset-[#171717]"
            >
              <svg
                className="size-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <span>Create Event</span>
            </button>
          )}
          <button
            type="button"
            onClick={getEvents}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#DED5C4] bg-white px-4 text-xs font-bold whitespace-nowrap text-[#211D17] transition-all duration-150 hover:bg-[#F5F1E8] active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69B38] focus-visible:ring-offset-2 motion-reduce:transition-none sm:w-auto dark:border-[#40392D] dark:bg-[#211E19] dark:text-[#F5F1E8] dark:hover:bg-[#2C271F] dark:focus-visible:ring-offset-[#171717]"
          >
            <svg
              className="size-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 11a8 8 0 0 0-14.7-4.2L3 9" />
              <path d="M3 4v5h5" />
              <path d="M4 13a8 8 0 0 0 14.7 4.2L21 15" />
              <path d="M21 20v-5h-5" />
            </svg>
            <span>Refresh Events</span>
          </button>
        </div>
      </section>

      {/* Event Relates Stats */}
      <section
        className="mt-4 space-y-2.5 sm:mt-5 sm:space-y-3 transition-none"
        aria-label="Event Overview Statistics"
      >
        <h2 className="font-['Outfit'] text-sm font-bold sm:text-base text-[#26231F] dark:text-[#F5F1E8]">
          Event Overview
        </h2>

        {/* Manager & Teacher: 3 Grouped Analytical Cards */}
        {["manager", "teacher"].includes(user.role) && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 transition-none">
            {/* Card 1: Event Overview (Total & Active) */}
            <div className="flex flex-col justify-between min-w-0 rounded-xl border border-[#E5D7C2] bg-white p-3.5 shadow-xs transition-none sm:p-4 dark:border-[#493A29] dark:bg-[#201F1D]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#776B5A] sm:text-sm dark:text-[#A99A85]">
                  Total Events
                </span>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#E5D7C2]/60 bg-[#F2EBDD] text-[#825329] transition-none sm:size-9 dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477]">
                  <svg
                    className="size-4 sm:size-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
              </div>

              <div className="mt-3">
                <div className="font-['Outfit'] text-2xl font-black leading-none tracking-tight tabular-nums text-[#26231F] sm:text-3xl dark:text-[#F5F1E8]">
                  {events?.length || 0}
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#166534] dark:text-[#86EFAC]">
                  <span
                    className="size-2 rounded-full bg-[#16A34AD4] dark:bg-[#4ADE80]"
                    aria-hidden="true"
                  />
                  <span>
                    {events?.filter((e) => e?.status === "active")?.length || 0}{" "}
                    currently active
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Event Types (Individual & Team) */}
            <div className="flex flex-col justify-between min-w-0 rounded-xl border border-[#E5D7C2] bg-white p-3.5 shadow-xs transition-none sm:p-4 dark:border-[#493A29] dark:bg-[#201F1D]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#776B5A] sm:text-sm dark:text-[#A99A85]">
                  Event Types
                </span>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#E5D7C2]/60 bg-[#F2EBDD] text-[#825329] transition-none sm:size-9 dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477]">
                  <svg
                    className="size-4 sm:size-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                  </svg>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 divide-x divide-[#E5D7C2] dark:divide-[#493A29]">
                <div className="pr-3">
                  <div className="font-['Outfit'] text-xl font-bold leading-none tabular-nums text-[#26231F] sm:text-2xl dark:text-[#F5F1E8]">
                    {events?.filter((e) => e?.event_type?.type === "individual")
                      ?.length || 0}
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#776B5A] dark:text-[#A99A85]">
                    Individual
                  </div>
                </div>
                <div className="pl-3">
                  <div className="font-['Outfit'] text-xl font-bold leading-none tabular-nums text-[#26231F] sm:text-2xl dark:text-[#F5F1E8]">
                    {events?.filter((e) => e?.event_type?.type === "team")
                      ?.length || 0}
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#776B5A] dark:text-[#A99A85]">
                    Team
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3: Event Categories (Male, Female, Both) */}
            <div className="flex flex-col justify-between min-w-0 rounded-xl border border-[#E5D7C2] bg-white p-3.5 shadow-xs transition-none sm:col-span-2 sm:p-4 xl:col-span-1 dark:border-[#493A29] dark:bg-[#201F1D]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#776B5A] sm:text-sm dark:text-[#A99A85]">
                  Event Categories
                </span>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#E5D7C2]/60 bg-[#F2EBDD] text-[#825329] transition-none sm:size-9 dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477]">
                  <svg
                    className="size-4 sm:size-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 divide-x divide-[#E5D7C2] dark:divide-[#493A29]">
                <div className="pr-2 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-1 font-['Outfit'] text-xl font-bold leading-none tabular-nums text-[#26231F] sm:text-2xl dark:text-[#F5F1E8]">
                    <span
                      className="text-xs sm:text-sm font-bold text-[#825329] dark:text-[#D6B477]"
                      aria-hidden="true"
                    >
                      ♂
                    </span>
                    <span>
                      {events?.filter((e) => e?.category === "Male")?.length ||
                        0}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] sm:text-xs font-medium text-[#776B5A] truncate dark:text-[#A99A85]">
                    Male
                  </div>
                </div>

                <div className="px-2 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-1 font-['Outfit'] text-xl font-bold leading-none tabular-nums text-[#26231F] sm:text-2xl dark:text-[#F5F1E8]">
                    <span
                      className="text-xs sm:text-sm font-bold text-[#825329] dark:text-[#D6B477]"
                      aria-hidden="true"
                    >
                      ♀
                    </span>
                    <span>
                      {events?.filter((e) => e?.category === "Female")
                        ?.length || 0}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] sm:text-xs font-medium text-[#776B5A] truncate dark:text-[#A99A85]">
                    Female
                  </div>
                </div>

                <div className="pl-2 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-1 font-['Outfit'] text-xl font-bold leading-none tabular-nums text-[#26231F] sm:text-2xl dark:text-[#F5F1E8]">
                    <span
                      className="text-xs sm:text-sm font-bold text-[#825329] dark:text-[#D6B477]"
                      aria-hidden="true"
                    >
                      ⚥
                    </span>
                    <span>
                      {events?.filter((e) => e?.category === "Both")?.length ||
                        0}
                    </span>
                  </div>
                  <div
                    className="mt-1 text-[11px] sm:text-xs font-medium text-[#776B5A] truncate dark:text-[#A99A85]"
                    title="Both (Open)"
                  >
                    Both (Open)
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Admin & Student: 3 Compact KPI Cards */}
        {["admin", "student"].includes(user.role) && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3 transition-none">
            {/* Card 1: Active Events */}
            <div className="flex items-center justify-between rounded-xl border border-[#E5D7C2] bg-white p-3.5 shadow-xs transition-none sm:flex-col sm:items-start sm:p-4 dark:border-[#493A29] dark:bg-[#201F1D]">
              <div className="flex items-center gap-2.5 sm:w-full sm:justify-between">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-700 transition-none sm:size-9 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <svg
                    className="size-4 sm:size-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M8 2v4" />
                    <path d="M16 2v4" />
                    <rect width="18" height="18" x="3" y="4" rx="2" />
                    <path d="M3 10h18" />
                    <path d="m9 16 2 2 4-4" />
                  </svg>
                </div>
                <span className="text-xs font-semibold text-[#776B5A] sm:text-sm dark:text-[#A99A85]">
                  Active Events
                </span>
              </div>
              <div className="font-['Outfit'] text-2xl font-black leading-none tracking-tight tabular-nums text-[#26231F] sm:mt-3 sm:text-3xl dark:text-[#F5F1E8]">
                {events?.filter((e) => e?.status === "active")?.length || 0}
              </div>
            </div>

            {/* Card 2: Individual Events */}
            <div className="flex items-center justify-between rounded-xl border border-[#E5D7C2] bg-white p-3.5 shadow-xs transition-none sm:flex-col sm:items-start sm:p-4 dark:border-[#493A29] dark:bg-[#201F1D]">
              <div className="flex items-center gap-2.5 sm:w-full sm:justify-between">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#E5D7C2]/60 bg-[#F2EBDD] text-[#825329] transition-none sm:size-9 dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477]">
                  <svg
                    className="size-4 sm:size-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8" r="5" />
                    <path d="M20 21a8 8 0 0 0-16 0" />
                  </svg>
                </div>
                <span className="text-xs font-semibold text-[#776B5A] sm:text-sm dark:text-[#A99A85]">
                  Individual Events
                </span>
              </div>
              <div className="font-['Outfit'] text-2xl font-black leading-none tracking-tight tabular-nums text-[#26231F] sm:mt-3 sm:text-3xl dark:text-[#F5F1E8]">
                {events?.filter((e) => e?.event_type?.type === "individual")
                  ?.length || 0}
              </div>
            </div>

            {/* Card 3: Team Events */}
            <div className="flex items-center justify-between rounded-xl border border-[#E5D7C2] bg-white p-3.5 shadow-xs transition-none sm:flex-col sm:items-start sm:p-4 dark:border-[#493A29] dark:bg-[#201F1D]">
              <div className="flex items-center gap-2.5 sm:w-full sm:justify-between">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#E5D7C2]/60 bg-[#F2EBDD] text-[#825329] transition-none sm:size-9 dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477]">
                  <svg
                    className="size-4 sm:size-[18px]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 21a8 8 0 0 0-16 0" />
                    <circle cx="10" cy="8" r="5" />
                    <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" />
                  </svg>
                </div>
                <span className="text-xs font-semibold text-[#776B5A] sm:text-sm dark:text-[#A99A85]">
                  Team Events
                </span>
              </div>
              <div className="font-['Outfit'] text-2xl font-black leading-none tracking-tight tabular-nums text-[#26231F] sm:mt-3 sm:text-3xl dark:text-[#F5F1E8]">
                {events?.filter((e) => e?.event_type?.type === "team")
                  ?.length || 0}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Display Events Section */}
      <section className="mt-8">
        {events && events.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => {
              const isIndividual = event?.event_type?.type === "individual";
              const isActive = event?.status === "active";
              const userRole = user?.role?.toLowerCase();

              const isManager = userRole === "manager";
              const isTeacher = userRole === "teacher";
              const canRegister =
                isManager || userRole === "student" || userRole === "admin";

              // Formatting Date nicely (e.g. 15 Dec 2026)
              const formattedDate = event?.event_date
                ? new Date(event.event_date).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
                : "TBA";

              return (
                <div
                  key={event.event_id}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 shadow-xs sm:p-6 ${isActive
                      ? "border-[#E5D7C2] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6B477] hover:shadow-md dark:border-[#493A29] dark:bg-[#201F1D] dark:hover:border-[#6B5539]"
                      : "border-red-300/80 bg-red-50/30 opacity-85 transition-none dark:border-red-900/50 dark:bg-red-950/20"
                    }`}
                >
                  <div className="flex flex-col">
                    {/* Top Header: Badge, Status Toggle & Role-Specific Top-Right Actions */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase ring-1 ${isActive
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 dark:ring-emerald-500/30"
                            : "bg-red-100 text-red-700 ring-red-600/20 dark:bg-red-950/50 dark:text-red-400 dark:ring-red-500/30"
                          }`}
                      >
                        {event?.event_level || "Institute Level"}
                      </span>

                      <div className="flex items-center gap-2">
                        {/* Status Toggle Switch: Manager & Teacher */}
                        {(isManager || isTeacher) && (
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isActive}
                            title={`Status: ${event?.status || "active"}`}
                            onClick={() => handleToggleEventStatus(event)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-[#201F1D] ${isActive
                                ? "bg-emerald-600 hover:bg-emerald-500 focus:ring-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400"
                                : "bg-red-500 hover:bg-red-600 focus:ring-red-500 dark:bg-red-600 dark:hover:bg-red-500"
                              }`}
                          >
                            <span
                              className={`pointer-events-none inline-block size-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${isActive ? "translate-x-5" : "translate-x-0"
                                }`}
                            />
                          </button>
                        )}

                        {/* Teacher: QR Code on Top Right */}
                        {isTeacher && (
                          <button
                            type="button"
                            title="View Event QR"
                            onClick={() => handleOpenQrModal(event)}
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-[#E5D7C2] bg-[#FAF8F5] text-[#5C5346] shadow-2xs transition-colors hover:border-[#D6B477] hover:bg-white hover:text-[#26231F] dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477] dark:hover:bg-[#332E29] dark:hover:text-[#F5F1E8]"
                          >
                            <svg
                              className="size-4"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <rect width="5" height="5" x="3" y="3" rx="1" />
                              <rect width="5" height="5" x="16" y="3" rx="1" />
                              <rect width="5" height="5" x="3" y="16" rx="1" />
                              <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
                              <path d="M21 21v.01" />
                              <path d="M12 7v3a2 2 0 0 1-2 2H7" />
                              <path d="M3 12h.01" />
                              <path d="M12 3h.01" />
                              <path d="M12 16v.01" />
                              <path d="M16 12h1" />
                              <path d="M21 12v.01" />
                              <path d="M12 21v-1" />
                            </svg>
                          </button>
                        )}

                        {/* Teacher: Delete Button in Top Controls */}
                        {isTeacher && (
                          <button
                            type="button"
                            title="Delete Event"
                            onClick={() => setDeleteConfirmationEvent(event)}
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-transparent text-neutral-400 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-900/40 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                          >
                            <svg
                              className="size-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Title & Description with Consistent Heights */}
                    <div className="mt-4">
                      <h3
                        className={`line-clamp-1 font-['Outfit'] text-lg font-bold transition-colors ${isActive
                            ? "text-[#26231F] group-hover:text-black dark:text-[#F5F1E8] dark:group-hover:text-white"
                            : "text-red-950/70 dark:text-red-200/80"
                          }`}
                      >
                        {event?.event_name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 h-10 text-xs leading-relaxed text-[#776B5A] sm:text-sm dark:text-[#A99A85]">
                        {event?.description}
                      </p>
                    </div>

                    {/* Meta Details 2x2 Grid */}
                    <div
                      className={`mt-4 rounded-xl border p-3.5 ${isActive
                          ? "border-[#F2EBDD] bg-[#FAF8F5] dark:border-[#382E22] dark:bg-[#1A1917]"
                          : "border-red-200/50 bg-red-50/40 dark:border-red-950/50 dark:bg-red-950/20"
                        }`}
                    >
                      <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                        <div>
                          <p className="font-medium tracking-wide text-[#948B7D] uppercase dark:text-[#807567]">
                            Date
                          </p>
                          <p className="mt-0.5 font-semibold text-[#26231F] dark:text-[#E8E2D5]">
                            {formattedDate}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium tracking-wide text-[#948B7D] uppercase dark:text-[#807567]">
                            Time
                          </p>
                          <p className="mt-0.5 font-semibold text-[#26231F] dark:text-[#E8E2D5]">
                            {event?.event_time || "TBA"}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium tracking-wide text-[#948B7D] uppercase dark:text-[#807567]">
                            Category
                          </p>
                          <p className="mt-0.5 font-semibold text-[#26231F] dark:text-[#E8E2D5]">
                            {event?.category || "Open"}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium tracking-wide text-[#948B7D] uppercase dark:text-[#807567]">
                            Format
                          </p>
                          <p className="mt-0.5 font-semibold capitalize text-[#26231F] dark:text-[#E8E2D5]">
                            {isIndividual
                              ? "Individual Sport"
                              : "Team Tournament"}
                          </p>
                        </div>
                        <div
                          className={`col-span-2 border-t pt-2.5 ${isActive
                              ? "border-[#EFE9DF] dark:border-[#2C241B]"
                              : "border-red-200/40 dark:border-red-950/40"
                            }`}
                        >
                          <p className="font-medium tracking-wide text-[#948B7D] uppercase dark:text-[#807567]">
                            Venue
                          </p>
                          <p className="mt-0.5 truncate font-semibold text-[#26231F] dark:text-[#E8E2D5]">
                            {event?.venue || "Campus Sports Ground"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Participation Limits & Live Indicator */}
                    <div
                      className={`mt-3 flex items-center justify-between rounded-lg px-3 py-2 text-xs ${isActive
                          ? "bg-[#F2EBDD]/60 text-[#776B5A] dark:bg-[#292622]/60 dark:text-[#A99A85]"
                          : "bg-red-100/50 text-red-700 dark:bg-red-950/30 dark:text-red-400"
                        }`}
                    >
                      <span className="font-medium">
                        {isIndividual
                          ? `Participants Limit: ${event?.event_type?.max_participants ?? "N/A"}`
                          : `Teams: ${event?.event_type?.max_teams ?? "N/A"} (${event?.event_type?.max_members ?? "N/A"} members/team)`}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold capitalize ${isActive
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-red-600 dark:text-red-400"
                          }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${isActive
                              ? "bg-emerald-500 animate-pulse"
                              : "bg-red-500"
                            }`}
                        />
                        {event?.status || "active"}
                      </span>
                    </div>
                  </div>

                  {/* Card Bottom Actions */}
                  {(canRegister || isManager) && (
                    <div className="mt-5 flex items-center gap-2 border-t border-[#EFE9DF] pt-4 dark:border-[#332E29]">
                      {/* Manager: QR Code Trigger */}
                      {isManager && (
                        <button
                          type="button"
                          disabled={!isActive}
                          title={
                            isActive ? "View Event QR" : "Event is inactive"
                          }
                          onClick={() => handleOpenQrModal(event)}
                          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#E5D7C2] bg-[#FAF8F5] text-[#5C5346] shadow-2xs transition-colors hover:border-[#D6B477] hover:bg-white hover:text-[#26231F] dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477] dark:hover:bg-[#332E29] dark:hover:text-[#F5F1E8] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <svg
                            className="size-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect width="5" height="5" x="3" y="3" rx="1" />
                            <rect width="5" height="5" x="16" y="3" rx="1" />
                            <rect width="5" height="5" x="3" y="16" rx="1" />
                            <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
                            <path d="M21 21v.01" />
                            <path d="M12 7v3a2 2 0 0 1-2 2H7" />
                            <path d="M3 12h.01" />
                            <path d="M12 3h.01" />
                            <path d="M12 16v.01" />
                            <path d="M16 12h1" />
                            <path d="M21 12v.01" />
                            <path d="M12 21v-1" />
                          </svg>
                        </button>
                      )}

                      {/* Register Button: Same style & gradient as Create Event */}
                      {canRegister && (
                        <button
                          type="button"
                          disabled={!isActive}
                          onClick={() => {
                            if (!isActive) return;
                            handleEventRegisteration(event);
                          }}
                          className={`inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold whitespace-nowrap shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C69B38] focus-visible:ring-offset-2 motion-reduce:transition-none dark:focus-visible:ring-offset-[#171717] ${isActive
                              ? "bg-linear-to-r from-[#EBCB72] to-[#C69B38] text-[#211A0D] hover:brightness-95 active:scale-98 cursor-pointer"
                              : "border border-neutral-200 bg-neutral-200/70 text-neutral-400 cursor-not-allowed dark:border-neutral-800 dark:bg-neutral-800/60 dark:text-neutral-500 shadow-none"
                            }`}
                        >
                          <svg
                            className="size-4 shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <circle cx="12" cy="12" r="9" />
                            <line x1="12" y1="8" x2="12" y2="16" />
                            <line x1="8" y1="12" x2="16" y2="12" />
                          </svg>
                          <span>
                            {isActive ? "Register Now" : "Registration Closed"}
                          </span>
                        </button>
                      )}

                      {/* Manager: Delete Button to the RIGHT of Register button */}
                      {isManager && (
                        <button
                          type="button"
                          title="Delete Event"
                          onClick={() => setDeleteConfirmationEvent(event)}
                          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50/60 text-rose-600 shadow-2xs transition-colors hover:border-rose-300 hover:bg-rose-100/70 hover:text-rose-700 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <svg
                            className="size-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Empty State - Modern & Well-Designed */
          <div className="relative overflow-hidden rounded-3xl border border-[#E5D7C2] bg-gradient-to-b from-[#FAF8F5] to-white p-8 sm:p-12 text-center shadow-xs dark:border-[#493A29] dark:from-[#201F1D] dark:to-[#171614]">
            {/* Ambient background blur */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -z-0 size-72 -translate-x-1/2 rounded-full bg-[#D6B477]/10 blur-3xl dark:bg-[#D6B477]/5" />

            <div className="relative z-10 mx-auto max-w-md">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-[#E5D7C2] bg-[#F2EBDD] text-[#825329] shadow-xs dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477]">
                <svg
                  className="size-8"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6.75 3v2.25M17.25 3v2.253M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
                  />
                </svg>
              </div>

              <h4 className="mt-5 font-['Outfit'] text-xl font-bold tracking-tight text-[#26231F] dark:text-[#F5F1E8]">
                No Active Sports Events
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#776B5A] dark:text-[#A99A85]">
                There are currently no tournaments or trials scheduled for
                participation. Check back soon or refresh the directory to see
                new entries.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={getEvents}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E5D7C2] bg-white px-4 py-2.5 text-xs font-semibold text-[#26231F] shadow-2xs transition-all hover:border-[#D6B477] hover:bg-[#FAF8F5] active:scale-95 dark:border-[#493A29] dark:bg-[#201F1D] dark:text-[#F5F1E8] dark:hover:bg-[#292622]"
                >
                  <svg
                    className="size-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                    />
                  </svg>
                  <span>Refresh Events</span>
                </button>

                {(user?.role?.toLowerCase() === "manager" ||
                  user?.role?.toLowerCase() === "teacher") && (
                    <button
                      type="button"
                      onClick={() => navigate("/portal/events/create")}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#26231F] px-4 py-2.5 text-xs font-bold text-[#F5F1E8] shadow-xs transition-all hover:bg-black active:scale-95 dark:bg-[#F5F1E8] dark:text-[#26231F] dark:hover:bg-white"
                    >
                      <svg
                        className="size-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 4.5v15m7.5-7.5h-15"
                        />
                      </svg>
                      <span>Create Event</span>
                    </button>
                  )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* QR Code Popup Component */}
      <ORPopup
        isOpen={isQrModalOpen}
        onClose={() => {
          setIsQrModalOpen(false);
          setSelectedQrEvent(null);
        }}
        selectedQrEventDetails={selectedQrEvent}
      />

      {/* Delete Confirmation Dialog from common/CustomDialog */}
      <CustomDialog
        isOpen={Boolean(deleteConfirmationEvent)}
        onClose={() => {
          if (!isDeleting) setDeleteConfirmationEvent(null);
        }}
        variant="danger"
        title="Delete Event"
        description={`Are you sure you want to delete "${deleteConfirmationEvent?.event_name}"? This action cannot be undone.`}
        confirmText="Delete Event"
        cancelText="Cancel"
        showCancel={true}
        isLoading={isDeleting}
        onConfirm={() => handleDeleteEvent(deleteConfirmationEvent)}
      />
    </div>
  );
}
