import { useState, useEffect } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  UserRound,
  ShieldAlert,
  Calendar,
  Clock,
  CheckCircle2,
  X,
  AlertTriangle,
} from "lucide-react";

export default function SuccessfulPopup({ credentials, onClose }) {
  const [showPassword, setShowPassword] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null); // 'username' | 'email' | 'password' | 'all'
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [hasCopiedAny, setHasCopiedAny] = useState(false);

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setHasCopiedAny(true);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (err) {
      console.error("Clipboard copy failed", err);
    }
  };

  const handleCopyAll = async () => {
    const textBlock = [
      `SPORTSYNC — PROVISIONAL STUDENT CREDENTIALS`,
      `Username: ${credentials?.username || ""}`,
      `Temporary Email: ${credentials?.email || ""}`,
      `Temporary Password: ${credentials?.password || ""}`,
    ].join("\n");

    handleCopy(textBlock, "all");
  };

  const handleAttemptClose = () => {
    if (!hasCopiedAny && !showExitConfirm) {
      setShowExitConfirm(true);
      return;
    }
    onClose();
  };

  // Close with Esc key safely
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        handleAttemptClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  if (!credentials) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
      />

      {/* Main Dialog Card */}
      <div className="w-full max-w-[500px] rounded-3xl p-6 sm:p-7 flex flex-col gap-5 border relative shadow-2xl z-10 bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8]">
        {/* Close Button */}
        <button
          type="button"
          onClick={handleAttemptClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-xl text-[#8C7C67] dark:text-[#A99A85] hover:bg-[#F2EBDD] dark:hover:bg-[#292622] hover:text-[#26231F] dark:hover:text-[#F5F1E8] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center pt-1">
          <div className="w-13 h-13 mx-auto rounded-2xl flex items-center justify-center mb-3 bg-[#F2EBDD] dark:bg-[#493A29]/40 text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-['Outfit'] tracking-tight">
            Student Created Successfully
          </h2>
          <p className="text-xs text-[#8C7C67] dark:text-[#A99A85] mt-1 max-w-sm mx-auto leading-relaxed">
            One-time login credentials have been generated. Copy and deliver
            these securely to the student.
          </p>
        </div>

        {/* Security Warning Notice */}
        <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <p className="leading-relaxed">
            <strong className="font-semibold">Security Note:</strong> These
            credentials will not be displayed again once this window is closed.
            The temporary password cannot be retrieved from the directory.
          </p>
        </div>

        {/* Exit Confirmation Warning Banner */}
        {showExitConfirm && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs flex flex-col gap-2 animate-fade-in">
            <div className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Have you copied these credentials?</span>
            </div>
            <p className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] leading-relaxed">
              If you close now without copying, the student will not be able to
              log in with this password.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="h-8 px-3 rounded-lg text-xs font-bold bg-[#F2EBDD] dark:bg-[#292622] text-[#26231F] dark:text-[#F5F1E8] border border-[#E5D7C2] dark:border-[#493A29] cursor-pointer"
              >
                Go Back & Copy
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-8 px-3 rounded-lg text-xs font-bold bg-rose-500 text-white cursor-pointer hover:bg-rose-600"
              >
                Close Anyway
              </button>
            </div>
          </div>
        )}

        {/* Credentials Box */}
        <div className="flex flex-col gap-3">
          {/* Username */}
          <div className="flex items-center justify-between p-3 rounded-xl border bg-[#F7F5F0] dark:bg-[#292622] border-[#E5D7C2] dark:border-[#493A29]">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <div className="p-2 rounded-lg bg-white dark:bg-[#201F1D] text-[#825329] dark:text-[#D6B477]">
                <UserRound className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7C67] dark:text-[#A99A85] block">
                  Username
                </span>
                <span className="text-xs sm:text-sm font-semibold truncate block">
                  {credentials.username}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(credentials.username, "username")}
              className="h-8 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] hover:bg-[#F2EBDD] dark:hover:bg-[#332B25] cursor-pointer shrink-0"
            >
              {copiedKey === "username" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500 text-[11px]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#8C7C67] dark:text-[#A99A85]" />
                  <span className="text-[11px]">Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Email */}
          <div className="flex items-center justify-between p-3 rounded-xl border bg-[#F7F5F0] dark:bg-[#292622] border-[#E5D7C2] dark:border-[#493A29]">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <div className="p-2 rounded-lg bg-white dark:bg-[#201F1D] text-[#825329] dark:text-[#D6B477]">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C7C67] dark:text-[#A99A85] block">
                  Temporary College Email
                </span>
                <span className="text-xs sm:text-sm font-semibold truncate block">
                  {credentials.email}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(credentials.email, "email")}
              className="h-8 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] hover:bg-[#F2EBDD] dark:hover:bg-[#332B25] cursor-pointer shrink-0"
            >
              {copiedKey === "email" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500 text-[11px]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#8C7C67] dark:text-[#A99A85]" />
                  <span className="text-[11px]">Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Password */}
          <div className="flex items-center justify-between p-3 rounded-xl border bg-[#F7F5F0] dark:bg-[#292622] border-[#C99A50]/40 dark:border-[#D6B477]/30 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0 pr-2">
              <div className="p-2 rounded-lg bg-white dark:bg-[#201F1D] text-[#825329] dark:text-[#D6B477]">
                <KeyRound className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#825329] dark:text-[#D6B477] block">
                  Temporary Password
                </span>
                <span className="text-xs sm:text-sm font-mono font-bold tracking-wider truncate block">
                  {showPassword ? credentials.password : "••••••••••••"}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="p-1.5 rounded-lg border bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] text-[#8C7C67] dark:text-[#A99A85] hover:text-[#26231F] dark:hover:text-[#F5F1E8] cursor-pointer"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleCopy(credentials.password, "password")}
                className="h-8 px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] hover:bg-[#F2EBDD] dark:hover:bg-[#332B25] cursor-pointer"
              >
                {copiedKey === "password" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-500 text-[11px]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#8C7C67] dark:text-[#A99A85]" />
                    <span className="text-[11px]">Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Dates metadata */}
          <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#8C7C67] dark:text-[#A99A85]">
            <div className="flex items-center gap-1.5 truncate">
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Created: {credentials.created_at || "Just now"}</span>
            </div>
            <div className="flex items-center gap-1.5 truncate justify-end">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>
                Expires: {credentials.provisional_expires_at || "3 Months"}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="flex-1 h-11 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide bg-linear-to-r from-[#C99A50] to-[#D6B477] text-[#201F1D] hover:brightness-105 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {copiedKey === "all" ? (
              <>
                <Check className="w-4 h-4 text-emerald-900" />
                <span>All Credentials Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy All Credentials</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleAttemptClose}
            className="h-11 px-5 rounded-xl font-bold text-xs border border-[#E5D7C2] dark:border-[#493A29] bg-[#F7F5F0] dark:bg-[#292622] text-[#26231F] dark:text-[#F5F1E8] hover:bg-[#F2EBDD] dark:hover:bg-[#332B25] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
