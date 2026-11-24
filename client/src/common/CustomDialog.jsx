import { useEffect } from "react";
import { useTheme } from "../context/ThemeContext";

/**
 * Icons suited for each dialog variant
 */
function InfoIcon({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function SuccessIcon({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function WarningIcon({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
      />
    </svg>
  );
}

function DangerIcon({ className = "w-6 h-6" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function CloseIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

/**
 * CustomDialog - Reusable AreNova Glassmorphism Modal Dialog
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Visibility toggle
 * @param {Function} props.onClose - Close handler
 * @param {"info"|"success"|"warning"|"danger"} [props.variant="info"] - Visual style theme
 * @param {string} props.title - Dialog heading
 * @param {React.ReactNode} [props.description] - Main text or description
 * @param {string} [props.confirmText="Confirm"] - Text for positive action button
 * @param {string} [props.cancelText="Cancel"] - Text for negative / close action button
 * @param {Function} [props.onConfirm] - Confirm button click handler
 * @param {boolean} [props.showCancel=false] - Show cancel button (for confirmations)
 * @param {React.ReactNode} [props.children] - Optional custom body elements
 * @param {boolean} [props.isLoading=false] - Loading spinner state on confirm
 */
export default function CustomDialog({
  isOpen,
  onClose,
  variant = "info",
  title,
  description,
  confirmText = "Got it",
  cancelText = "Cancel",
  onConfirm,
  showCancel = false,
  children,
  isLoading = false,
}) {
  const { darkMode } = useTheme();

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Visual style tokens mapped by variant
  const variantStyles = {
    info: {
      badgeBg: darkMode
        ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/30"
        : "bg-cyan-50 text-cyan-600 border-cyan-200",
      glowColor: "rgba(6, 182, 212, 0.25)",
      btnBg:
        "bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 shadow-[0_4px_20px_rgba(6,182,212,0.35)] text-white",
      Icon: InfoIcon,
    },
    success: {
      badgeBg: darkMode
        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
        : "bg-emerald-50 text-emerald-600 border-emerald-200",
      glowColor: "rgba(16, 185, 129, 0.25)",
      btnBg:
        "bg-linear-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-[0_4px_20px_rgba(16,185,129,0.35)] text-white",
      Icon: SuccessIcon,
    },
    warning: {
      badgeBg: darkMode
        ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
        : "bg-amber-50 text-amber-600 border-amber-200",
      glowColor: "rgba(245, 158, 11, 0.25)",
      btnBg:
        "bg-linear-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 shadow-[0_4px_20px_rgba(245,158,11,0.35)] text-white",
      Icon: WarningIcon,
    },
    danger: {
      badgeBg: darkMode
        ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
        : "bg-rose-50 text-rose-600 border-rose-200",
      glowColor: "rgba(244, 63, 94, 0.25)",
      btnBg:
        "bg-linear-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 shadow-[0_4px_20px_rgba(244,63,94,0.35)] text-white",
      Icon: DangerIcon,
    },
  };

  const currentTheme = variantStyles[variant] || variantStyles.info;
  const CurrentIcon = currentTheme.Icon;

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    } else {
      onClose?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-dialog-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div
        className={`relative w-full max-w-md rounded-3xl p-6 sm:p-7 border transition-all duration-300 shadow-2xl z-10 overflow-hidden transform animate-scale-up ${
          darkMode
            ? "bg-[#081225]/95 border-slate-800/90 text-slate-100 shadow-[0_25px_60px_rgba(0,0,0,0.8)]"
            : "bg-white border-slate-100 text-slate-800 shadow-[0_20px_60px_rgba(0,0,0,0.12)]"
        }`}
        style={{
          boxShadow: darkMode
            ? `0 20px 50px rgba(0,0,0,0.8), 0 0 30px ${currentTheme.glowColor}`
            : `0 20px 40px rgba(0,0,0,0.1), 0 0 25px ${currentTheme.glowColor}`,
        }}
      >
        {/* Top Accent linear Bar */}
        <div
          className={`absolute top-0 left-0 right-0 h-1.5 ${
            variant === "danger"
              ? "bg-linear-to-r from-rose-500 via-red-500 to-orange-500"
              : variant === "warning"
                ? "bg-linear-to-r from-amber-400 via-orange-500 to-yellow-500"
                : variant === "success"
                  ? "bg-linear-to-r from-emerald-400 via-teal-500 to-cyan-500"
                  : "bg-linear-to-r from-cyan-400 via-blue-500 to-indigo-500"
          }`}
        />

        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors ${
            darkMode
              ? "text-slate-400 hover:text-slate-100 hover:bg-slate-800/60"
              : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          }`}
          aria-label="Close dialog"
        >
          <CloseIcon />
        </button>

        {/* Header Content */}
        <div className="flex items-start gap-4 pt-1">
          {/* Variant Icon Badge */}
          <div
            className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 shadow-sm ${currentTheme.badgeBg}`}
          >
            <CurrentIcon className="w-6 h-6" />
          </div>

          <div className="flex-1 pr-4">
            <h3
              id="custom-dialog-title"
              className="text-lg font-bold tracking-tight text-inherit"
            >
              {title}
            </h3>

            {description && (
              <p
                className={`mt-1.5 text-sm leading-relaxed ${
                  darkMode ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Custom Body Slot */}
        {children && <div className="mt-4">{children}</div>}

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-3 pt-2">
          {showCancel && (
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl font-medium text-sm transition-colors duration-200 cursor-pointer ${
                darkMode
                  ? "bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
              }`}
            >
              {cancelText}
            </button>
          )}

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${currentTheme.btnBg} ${
              isLoading
                ? "opacity-70 cursor-not-allowed"
                : "hover:scale-[1.02] active:scale-[0.98]"
            }`}
          >
            {isLoading && (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
