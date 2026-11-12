/**
 * @fileoverview App Toast Notification System
 *
 * Designed in collaboration with Senior Front-End, Web Design, and UI/UX Engineers.
 * - Provides clean theme-aware toast helper methods (success, error, info, warning).
 * - Pre-configured ToastContainer with zero-delay dark/light mode alignment.
 * - Compact, modern rounded container styles matching the SportSync/AreNova design system.
 */

import { toast as reactToast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "../context/ThemeContext";

/**
 * Standardized custom toast helper object.
 * Can be imported anywhere: `import { appToast } from "@/common/AppToast";`
 */
// eslint-disable-next-line react-refresh/only-export-components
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
        top: "5.5rem",
        right: "1.5rem",
        width: "360px",
        maxWidth: "calc(100vw - 2rem)",
        zIndex: 9999,
      }}
      toastClassName={() =>
        `relative flex items-center justify-between min-h-[50px] w-full pl-4 pr-10 py-3 mb-3 rounded-xl border text-[13px] font-semibold leading-[1.5] shadow-lg backdrop-blur-xl transition-none ${
          darkMode
            ? "!bg-[#24211E] !text-[#F5F1E8] !border-[#493A29] shadow-black/25"
            : "!bg-white !text-[#26231F] !border-[#E5D7C2] shadow-[#8C7C67]/15"
        }`
      }
      bodyClassName={() =>
        "flex flex-1 items-center gap-2.5 !p-0 !m-0 text-[13px] font-medium leading-[1.5]"
      }
      progressClassName="!h-[3px]"
    />
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export default appToast;
