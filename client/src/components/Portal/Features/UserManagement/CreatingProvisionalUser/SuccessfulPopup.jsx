import { useState, useEffect } from "react";
import { useTheme } from "../../../../../context/ThemeContext";
import {
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Mail,
  ShieldCheck,
  UserRound,
  CalendarDays,
  Clock3,
  X,
  AlertCircle,
} from "lucide-react";

function formatCredentialDate(dateValue) {
  if (!dateValue) return "Not available";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) {
    return String(dateValue);
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export default function SuccessfulPopup({
  newStudentCredentials,
  setShowCredentialsPopup,
}) {
  const { darkMode } = useTheme();
  const [copiedCredential, setCopiedCredential] = useState("");

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowCredentialsPopup(false);
        setCopiedCredential("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setShowCredentialsPopup]);

  const credentialItems = [
    {
      label: "Username",
      value: newStudentCredentials?.username,
      icon: UserRound,
      fullWidth: true,
    },
    {
      label: "Temporary email",
      value: newStudentCredentials?.email,
      icon: Mail,
      fullWidth: true,
    },
    {
      label: "Temporary password",
      value: newStudentCredentials?.password,
      icon: KeyRound,
      fullWidth: true,
      highlight: true,
    },
    {
      label: "Created at",
      value: formatCredentialDate(newStudentCredentials?.created_at),
      icon: CalendarDays,
      fullWidth: false,
    },
    {
      label: "Expires at",
      value: formatCredentialDate(newStudentCredentials?.provisional_expires_at),
      icon: Clock3,
      fullWidth: false,
    },
  ];

  const handleCopyField = async (label, value) => {
    try {
      if (!value) {
        setCopiedCredential("error");
        return;
      }
      await navigator.clipboard.writeText(String(value));
      setCopiedCredential(label);
    } catch (error) {
      console.error("Failed to copy credential:", error);
      setCopiedCredential("error");
    }
  };

  const handleCopyAll = async () => {
    try {
      const summaryText = [
        `Username: ${newStudentCredentials?.username ?? ""}`,
        `Temporary Email: ${newStudentCredentials?.email ?? ""}`,
        `Temporary Password: ${newStudentCredentials?.password ?? ""}`,
        `Created At: ${formatCredentialDate(newStudentCredentials?.created_at)}`,
        `Expires At: ${formatCredentialDate(newStudentCredentials?.provisional_expires_at)}`,
      ].join("\n");

      await navigator.clipboard.writeText(summaryText);
      setCopiedCredential("all");
    } catch (error) {
      console.error("Failed to copy all student credentials:", error);
      setCopiedCredential("error");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setShowCredentialsPopup(false);
          setCopiedCredential("");
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="credentials-title"
        className={`my-auto w-full max-w-lg overflow-hidden rounded-2xl border shadow-2xl ${
          darkMode
            ? "border-slate-800 bg-[#0b1224] text-slate-100"
            : "border-slate-200 bg-white text-slate-900"
        }`}
      >
        {/* Header */}
        <div
          className={`relative border-b px-6 py-5 ${
            darkMode
              ? "border-slate-800 bg-linear-to-r from-emerald-500/10 via-transparent to-transparent"
              : "border-emerald-100 bg-linear-to-r from-emerald-50/80 via-white to-white"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setShowCredentialsPopup(false);
              setCopiedCredential("");
            }}
            aria-label="Close credentials dialog"
            className={`absolute right-4 top-4 rounded-lg p-2 focus:outline-none focus:ring-2 ${
              darkMode
                ? "text-slate-400 hover:bg-slate-800 hover:text-white focus:ring-slate-700"
                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:ring-slate-300"
            }`}
          >
            <X size={18} />
          </button>

          <div className="flex items-start gap-3.5 pr-8">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                darkMode
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
                  : "border-emerald-200 bg-emerald-50 text-emerald-600"
              }`}
            >
              <CheckCircle2 size={22} strokeWidth={2} />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    darkMode
                      ? "bg-emerald-400/15 text-emerald-300"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  <Check size={11} strokeWidth={2.5} />
                  Created
                </span>
                <span
                  className={`text-xs ${
                    darkMode ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Provisional Account
                </span>
              </div>

              <h2
                id="credentials-title"
                className={`mt-1 text-lg font-bold tracking-tight font-['Outfit'] ${
                  darkMode ? "text-white" : "text-slate-900"
                }`}
              >
                Provisional Student Created
              </h2>
            </div>
          </div>
        </div>

        {/* Security Warning Notice */}
        <div className="px-6 pt-4">
          <div
            className={`flex items-start gap-2.5 rounded-xl border p-3 ${
              darkMode
                ? "border-amber-400/20 bg-amber-400/5 text-amber-200"
                : "border-amber-200 bg-amber-50/70 text-amber-900"
            }`}
          >
            <ShieldCheck
              size={17}
              className={`mt-0.5 shrink-0 ${
                darkMode ? "text-amber-400" : "text-amber-600"
              }`}
            />
            <div className="min-w-0 text-xs leading-5">
              <span className="font-semibold">Save password now: </span>
              <span className={darkMode ? "text-slate-300" : "text-slate-700"}>
                The temporary password will not be displayed again. Share it
                securely with the athlete.
              </span>
            </div>
          </div>
        </div>

        {/* Credential Items */}
        <div className="grid grid-cols-1 gap-2.5 px-6 py-4 sm:grid-cols-2">
          {credentialItems.map((item) => {
            const copied = copiedCredential === item.label;
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleCopyField(item.label, item.value)}
                className={`group min-w-0 cursor-pointer rounded-xl border p-3 text-left focus:outline-none focus:ring-2 ${
                  item.fullWidth ? "sm:col-span-2" : ""
                } ${
                  copied
                    ? darkMode
                      ? "border-emerald-500/50 bg-emerald-500/10 focus:ring-emerald-500/30"
                      : "border-emerald-300 bg-emerald-50 focus:ring-emerald-200"
                    : item.highlight
                      ? darkMode
                        ? "border-cyan-500/40 bg-cyan-500/5 hover:border-cyan-400/60 focus:ring-cyan-500/30"
                        : "border-cyan-200 bg-cyan-50/40 hover:border-cyan-300 focus:ring-cyan-200"
                      : darkMode
                        ? "border-slate-800 bg-[#080f20] hover:border-slate-700 focus:ring-slate-700"
                        : "border-slate-200 bg-slate-50/70 hover:border-slate-300 focus:ring-blue-100"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex items-center gap-1.5 text-xs font-medium ${
                      darkMode ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {Icon && <Icon size={14} className="shrink-0" />}
                    {item.label}
                  </span>

                  <span
                    className={`flex items-center gap-1 text-[11px] font-semibold ${
                      copied
                        ? darkMode
                          ? "text-emerald-400"
                          : "text-emerald-600"
                        : darkMode
                          ? "text-slate-400 group-hover:text-cyan-300"
                          : "text-slate-500 group-hover:text-blue-600"
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check size={13} strokeWidth={2.5} />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        Copy
                      </>
                    )}
                  </span>
                </div>

                <div
                  className={`mt-1 font-mono text-xs font-semibold break-all ${
                    item.highlight
                      ? darkMode
                        ? "text-cyan-300"
                        : "text-blue-700"
                      : darkMode
                        ? "text-slate-200"
                        : "text-slate-800"
                  }`}
                >
                  {item.value || "Not provided"}
                </div>
              </button>
            );
          })}
        </div>

        {/* Copy Feedback Status */}
        <div className="px-6">
          <p
            role="status"
            aria-live="polite"
            className={`min-h-5 text-xs font-medium ${
              copiedCredential === "error"
                ? "text-rose-500"
                : copiedCredential === "all"
                  ? darkMode
                    ? "text-emerald-400"
                    : "text-emerald-600"
                  : copiedCredential
                    ? darkMode
                      ? "text-emerald-400"
                      : "text-emerald-600"
                    : "text-transparent"
            }`}
          >
            {copiedCredential === "error" && (
              <span className="flex items-center gap-1">
                <AlertCircle size={13} />
                Failed to copy to clipboard.
              </span>
            )}
            {copiedCredential === "all" && "All credentials copied to clipboard."}
            {copiedCredential &&
              copiedCredential !== "all" &&
              copiedCredential !== "error" &&
              `${copiedCredential} copied to clipboard.`}
            {!copiedCredential && " "}
          </p>
        </div>

        {/* Footer Actions */}
        <div
          className={`flex flex-col-reverse gap-2.5 border-t px-6 py-4 sm:flex-row ${
            darkMode ? "border-slate-800" : "border-slate-100"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setShowCredentialsPopup(false);
              setCopiedCredential("");
            }}
            className={`min-h-10 flex-1 rounded-xl border px-4 py-2.5 text-xs font-semibold cursor-pointer focus:outline-none focus:ring-2 ${
              darkMode
                ? "border-slate-700 text-slate-300 hover:bg-slate-800 focus:ring-slate-700"
                : "border-slate-200 text-slate-700 hover:bg-slate-50 focus:ring-slate-200"
            }`}
          >
            Close
          </button>

          <button
            type="button"
            onClick={handleCopyAll}
            className="min-h-10 flex-1 flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer hover:from-blue-500 hover:to-cyan-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30 active:scale-[0.99]"
          >
            {copiedCredential === "all" ? (
              <>
                <Check size={14} strokeWidth={2.5} />
                All Details Copied
              </>
            ) : (
              <>
                <Copy size={14} />
                Copy All Credentials
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
