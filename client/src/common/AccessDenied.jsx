import { useNavigate } from "react-router-dom";
import { ArrowLeft, RotateCcw, Shield, Lock, UserCheck } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { EmeraldSecurityShieldIcon } from "../icons/common/AccessDeniedIcons";

export default function AccessDenied({
  currentRole,
  requiredRoles = [],
  reason,
  onGoBack,
}) {
  const { darkMode } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();

  const activeRole = currentRole || user?.role || "User";
  const userDisplayRole =
    activeRole.charAt(0).toUpperCase() + activeRole.slice(1).toLowerCase();

  const metadataIconClass = `w-3.5 h-3.5 shrink-0 ${
    darkMode ? "text-slate-400" : "text-slate-600"
  }`;

  const handleGoBack = () => {
    if (onGoBack) {
      onGoBack();
      return;
    }
    // Safe fallback navigation: check history length, fallback to /portal
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate("/portal");
    }
  };

  return (
    <main
      role="main"
      aria-labelledby="access-restricted-title"
      className="w-full flex-1 flex items-center justify-center py-6 sm:py-10 px-3.5 sm:px-4"
    >
      {/* Background Ambient Security Lighting (Concentrated soft glow) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        {darkMode ? (
          <div className="w-[520px] h-[360px] rounded-full blur-[140px] bg-emerald-500/10 pointer-events-none" />
        ) : (
          <div className="w-[480px] h-[320px] rounded-full blur-[120px] bg-emerald-500/6 pointer-events-none" />
        )}
      </div>

      {/* Main Security Card (Max width: 560px) */}
      <div
        className={`relative w-full max-w-[560px] rounded-3xl p-6 sm:p-9 md:p-10 border shadow-2xl transition-none ${
          darkMode
            ? "bg-[#0b1629] border-[#1e293b] text-white shadow-[0_25px_60px_rgba(0,0,0,0.65),0_0_30px_rgba(16,185,129,0.06)]"
            : "bg-white border-[#e2e8f0] text-slate-900 shadow-[0_20px_50px_rgba(15,23,42,0.07)]"
        }`}
      >
        {/* 1. Prominent Restricted Access Status Badge */}
        <div className="flex items-center justify-center mb-6">
          <span
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-bold tracking-wider uppercase border ${
              darkMode
                ? "bg-rose-950/40 text-rose-300 border-rose-500/30"
                : "bg-rose-50 text-rose-700 border-rose-200"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
            403 · Access Restricted
          </span>
        </div>

        {/* 2. Custom Emerald Security Shield Emblem */}
        <div className="relative mx-auto mb-6 w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
          {/* Ambient Outer Halo */}
          <div
            className={`absolute inset-0 rounded-full blur-2xl pointer-events-none ${
              darkMode ? "bg-emerald-500/25" : "bg-emerald-500/15"
            }`}
          />

          {/* Elevated Circular Pedestal */}
          <div
            className={`relative w-full h-full rounded-full border flex items-center justify-center shadow-lg ${
              darkMode
                ? "bg-linear-to-b from-slate-900 via-[#0a1829] to-[#040e1a] border-emerald-500/30 shadow-[0_12px_28px_rgba(0,0,0,0.5),0_0_20px_rgba(16,185,129,0.12)]"
                : "bg-linear-to-b from-white via-slate-50 to-slate-100 border-emerald-500/20 shadow-[0_10px_25px_rgba(16,185,129,0.12)]"
            }`}
          >
            <EmeraldSecurityShieldIcon
              className="w-19 h-19 sm:w-22 sm:h-22"
              darkMode={darkMode}
            />
          </div>
        </div>

        {/* 3. Heading & Clear Security Description */}
        <div className="text-center space-y-2 mb-6">
          <h1
            id="access-restricted-title"
            className="text-2xl sm:text-3xl font-black font-['Outfit'] tracking-tight"
          >
            Access Restricted
          </h1>
          <p
            className={`text-xs sm:text-sm max-w-[420px] mx-auto leading-relaxed ${
              darkMode ? "text-slate-300" : "text-slate-600"
            }`}
          >
            {reason ||
              "Your current account role does not have authorization to access this module. You can return to the main sports portal or contact a sports administrator."}
          </p>
        </div>

        {/* 4. Structured Account Information Panel */}
        <div
          className={`rounded-2xl p-4 sm:p-5 mb-7 border text-xs divide-y ${
            darkMode
              ? "bg-[#071426]/80 border-slate-800 divide-slate-800/80"
              : "bg-slate-50/90 border-slate-200/80 divide-slate-200/70"
          }`}
        >
          <div className="flex items-center justify-between pb-2.5">
            <span
              className={`font-medium flex items-center gap-1.5 ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <UserCheck className={metadataIconClass} />
              Authenticated As
            </span>
            <span
              className={`font-semibold ${
                darkMode ? "text-slate-200" : "text-slate-800"
              }`}
            >
              {user?.username ? `@${user.username}` : "Logged-in User"}
            </span>
          </div>

          <div className="flex items-center justify-between py-2.5">
            <span
              className={`font-medium flex items-center gap-1.5 ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              <Shield className={metadataIconClass} />
              Your Account Role
            </span>
            <span
              className={`font-bold px-2.5 py-0.5 rounded-md text-[11px] border ${
                darkMode
                  ? "bg-slate-800/90 text-slate-200 border-slate-700"
                  : "bg-slate-200/70 text-slate-700 border-slate-300"
              }`}
            >
              {userDisplayRole}
            </span>
          </div>

          {requiredRoles.length > 0 && (
            <div className="flex items-center justify-between pt-2.5">
              <span
                className={`font-medium flex items-center gap-1.5 ${
                  darkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                <Lock className={metadataIconClass} />
                Authorized Roles
              </span>
              <span
                className={`font-medium text-[11px] ${
                  darkMode ? "text-slate-300" : "text-slate-700"
                }`}
              >
                {requiredRoles
                  .map(
                    (r) => r.charAt(0).toUpperCase() + r.slice(1).toLowerCase(),
                  )
                  .join(", ")}
              </span>
            </div>
          )}
        </div>

        {/* 5. Clear Action Hierarchy: 46px (h-11.5) Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
          {/* Secondary Action: Go Back */}
          <button
            type="button"
            onClick={handleGoBack}
            className={`w-full sm:w-1/2 h-11.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-none cursor-pointer flex items-center justify-center gap-2 select-none active:scale-98 ${
              darkMode
                ? "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white"
                : "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 hover:text-slate-900"
            }`}
          >
            <RotateCcw className="w-4 h-4 shrink-0" />
            <span>Go Back</span>
          </button>

          {/* Primary Action: Back to Portal */}
          <button
            type="button"
            onClick={() => navigate("/portal")}
            className={`w-full sm:w-1/2 h-11.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white transition-none shadow-sm flex items-center justify-center gap-2 select-none cursor-pointer active:scale-98 ${
              darkMode
                ? "bg-linear-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-sky-500/20"
                : "bg-linear-to-b from-slate-900 via-slate-800 to-slate-900 hover:from-slate-800 hover:to-black shadow-slate-900/15"
            }`}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to Portal</span>
          </button>
        </div>

        {/* 6. Institutional Subtext */}
        <p className="mt-6 text-[11px] text-center text-slate-400 dark:text-slate-500 leading-normal select-none">
          Guru Nanak Dev Engineering College · Sports Management Portal
        </p>
      </div>
    </main>
  );
}
