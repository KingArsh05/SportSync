import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useAuth } from "../../../../context/AuthContext";
import { useTheme } from "../../../../context/ThemeContext";
import { appToast } from "../../../../common/AppToast";
import ProfileIncompletePrompt from "../../../../common/ProfileIncompletePrompt";
import FormSelect from "../../../../common/FormControls/FormSelect";
import {
  CameraIcon,
  StopCameraIcon,
  UserRegisterIcon,
  CheckCircleVerifyIcon,
  QrScanCodeIcon,
  AlertCircleIcon,
} from "../../../../icons/Portal/EventsIcons";
import axios from "axios";

const roleAccessPoints = (role) => {
  if (role === "manager") return 4;
  if (role === "teacher") return 3;
  if (role === "admin") return 2;
  if (role === "student") return 1;
  return 0;
};

const SCANNER_CONTAINER_ID = "sportsync-qr-reader";
const API_URL = import.meta.env.VITE_API_URL;

export default function QRScannerPage() {
  const { user } = useAuth();
  const { darkMode } = useTheme();

  const isStudent = roleAccessPoints(user?.role) === 1;
  const canAccessAttendance = roleAccessPoints(user?.role) >= 2;
  const isProfileComplete = Boolean(
    user?.is_profile_complete ??
    user?.is_profile_completed ??
    user?.is_athlete_profile_details_exists,
  );
  const isProvisional = Boolean(
    user?.profile_details?.is_provisional ?? user?.is_provisional,
  );
  const provisionalExpiresAt =
    user?.profile_details?.provisional_expires_at ??
    user?.provisional_expires_at;
  const isProvisionalExpired = Boolean(
    isProvisional &&
    (!provisionalExpiresAt ||
      Date.now() >= new Date(provisionalExpiresAt).getTime()),
  );
  const isAccessBlocked = isStudent && !isProfileComplete;

  // Mode: "register" | "attendance"
  const [mode, setMode] = useState("register");
  const modeRef = useRef(mode);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Attendance Mode State: Event list, category filter, and selected event
  const [eventsList, setEventsList] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("All"); // "All" | "Male" | "Female" | "Both"
  const [selectedEventId, setSelectedEventId] = useState("");
  const selectedEventIdRef = useRef(selectedEventId);
  useEffect(() => {
    selectedEventIdRef.current = selectedEventId;
  }, [selectedEventId]);

  // Fetch events when user can access attendance mode
  useEffect(() => {
    if (!canAccessAttendance) return;
    let isCancelled = false;

    const fetchAllEvents = async () => {
      try {
        setLoadingEvents(true);
        const { data: response } = await axios.get(`${API_URL}/user/events`, {
          withCredentials: true,
        });
        if (!isCancelled && response?.data) {
          setEventsList(response.data);
        }
      } catch (err) {
        console.error("[QR Scanner] Failed to fetch events:", err);
      } finally {
        if (!isCancelled) setLoadingEvents(false);
      }
    };

    fetchAllEvents();
    return () => {
      isCancelled = true;
    };
  }, [canAccessAttendance]);

  // Filter events based on category filter
  const filteredEvents = useMemo(() => {
    if (selectedCategory === "All") return eventsList;
    return eventsList.filter((ev) => ev.category === selectedCategory);
  }, [eventsList, selectedCategory]);

  // Options for custom FormSelect
  const eventSelectOptions = useMemo(() => {
    return filteredEvents.map((ev) => ({
      value: ev.event_id || ev._id,
      label: `${ev.event_name} (${ev.category} • ${ev.event_type?.type === "team" ? "Team" : "Solo"})`,
    }));
  }, [filteredEvents]);

  // Auto-clear or auto-select event if selected event is not in filtered list
  useEffect(() => {
    if (selectedEventId) {
      const exists = filteredEvents.some(
        (ev) => (ev.event_id || ev._id) === selectedEventId,
      );
      if (!exists) {
        setSelectedEventId("");
      }
    }
  }, [filteredEvents, selectedEventId]);

  // Scanner status: "idle" | "starting" | "scanning" | "stopping" | "error"
  const [status, setStatus] = useState("idle");
  const [isFeedReady, setIsFeedReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  // Synchronous lifecycle refs
  const html5QrCodeRef = useRef(null);
  const isTransitioningRef = useRef(false);
  const isMountedRef = useRef(true);
  const scanLockRef = useRef(false);
  const timeoutRef = useRef(null);

  // Stable scan handler
  const handleScanSuccess = useCallback(async (decodedText) => {
    if (scanLockRef.current) return;
    scanLockRef.current = true;

    try {
      const currentMode = modeRef.current;

      // ── 1. ATTENDANCE VERIFY MODE ──
      if (currentMode === "attendance") {
        const currentEventId = selectedEventIdRef.current;
        if (!currentEventId) {
          appToast.warning(
            "Please select an event above before scanning student attendance."
          );
          return;
        }

        // Student pass QR contains pure username or JSON payload
        let studentUsername = "";
        try {
          const parsed = JSON.parse(decodedText);
          studentUsername = parsed.username || parsed.raw || decodedText;
        } catch {
          studentUsername = decodedText;
        }

        if (typeof studentUsername === "string") {
          studentUsername = studentUsername.trim();
        }

        if (!studentUsername) {
          appToast.error("Invalid QR: Could not read student username.");
          return;
        }

        const { data } = await axios.post(
          `${API_URL}/admin/attendance/mark`,
          {
            event_id: currentEventId,
            username: studentUsername,
          },
          {
            withCredentials: true,
          }
        );

        const resData = data.data;
        const formattedStudentName =
          (resData?.username || studentUsername).charAt(0).toUpperCase() +
          (resData?.username || studentUsername).slice(1);
        const eventName = resData?.event_name || "Tournament Event";
        const isAlreadyMarked = Boolean(resData?.already_marked);

        if (isAlreadyMarked) {
          // Blue Toast for Already Marked
          appToast.info(
            <div className="flex flex-col gap-1 w-full pr-1 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold tracking-tight text-[#171717] dark:text-[#F5F1E8]">
                  Already Marked
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:bg-blue-500/25 dark:text-blue-300 border border-blue-500/30">
                  Present
                </span>
              </div>
              <div className="mt-0.5 space-y-0.5 text-[11px] leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-blue-600 dark:text-blue-400 w-16 shrink-0">
                    Student:
                  </span>
                  <span className="font-medium text-[#26231F] dark:text-[#EDE8DF] truncate">
                    {formattedStudentName}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-blue-600 dark:text-blue-400 w-16 shrink-0">
                    Event:
                  </span>
                  <span className="font-medium text-[#26231F] dark:text-[#EDE8DF] truncate">
                    {eventName}
                  </span>
                </div>
              </div>
            </div>
          );
        } else {
          // Success Toast for verified presence
          appToast.success(
            <div className="flex flex-col gap-1 w-full pr-1 text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold tracking-tight text-[#171717] dark:text-[#F5F1E8]">
                  Attendance Marked
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/25 dark:text-emerald-400 border border-emerald-500/30">
                  Verified Present
                </span>
              </div>
              <div className="mt-0.5 space-y-0.5 text-[11px] leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-[#C18A49] dark:text-[#E9C99B] w-16 shrink-0">
                    Student:
                  </span>
                  <span className="font-medium text-[#26231F] dark:text-[#EDE8DF] truncate">
                    {formattedStudentName}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-[#C18A49] dark:text-[#E9C99B] w-16 shrink-0">
                    Event:
                  </span>
                  <span className="font-medium text-[#26231F] dark:text-[#EDE8DF] truncate">
                    {eventName}
                  </span>
                </div>
              </div>
            </div>
          );
        }
        return;
      }

      // ── 2. REGISTRATION MODE ──
      let parsedPayload = null;
      try {
        parsedPayload = JSON.parse(decodedText);
      } catch {
        parsedPayload = { raw: decodedText };
      }

      const { data } = await axios.post(
        `${API_URL}/user/event/register/qr`,
        parsedPayload,
        {
          withCredentials: true,
        },
      );
      const rawUsername = data.data?.username || "Student";
      const formattedName =
        rawUsername.charAt(0).toUpperCase() + rawUsername.slice(1);
      const eventName = data.data?.event_name || "Tournament Event";
      const isTeamCaptain = data.data?.registration_type === "team-captain";
      const roleTitle =
        data.data?.role_title ||
        (isTeamCaptain ? "Team Captain" : "Participant");

      appToast.success(
        <div className="flex flex-col gap-1 w-full pr-1 text-left">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-bold tracking-tight text-[#171717] dark:text-[#F5F1E8]">
              {isTeamCaptain ? "Captain Registered" : "Registration Confirmed"}
            </span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                isTeamCaptain
                  ? "bg-[#C18A49]/15 text-[#C18A49] dark:bg-[#C18A49]/25 dark:text-[#E9C99B] border border-[#C18A49]/30"
                  : "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-500/20"
              }`}
            >
              {roleTitle}
            </span>
          </div>
          <div className="mt-0.5 space-y-0.5 text-[11px] leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#C18A49] dark:text-[#E9C99B] w-14 shrink-0">
                Student:
              </span>
              <span className="font-medium text-[#26231F] dark:text-[#EDE8DF] truncate">
                {formattedName}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#C18A49] dark:text-[#E9C99B] w-14 shrink-0">
                Event:
              </span>
              <span className="font-medium text-[#26231F] dark:text-[#EDE8DF] truncate">
                {eventName}
              </span>
            </div>
          </div>
        </div>,
      );
    } catch (err) {
      console.error("[QR Scanner] Scan payload processing error:", err);
      const status = err.response?.status;
      const errorMessage =
        err.response?.data?.message || "Failed to process scan";

      let errorTitle = "Action Failed";
      if (modeRef.current === "attendance") {
        errorTitle = "Attendance Verification Failed";
      } else {
        if (status === 409) {
          errorTitle = "Already Registered";
        } else if (status === 410) {
          errorTitle = "QR Code Expired";
        } else if (status === 400) {
          errorTitle = "Invalid QR Pass";
        }
      }

      appToast.error(
        <div className="flex flex-col gap-1 w-full pr-1 text-left">
          <span className="text-[13px] font-bold tracking-tight text-[#171717] dark:text-[#F5F1E8]">
            {errorTitle}
          </span>
          <div className="mt-0.5 text-[11px] leading-snug font-medium text-[#736B5E] dark:text-[#A89F91]">
            {errorMessage}
          </div>
        </div>,
      );
    } finally {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        scanLockRef.current = false;
      }, 1500);
    }
  }, []);

  // Stop Scanner
  const stopScanner = useCallback(async () => {
    if (isTransitioningRef.current || !html5QrCodeRef.current) return;
    isTransitioningRef.current = true;
    if (isMountedRef.current) {
      setStatus("stopping");
      setIsFeedReady(false);
    }

    const scanner = html5QrCodeRef.current;
    html5QrCodeRef.current = null;

    try {
      if (scanner.isScanning) {
        await scanner.stop();
      }
      await scanner.clear();
      if (isMountedRef.current) setStatus("idle");
    } catch (err) {
      console.error("[QR Scanner] Error stopping camera:", err);
      if (isMountedRef.current) {
        setCameraError(
          "Camera failed to stop cleanly. Please refresh the page if issues persist.",
        );
        setStatus("error");
      }
    } finally {
      isTransitioningRef.current = false;
    }
  }, []);

  // Start Scanner
  const startScanner = useCallback(async () => {
    if (isTransitioningRef.current || html5QrCodeRef.current) return;
    isTransitioningRef.current = true;

    if (isMountedRef.current) {
      setStatus("starting");
      setIsFeedReady(false);
      setCameraError(null);
    }

    try {
      const scanner = new Html5Qrcode(SCANNER_CONTAINER_ID);
      html5QrCodeRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 15, aspectRatio: 1.0 },
        handleScanSuccess,
        () => {}, // ignore non-decode frames
      );

      if (!isMountedRef.current) {
        if (scanner.isScanning) await scanner.stop();
        await scanner.clear();
        return;
      }

      const containerEl = document.getElementById(SCANNER_CONTAINER_ID);
      const videoEl = containerEl?.querySelector("video");

      if (videoEl && videoEl.readyState < 2) {
        await new Promise((resolve) => {
          let resolved = false;
          const onFrameReady = () => {
            if (!resolved) {
              resolved = true;
              videoEl.removeEventListener("loadeddata", onFrameReady);
              videoEl.removeEventListener("canplay", onFrameReady);
              videoEl.removeEventListener("playing", onFrameReady);
              resolve();
            }
          };
          videoEl.addEventListener("loadeddata", onFrameReady, { once: true });
          videoEl.addEventListener("canplay", onFrameReady, { once: true });
          videoEl.addEventListener("playing", onFrameReady, { once: true });
          setTimeout(onFrameReady, 400);
        });
      }

      if (isMountedRef.current) {
        setStatus("scanning");
        setIsFeedReady(true);
      }
    } catch (err) {
      console.error("[QR Scanner] Failed to start camera:", err);

      if (html5QrCodeRef.current) {
        try {
          await html5QrCodeRef.current.clear();
        } catch (cleanupErr) {
          console.warn(
            "[QR Scanner] Error clearing failed startup instance:",
            cleanupErr,
          );
        }
        html5QrCodeRef.current = null;
      }

      if (isMountedRef.current) {
        const msg = err?.message || String(err);
        if (
          msg.includes("Permission denied") ||
          err?.name === "NotAllowedError"
        ) {
          setCameraError(
            "Camera permission denied. Please allow camera access in your browser settings.",
          );
        } else if (
          msg.includes("No cameras detected") ||
          msg.includes("NotFoundError")
        ) {
          setCameraError(
            "No camera detected on this device. Please connect a camera or verify device permissions.",
          );
        } else {
          setCameraError(
            msg || "Failed to start camera. Please check camera permissions.",
          );
        }
        setIsFeedReady(false);
        setStatus("error");
      }
    } finally {
      isTransitioningRef.current = false;
    }
  }, [handleScanSuccess]);

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (html5QrCodeRef.current) {
        const scanner = html5QrCodeRef.current;
        html5QrCodeRef.current = null;
        if (scanner.isScanning) {
          scanner
            .stop()
            .catch(() => {})
            .finally(() => {
              scanner.clear().catch(() => {});
            });
        } else {
          scanner.clear().catch(() => {});
        }
      }
    };
  }, []);

  const isBusy = status === "starting" || status === "stopping";
  const isScanningOrStopping = status === "scanning" || status === "stopping";

  return (
    <div className="w-full min-h-[calc(100vh-140px)] flex flex-col gap-6 pb-12">
      {/* ── Page Header matching ARENOVA Warm Editorial Standard ── */}
      <div
        className={`flex flex-col md:flex-row md:items-center justify-between gap-5 border-b pb-6 ${
          darkMode ? "border-[#C18A49]/20" : "border-[#D8CCBD]/60"
        }`}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-['Outfit'] font-black text-2xl sm:text-3xl tracking-tight text-[#171717] dark:text-[#F9F6F0]">
              QR Scanner
            </h1>
            <span
              className={`rounded-full border px-3 py-0.5 text-xs font-bold ${
                darkMode
                  ? "border-[#C18A49]/30 bg-[#C18A49]/10 text-[#E9C99B]"
                  : "border-[#D8CCBD] bg-[#ECE4D8]/60 text-[#825329]"
              }`}
            >
              {isStudent
                ? "Student Registration"
                : mode === "register"
                  ? "Event Registration Mode"
                  : "Attendance Check-In Mode"}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              <span
                className={`size-1.5 rounded-full ${
                  isScanningOrStopping
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-stone-400"
                }`}
              />
              {isScanningOrStopping ? "Live Camera" : "Camera Idle"}
            </span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#8E8271]">
            {isStudent
              ? "Scan the official event QR pass projected at the venue to register for solo sports or as team captain."
              : mode === "register"
                ? "Scan published tournament QR passes to test registration capture."
                : "Verify athlete physical presence and check-in rosters on the field."}
          </p>
        </div>

        {/* Staff-only Segmented Pill Switcher */}
        {canAccessAttendance && (
          <div className="relative inline-flex items-center rounded-full border border-[#D8CCBD]/80 bg-[#ECE4D8]/50 p-1 shadow-inner dark:border-[#C18A49]/30 dark:bg-[#191715] shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => {
                setMode("register");
              }}
              className={`relative z-10 flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-bold cursor-pointer ${
                mode === "register"
                  ? "bg-[#825329] text-white shadow-md dark:bg-[#C18A49] dark:text-[#171717]"
                  : "text-[#7B6E5F] hover:text-[#171717] dark:text-[#A69888] dark:hover:text-[#F9F6F0]"
              }`}
            >
              <UserRegisterIcon className="size-4 shrink-0" />
              <span>Event Register</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("attendance");
              }}
              className={`relative z-10 flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-bold cursor-pointer ${
                mode === "attendance"
                  ? "bg-[#825329] text-white shadow-md dark:bg-[#C18A49] dark:text-[#171717]"
                  : "text-[#7B6E5F] hover:text-[#171717] dark:text-[#A69888] dark:hover:text-[#F9F6F0]"
              }`}
            >
              <CheckCircleVerifyIcon className="size-4 shrink-0" />
              <span>Attendance Verify</span>
            </button>
          </div>
        )}
      </div>

      {/* ── Main Viewport Layout ── */}
      {isAccessBlocked ? (
        <div className="w-full flex-1 flex flex-col justify-center">
          <ProfileIncompletePrompt
            title={
              isProvisionalExpired
                ? "Provisional Account Expired"
                : "Complete Athlete Profile to Access Scanner"
            }
            description={
              isProvisionalExpired
                ? "Your provisional student access has expired. Please update and verify your official college email and complete your profile to continue using the QR scanner."
                : "Institutional regulations require all collegiate participants to register their department, course, and gender verification before scanning on-field event passes."
            }
            badgeText={
              isProvisionalExpired ? "Access Expired" : "Profile Incomplete"
            }
            isExpired={isProvisionalExpired}
            ctaText={
              isProvisionalExpired
                ? "Update Email & Complete Profile"
                : "Complete Profile to Unlock Scanner"
            }
          />
        </div>
      ) : (
        <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
          {/* Attendance Event Selection Panel (Visible only in Attendance Mode for Staff) */}
          {mode === "attendance" && canAccessAttendance && (
            <div className="rounded-3xl border border-[#D8CCBD]/80 bg-white p-5 sm:p-6 shadow-[0_4px_24px_rgba(41,37,34,0.04)] dark:border-[#C18A49]/20 dark:bg-[#202020] flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#D8CCBD]/40 dark:border-white/5">
                <div>
                  <h2 className="font-['Outfit'] font-bold text-base text-[#171717] dark:text-[#F9F6F0]">
                    Select Event for Attendance
                  </h2>
                  <p className="text-xs text-[#8E8271]">
                    Choose the target event before scanning student identification passes.
                  </p>
                </div>
                {selectedEventId && (
                  <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-500/20">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Target Locked
                  </span>
                )}
              </div>

              {/* 1. Category Filter Checks (All, Male, Female, Both) */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-[#4A4135] dark:text-[#D5CBBB]">
                  Filter by Category:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { key: "All", label: "All Categories" },
                    { key: "Male", label: "Male" },
                    { key: "Female", label: "Female" },
                    { key: "Both", label: "Both (Open)" },
                  ].map((cat) => {
                    const isSelected = selectedCategory === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setSelectedCategory(cat.key)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                          isSelected
                            ? "bg-[#825329] text-white shadow-xs dark:bg-[#C18A49] dark:text-[#171717]"
                            : "bg-[#ECE4D8]/50 text-[#7B6E5F] hover:bg-[#ECE4D8] dark:bg-white/5 dark:text-[#A69888] dark:hover:bg-white/10"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Custom FormSelect for Event */}
              <div className="flex flex-col gap-1">
                <FormSelect
                  id="attendance_event_select"
                  name="attendance_event_select"
                  label="Target Sports Event"
                  placeholder={
                    loadingEvents
                      ? "Loading active sports events..."
                      : eventSelectOptions.length === 0
                        ? "No events found in this category"
                        : "Choose event to mark attendance..."
                  }
                  options={eventSelectOptions}
                  value={selectedEventId}
                  onChange={(val) => setSelectedEventId(val)}
                  disabled={loadingEvents || eventSelectOptions.length === 0}
                />
              </div>

              {!selectedEventId && (
                <div className="flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-300">
                  <AlertCircleIcon className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>
                    Please select an event above. Scanning a student's QR will register their attendance specifically for the selected competition.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Camera Viewport Container */}
          <div className="relative rounded-3xl border border-[#D8CCBD]/80 bg-white p-5 sm:p-7 shadow-[0_4px_24px_rgba(41,37,34,0.04)] dark:border-[#C18A49]/20 dark:bg-[#202020]">
            {/* Top Bar: Feed Status & Action Button */}
            <div className="flex items-center justify-between pb-4 border-b border-[#D8CCBD]/40 dark:border-white/5">
              <div className="flex items-center gap-2.5">
                <span
                  className={`size-2.5 rounded-full ${
                    isScanningOrStopping
                      ? "bg-emerald-500 animate-pulse"
                      : "bg-stone-400"
                  }`}
                />
                <div>
                  <span className="font-['Outfit'] font-bold text-sm text-[#171717] dark:text-[#F9F6F0] block leading-tight">
                    {isScanningOrStopping
                      ? "Camera Active"
                      : status === "error"
                        ? "Camera Offline"
                        : "Camera Idle"}
                  </span>
                  <span className="text-[10px] text-[#8E8271] block">
                    {isScanningOrStopping
                      ? "Align QR inside the box"
                      : status === "error"
                        ? "Action required to activate"
                        : "Ready to activate feed"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={isScanningOrStopping ? stopScanner : startScanner}
                disabled={isBusy}
                className={`w-38 h-10 inline-flex items-center justify-center gap-2 rounded-xl text-xs font-bold cursor-pointer active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed ${
                  isScanningOrStopping
                    ? "border border-rose-500/30 bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                    : status === "error"
                      ? "bg-amber-600 text-white shadow-sm hover:bg-amber-700"
                      : "bg-[#825329] text-white shadow-sm hover:bg-[#6c4320] dark:bg-[#C18A49] dark:text-[#171717] dark:hover:bg-[#d69c57]"
                }`}
              >
                {isScanningOrStopping ? (
                  <>
                    <StopCameraIcon className="size-4 shrink-0" />
                    <span>Turn Off</span>
                  </>
                ) : (
                  <>
                    <CameraIcon className="size-4 shrink-0" />
                    <span>
                      {status === "error" ? "Retry Camera" : "Activate Camera"}
                    </span>
                  </>
                )}
              </button>
            </div>

            {/* Camera Viewport Canvas */}
            <div className="relative mt-5 flex aspect-square w-full max-w-115 mx-auto flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-[#D8CCBD] bg-[#F9F6F0] dark:border-[#C18A49]/30 dark:bg-[#171513] shadow-inner">
              <div
                id={SCANNER_CONTAINER_ID}
                className={`size-full overflow-hidden [&_video]:size-full [&_video]:object-cover [&_canvas]:hidden ${
                  isFeedReady ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* Viewfinder Corners */}
              {isFeedReady && (
                <div className="pointer-events-none absolute inset-6 sm:inset-8">
                  <div className="absolute top-0 left-0 size-8 border-t-3 border-l-3 border-[#C18A49] dark:border-[#E9C99B] rounded-tl-lg" />
                  <div className="absolute top-0 right-0 size-8 border-t-3 border-r-3 border-[#C18A49] dark:border-[#E9C99B] rounded-tr-lg" />
                  <div className="absolute bottom-0 left-0 size-8 border-b-3 border-l-3 border-[#C18A49] dark:border-[#E9C99B] rounded-bl-lg" />
                  <div className="absolute bottom-0 right-0 size-8 border-b-3 border-r-3 border-[#C18A49] dark:border-[#E9C99B] rounded-br-lg" />
                  <div className="absolute inset-x-2 top-0 h-0.5 bg-linear-to-r from-transparent via-[#C18A49] to-transparent dark:via-[#E9C99B] animate-pulse" />
                </div>
              )}

              {/* Busy State */}
              {isBusy && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#F9F6F0]/90 dark:bg-[#171513]/90 backdrop-blur-xs">
                  <div className="size-10 rounded-full border-3 border-[#825329] dark:border-[#C18A49] border-t-transparent animate-spin" />
                  <span className="mt-3 text-xs font-bold text-[#171717] dark:text-[#F9F6F0] tracking-wide">
                    {status === "starting"
                      ? "Initializing Camera Feed..."
                      : "Releasing Camera Hardware..."}
                  </span>
                </div>
              )}

              {/* Idle State */}
              {!isFeedReady && !isBusy && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#F9F6F0] dark:bg-[#171513]">
                  <div className="flex size-16 items-center justify-center rounded-2xl border border-[#D8CCBD] bg-white shadow-xs dark:border-[#C18A49]/30 dark:bg-[#202020]">
                    <QrScanCodeIcon className="size-8 text-[#825329] dark:text-[#E9C99B]" />
                  </div>
                  <h3 className="mt-4 font-['Outfit'] font-black text-lg text-[#171717] dark:text-[#F9F6F0]">
                    {status === "error"
                      ? "Camera Setup Required"
                      : "Camera Ready"}
                  </h3>
                  <p className="mt-1.5 max-w-sm text-xs font-medium text-[#8E8271] leading-relaxed">
                    {status === "error"
                      ? "Camera activation encountered an issue. Review the alert below and click Retry."
                      : "Tap 'Activate Camera' to scan venue event passes. Your device camera will open automatically."}
                  </p>
                </div>
              )}

              {/* Error Message Card */}
              {cameraError && (
                <div className="absolute bottom-3 inset-x-3 rounded-xl border border-rose-500/30 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700 shadow-sm dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300">
                  <div className="flex items-center gap-2.5">
                    <AlertCircleIcon className="size-4 shrink-0 text-rose-600" />
                    <span>{cameraError}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Guidance Instructions */}
            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-[#D8CCBD]/60 bg-[#F9F6F0] p-3.5 text-xs text-[#8E8271] dark:border-[#C18A49]/20 dark:bg-[#1A1815]">
              <AlertCircleIcon className="size-4 shrink-0 text-[#825329] dark:text-[#E9C99B]" />
              <span className="leading-relaxed">
                {isStudent
                  ? "Align your camera with the on-screen tournament QR pass. You will receive immediate registration confirmation."
                  : mode === "attendance"
                    ? "Position the athlete attendance pass directly in view. Presence will be recorded under the selected competition."
                    : "Position the athlete identity pass or tournament registration code directly within the illuminated frame."}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
