import { useState, useEffect, useRef, useCallback } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { useAuth } from "../../../../context/AuthContext";
import { useTheme } from "../../../../context/ThemeContext";
import {
  CameraIcon,
  StopCameraIcon,
  UserRegisterIcon,
  CheckCircleVerifyIcon,
  CheckmarkSuccessIcon,
  CloseIcon,
  QrScanCodeIcon,
  AlertCircleIcon,
} from "../../../../icons/Portal/EventsIcons";

/**
 * QRScannerPage
 * 
 * Elegant, mobile-first on-field sports scanning terminal designed for:
 * 1. Students: Focused, full-width / centered scanning card with viewfinder target, instant visual feedback, and quick guidance.
 * 2. Staff (Admin / Teacher / Manager): Mode-toggleable header with optional scan log drawer for multi-athlete attendance checks.
 */
export default function QRScannerPage() {
  const { user } = useAuth();
  const { darkMode } = useTheme();

  // Role permissions
  const role = user?.role?.toLowerCase();
  const isStudent = role === "student";
  const canAccessAttendance = role === "manager" || role === "teacher" || role === "admin";

  // Scanner Mode: "register" (all roles) | "attendance" (staff/admin)
  const [mode, setMode] = useState("register");

  // Camera & Scanner State
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [lastScannedResult, setLastScannedResult] = useState(null);

  const html5QrCodeRef = useRef(null);
  const scannerContainerId = "arenova-qr-reader";

  // Stop scanner safely
  const stopScanner = useCallback(async () => {
    if (html5QrCodeRef.current) {
      try {
        if (html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
        await html5QrCodeRef.current.clear();
      } catch (err) {
        console.error("Error stopping scanner:", err);
      } finally {
        html5QrCodeRef.current = null;
        setIsScanning(false);
      }
    }
  }, []);

  // Handle successful scan
  const handleScanSuccess = useCallback((decodedText) => {
    try {
      let parsedPayload = null;
      try {
        parsedPayload = JSON.parse(decodedText);
      } catch {
        parsedPayload = { raw: decodedText };
      }

      const scanEntry = {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        mode,
        payload: parsedPayload,
      };

      setLastScannedResult(scanEntry);
    } catch (err) {
      console.error("Scan processing error:", err);
    }
  }, [mode]);

  // Start camera scanner
  const startScanner = useCallback(async () => {
    setCameraError(null);
    setLastScannedResult(null);
    try {
      await stopScanner();

      const html5QrCode = new Html5Qrcode(scannerContainerId);
      html5QrCodeRef.current = html5QrCode;

      const cameras = await Html5Qrcode.getCameras();
      if (!cameras || cameras.length === 0) {
        setCameraError("No cameras detected on this device. Please connect a camera or check device permissions.");
        return;
      }

      const config = {
        fps: 15,
        aspectRatio: 1.0,
      };

      // Prioritize environment (rear) camera on phones
      await html5QrCode.start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          handleScanSuccess(decodedText);
        },
        () => {
          // ignore intermediate frames
        }
      );

      setIsScanning(true);
    } catch (err) {
      console.error("Failed to start camera scanner:", err);
      setCameraError(
        err?.message || "Camera access was denied or is unavailable. Please grant camera permission in your browser."
      );
      setIsScanning(false);
    }
  }, [handleScanSuccess, stopScanner]);

  // Clean up scanner on unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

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
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Camera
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

        {/* Staff-only Segmented Pill Switcher (Modern UX with Icons & Badges) */}
        {canAccessAttendance && (
          <div className="relative inline-flex items-center rounded-full border border-[#D8CCBD]/80 bg-[#ECE4D8]/50 p-1 shadow-inner dark:border-[#C18A49]/30 dark:bg-[#191715] shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setLastScannedResult(null);
              }}
              className={`relative z-10 flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition-all duration-200 cursor-pointer ${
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
                setLastScannedResult(null);
              }}
              className={`relative z-10 flex items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition-all duration-200 cursor-pointer ${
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

      {/* ── Main Viewport Layout (Centered, Balanced & Premium) ── */}
      <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
        {/* Scanner Card Container */}
        <div className="relative rounded-3xl border border-[#D8CCBD]/80 bg-white p-5 sm:p-7 shadow-[0_4px_24px_rgba(41,37,34,0.04)] transition-all dark:border-[#C18A49]/20 dark:bg-[#202020]">
          {/* Top Bar: Feed Status & Start/Stop CTA */}
          <div className="flex items-center justify-between pb-4 border-b border-[#D8CCBD]/40 dark:border-white/5">
            <div className="flex items-center gap-2.5">
              <span
                className={`size-2.5 rounded-full ${
                  isScanning ? "bg-emerald-500 animate-pulse" : "bg-stone-400"
                }`}
              />
              <div>
                <span className="font-['Outfit'] font-bold text-sm text-[#171717] dark:text-[#F9F6F0] block leading-tight">
                  {isScanning ? "Camera Active" : "Camera Idle"}
                </span>
                <span className="text-[10px] text-[#8E8271] block">
                  {isScanning ? "Align QR inside the box" : "Ready to activate feed"}
                </span>
              </div>
            </div>

            {/* Action CTA Button: Fixed invariant width (w-38) so zero layout shift occurs */}
            {!isScanning ? (
              <button
                type="button"
                onClick={startScanner}
                className="w-38 h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-[#825329] text-xs font-bold text-white shadow-sm hover:bg-[#6c4320] dark:bg-[#C18A49] dark:text-[#171717] dark:hover:bg-[#d69c57] transition-all cursor-pointer active:scale-98"
              >
                <CameraIcon className="size-4 shrink-0" />
                <span>Activate Camera</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopScanner}
                className="w-38 h-10 inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-bold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300 transition-all cursor-pointer active:scale-98"
              >
                <StopCameraIcon className="size-4 shrink-0" />
                <span>Turn Off</span>
              </button>
            )}
          </div>

          {/* Camera Viewport Canvas: 1:1 Perfect Square matching Viewfinder */}
          <div className="relative mt-5 flex aspect-square w-full max-w-115 mx-auto flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-[#D8CCBD] bg-[#F9F6F0] dark:border-[#C18A49]/30 dark:bg-[#171513] shadow-inner">
            {/* HTML5 QR Container: Full square coverage */}
            <div
              id={scannerContainerId}
              className="size-full overflow-hidden [&_video]:size-full [&_video]:object-cover [&_canvas]:hidden"
            />

            {/* Custom Viewfinder Corner Brackets Overlay */}
            {isScanning && (
              <div className="pointer-events-none absolute inset-6 sm:inset-8">
                {/* 4 Corner Markers */}
                <div className="absolute top-0 left-0 size-8 border-t-3 border-l-3 border-[#C18A49] dark:border-[#E9C99B] rounded-tl-lg" />
                <div className="absolute top-0 right-0 size-8 border-t-3 border-r-3 border-[#C18A49] dark:border-[#E9C99B] rounded-tr-lg" />
                <div className="absolute bottom-0 left-0 size-8 border-b-3 border-l-3 border-[#C18A49] dark:border-[#E9C99B] rounded-bl-lg" />
                <div className="absolute bottom-0 right-0 size-8 border-b-3 border-r-3 border-[#C18A49] dark:border-[#E9C99B] rounded-br-lg" />

                {/* Subtle Radar Scanner Line */}
                <div className="absolute inset-x-2 top-0 h-0.5 bg-linear-to-r from-transparent via-[#C18A49] to-transparent dark:via-[#E9C99B] animate-pulse" />
              </div>
            )}

            {/* Idle State Experience */}
            {!isScanning && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <div className="flex size-16 items-center justify-center rounded-2xl border border-[#D8CCBD] bg-white shadow-xs dark:border-[#C18A49]/30 dark:bg-[#202020]">
                  <QrScanCodeIcon className="size-8 text-[#825329] dark:text-[#E9C99B]" />
                </div>
                <h3 className="mt-4 font-['Outfit'] font-black text-lg text-[#171717] dark:text-[#F9F6F0]">
                  Camera Ready
                </h3>
                <p className="mt-1.5 max-w-sm text-xs font-medium text-[#8E8271] leading-relaxed">
                  Tap &ldquo;Activate Camera&rdquo; to scan venue event passes. Your device camera will open automatically.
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

          {/* Instant Scan Feedback Toast (Displays cleanly when scan occurs) */}
          {lastScannedResult && (
            <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-50/80 p-4 shadow-sm dark:border-emerald-500/20 dark:bg-emerald-950/30 transition-all">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-xs">
                    <CheckmarkSuccessIcon className="size-4" />
                  </div>
                  <div>
                    <h4 className="font-['Outfit'] font-bold text-sm text-emerald-900 dark:text-emerald-300">
                      QR Code Captured Successfully
                    </h4>
                    <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                      {lastScannedResult.payload?.event_name || lastScannedResult.payload?.action || "Event Pass"} · {lastScannedResult.timestamp}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setLastScannedResult(null)}
                  className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300 transition-colors cursor-pointer"
                  title="Dismiss"
                >
                  <CloseIcon className="size-4" />
                </button>
              </div>

              {/* Payload Details for Staff Only */}
              {!isStudent && (
                <div className="mt-3 pt-3 border-t border-emerald-500/20 space-y-1 font-mono text-[11px]">
                  {Object.entries(lastScannedResult.payload || {}).map(([key, value]) => (
                    <div key={key} className="flex justify-between gap-2">
                      <span className="text-[#8E8271] uppercase text-[10px]">{key}:</span>
                      <span className="font-semibold text-emerald-900 dark:text-emerald-200 truncate max-w-[70%]">
                        {typeof value === "object" ? JSON.stringify(value) : String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Quick Guidance Instructions */}
          <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-[#D8CCBD]/60 bg-[#F9F6F0] p-3.5 text-xs text-[#8E8271] dark:border-[#C18A49]/20 dark:bg-[#1A1815]">
            <AlertCircleIcon className="size-4 shrink-0 text-[#825329] dark:text-[#E9C99B]" />
            <span className="leading-relaxed">
              {isStudent
                ? "Align your camera with the on-screen tournament QR pass. You will receive immediate registration confirmation."
                : "Position the athlete identity pass or tournament registration code directly within the illuminated frame."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
