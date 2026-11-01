/**
 * @fileoverview App Toast Notification System
 *
 * Designed in collaboration with Senior Front-End, Web Design, and UI/UX Engineers.
 * - Provides clean theme-aware toast helper methods (success, error, info, warning).
 * - Pre-configured ToastContainer with zero-delay dark/light mode alignment.
 * - Glassmorphic, modern rounded container styles matching the SportSync/AreNova design system.
 */

import { toast as reactToast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "../context/ThemeContext";

/**
 * Standardized custom toast helper object.
 * Can be imported anywhere: `import { appToast } from "@/common/AppToast";`
 */
export const appToast = {
  success: (message, options = {}) => {
    return reactToast.success(message, {
      autoClose: 3500,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      ...options,
    });
  },

  error: (message, options = {}) => {
    return reactToast.error(message, {
      autoClose: 4500,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      ...options,
    });
  },

  info: (message, options = {}) => {
    return reactToast.info(message, {
      autoClose: 3500,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      ...options,
    });
  },

  warning: (message, options = {}) => {
    return reactToast.warning(message, {
      autoClose: 4000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      ...options,
    });
  },

  dismiss: reactToast.dismiss,
};

/**
 * Reusable Theme-Aware ToastContainer Component
 * Mounted at the application root (App.jsx).
 */
export function AppToastContainer() {
  const { darkMode } = useTheme();

  return (
    <ToastContainer
      theme={darkMode ? "dark" : "light"}
      position="top-right"
      autoClose={3500}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      style={{
        top: "5.5rem", // Clears the floating top header (h-16 + top-4)
        right: "1.5rem",
        zIndex: 9999,
      }}
      toastClassName={() =>
        `relative flex items-center px-4 py-3.5 min-h-[58px] max-w-sm rounded-2xl justify-between overflow-hidden cursor-pointer mb-3 border text-sm font-semibold shadow-2xl backdrop-blur-xl transition-none ${
          darkMode
            ? "bg-[#0b1528]/95 text-white border-white/10 shadow-black/60"
            : "bg-white/95 text-slate-900 border-slate-200/90 shadow-slate-300/60"
        }`
      }
      bodyClassName={() => "flex items-center gap-2.5 p-0 m-0 text-sm font-semibold leading-snug"}
    />
  );
}

export default appToast;

