import { useEffect, useState } from "react";
import { generateQr } from "../../../../common/generateOR";
import { useTheme } from "../../../../context/ThemeContext";

/**
 * ORPopup (QR Code Attendance & Registration Modal)
 * 
 * Displays an encrypted/time-window attendance QR modal with frosted glass backdrop,
 * real-time QR generation matching dark/light mode tokens, and instructional guidelines.
 */
export default function ORPopup({ isOpen, onClose, payload, eventName, isTeam }) {
  const { darkMode } = useTheme();
  const [qrSrc, setQrSrc] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!isOpen || !payload) {
      return;
    }

    let isSubscribed = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsGenerating(true);

    generateQr(payload, { darkMode, width: 260, margin: 2 })
      .then((dataUrl) => {
        if (isSubscribed) {
          setQrSrc(dataUrl);
          setIsGenerating(false);
        }
      })
      .catch((err) => {
        console.error("Failed to generate QR in popup:", err);
        if (isSubscribed) {
          setIsGenerating(false);
        }
      });

    return () => {
      isSubscribed = false;
    };
  }, [isOpen, payload, darkMode]);

  // Handle escape key to close modal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* ── Frosted Backdrop with blur ── */}
      <div
        className="fixed inset-0 bg-stone-900/60 backdrop-blur-md transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* ── Modal Content Card (Equal Height & Responsive) ── */}
      <div className="relative w-full max-w-[360px] sm:max-w-md max-h-[92vh] overflow-y-auto rounded-3xl border border-[#D8CCBD]/80 bg-[#FDFBF7] p-5 sm:p-6 shadow-2xl transition-all dark:border-[#C18A49]/30 dark:bg-[#1C1917] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        {/* Close Button Top Right */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR Modal"
          className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full text-[#8E8271] hover:bg-[#ECE4D8]/70 hover:text-[#171717] dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white transition-colors cursor-pointer"
        >
          <svg
            className="size-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Modal Header (Fixed height content area for exact isometric alignment) */}
        <div className="text-center pr-7 pl-7 sm:px-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D8CCBD] bg-[#ECE4D8]/60 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#825329] dark:border-[#C18A49]/30 dark:bg-[#C18A49]/10 dark:text-[#E9C99B]">
            <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {isTeam ? "Team Captain Registration" : "Solo Event Registration"}
          </div>
          <h3
            id="qr-modal-title"
            className="mt-2 font-['Outfit'] font-black text-base sm:text-lg tracking-tight text-[#171717] dark:text-[#F9F6F0] line-clamp-1 h-6"
            title={eventName}
          >
            {eventName || "Sports Event QR"}
          </h3>
          <p className="mt-1 text-[11px] sm:text-xs font-medium text-[#8E8271] line-clamp-2 h-8 sm:h-9 flex items-center justify-center">
            {isTeam
              ? "Students scan this code on field to register as the official Team Leader / Captain."
              : "Students scan this code on field to instantly register for this athletic event."}
          </p>
        </div>

        {/* QR Code Canvas Card Container (Responsive size) */}
        <div className="mt-4 flex flex-col items-center justify-center">
          <div className="relative flex size-52 sm:size-60 items-center justify-center rounded-2xl border-2 border-dashed border-[#D8CCBD] bg-white p-2.5 sm:p-3 shadow-inner dark:border-[#C18A49]/40 dark:bg-[#141210]">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-2">
                <div className="size-8 rounded-full border-3 border-[#C18A49] border-t-transparent animate-spin" />
                <span className="text-[11px] font-semibold text-[#8E8271]">
                  Generating Secure QR...
                </span>
              </div>
            ) : qrSrc ? (
              <img
                src={qrSrc}
                alt="Event Attendance QR Code"
                className="size-full rounded-xl object-contain shadow-sm"
              />
            ) : (
              <span className="text-xs font-medium text-rose-500">
                Failed to render QR Code
              </span>
            )}
          </div>
        </div>

        {/* Instructional Box (Locked identical height for both solo and team events) */}
        <div className="mt-4 rounded-xl border border-[#D8CCBD]/60 bg-[#F9F6F0] p-3 text-left dark:border-[#C18A49]/20 dark:bg-[#202020] min-h-[70px] sm:min-h-[66px] flex items-center">
          <div className="flex items-start gap-2 w-full">
            <svg
              className="size-4 shrink-0 mt-0.5 text-[#825329] dark:text-[#E9C99B]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <div className="flex-1 text-[10px] sm:text-[11px] leading-relaxed text-[#8E8271]">
              {isTeam ? (
                <>
                  <strong className="font-semibold text-[#171717] dark:text-[#F9F6F0]">
                    Captain Registration:
                  </strong>{" "}
                  The student scanning this code registers as <strong>Team Leader</strong> and will add members from their portal.
                </>
              ) : (
                <>
                  <strong className="font-semibold text-[#171717] dark:text-[#F9F6F0]">
                    Solo Registration:
                  </strong>{" "}
                  The student scanning this code registers directly for solo trials with on-field physical verification.
                </>
              )}
            </div>
          </div>
        </div>

        {/* Actions Footer */}
        <div className="mt-5 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto inline-flex h-9 items-center justify-center rounded-xl bg-[#825329] px-6 text-xs font-bold text-white hover:bg-[#6c4320] dark:bg-[#C18A49] dark:text-[#171717] dark:hover:bg-[#d69c57] transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
