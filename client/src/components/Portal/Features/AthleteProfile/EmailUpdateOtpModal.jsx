import { useRef, useState, useEffect } from "react";
import { X, Mail, CheckCircle2, ArrowRight } from "lucide-react";
import { useTheme } from "../../../../context/ThemeContext";

export default function EmailUpdateOtpModal({
  isOpen,
  onClose,
  newEmail,
  onOtpVerified,
}) {
  const { darkMode } = useTheme();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resendTimer, setResendTimer] = useState(60);
  const otpRefs = useRef([]);

  // Auto focus first field on open
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        otpRefs.current[0]?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Resend Countdown Timer
  useEffect(() => {
    let interval;
    if (isOpen && resendTimer > 0) {
      interval = setInterval(() => setResendTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, resendTimer]);

  if (!isOpen) return null;

  const handleClose = () => {
    setDigits(["", "", "", "", "", ""]);
    setMessage("");
    setResendTimer(60);
    onClose();
  };

  const handleKeyDown = (e, index) => {
    const key = e.key;

    if (["Tab", "ArrowLeft", "ArrowRight"].includes(key)) return;

    if (/^[0-9]$/.test(key)) {
      e.preventDefault();
      const updated = [...digits];
      updated[index] = key;
      setDigits(updated);

      if (index < 5) {
        otpRefs.current[index + 1]?.focus();
        otpRefs.current[index + 1]?.select?.();
      }
      return;
    }

    if (key === "Backspace") {
      e.preventDefault();
      const updated = [...digits];

      if (digits[index]) {
        updated[index] = "";
        setDigits(updated);
        return;
      }

      if (index > 0) {
        updated[index - 1] = "";
        setDigits(updated);
        otpRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleChange = (e, index) => {
    const val = e.target.value.replace(/\D/g, "").slice(-1);
    const updated = [...digits];
    updated[index] = val;
    setDigits(updated);

    if (val && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData("text").replace(/\D/g, "");
    const pastedDigits = paste.slice(0, 6).split("");

    const updated = [...digits];
    pastedDigits.forEach((d, i) => {
      updated[i] = d;
    });
    setDigits(updated);

    if (pastedDigits.length < 6) {
      otpRefs.current[pastedDigits.length]?.focus();
    } else {
      otpRefs.current[5]?.focus();
    }
  };

  const handleResend = () => {
    if (resendTimer > 0) return;
    setDigits(["", "", "", "", "", ""]);
    setMessage("ℹ️ A new verification code has been dispatched.");
    setResendTimer(60);
    otpRefs.current[0]?.focus();
  };

  const handleVerify = (e) => {
    e?.preventDefault();
    const enteredOtp = digits.join("");

    if (enteredOtp.length !== 6) {
      setMessage("❌ Please enter all 6 digits of the OTP.");
      return;
    }

    setLoading(true);
    setMessage("Verifying code...");

    // Simulated verification UI step
    setTimeout(() => {
      setLoading(false);
      setMessage("✅ Email verified successfully!");
      if (onOtpVerified) {
        setTimeout(() => {
          onOtpVerified(newEmail);
          handleClose();
        }, 600);
      }
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog Card */}
      <div
        className={`w-full max-w-md rounded-3xl p-6 sm:p-8 flex flex-col justify-between border relative shadow-2xl z-10 transition-none ${
          darkMode
            ? "bg-[#081225]/95 border-slate-800 text-white shadow-[0_25px_60px_rgba(0,0,0,0.7),0_0_35px_rgba(6,182,212,0.08)]"
            : "bg-white border-slate-100 text-slate-900 shadow-[0_20px_60px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.03)]"
        }`}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className={`absolute top-5 right-5 p-2 rounded-xl transition-none cursor-pointer ${
            darkMode
              ? "text-slate-400 hover:text-white hover:bg-slate-800/60"
              : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mt-2">
          <div
            className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
              darkMode
                ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                : "bg-sky-50 text-sky-600 border border-sky-200"
            }`}
          >
            <Mail className="w-6 h-6" />
          </div>

          <h3 className="text-lg sm:text-xl font-bold tracking-tight">
            Verify College Email
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-xs mx-auto">
            Enter the 6-digit verification code sent to{" "}
            <span className="font-semibold text-sky-500 underline underline-offset-2">
              {newEmail}
            </span>
          </p>
        </div>

        {/* 6 Digit Input Boxes */}
        <div className="flex justify-center gap-2 sm:gap-2.5 my-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <input
              key={i}
              maxLength={1}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              value={digits[i]}
              ref={(el) => (otpRefs.current[i] = el)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              onChange={(e) => handleChange(e, i)}
              onPaste={handlePaste}
              className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-lg font-bold rounded-xl outline-none border transition-none ${
                darkMode
                  ? "bg-[#0c1933]/70 text-white border-slate-700/60 focus:border-cyan-400 focus:ring-3 focus:ring-cyan-500/20"
                  : "bg-slate-50 text-slate-900 border-slate-200 focus:border-cyan-500 focus:ring-3 focus:ring-cyan-500/15"
              }`}
            />
          ))}
        </div>

        {/* Feedback Message */}
        <div className="min-h-6 flex items-center justify-center mb-4 px-2 text-center">
          {message ? (
            <p
              className={`text-xs font-semibold leading-tight ${
                message.includes("✅")
                  ? "text-emerald-500"
                  : message.includes("Verifying")
                    ? "text-cyan-500 animate-pulse"
                    : message.includes("ℹ️")
                      ? "text-sky-500"
                      : "text-rose-500"
              }`}
            >
              {message}
            </p>
          ) : (
            <span className="invisible text-xs select-none leading-tight">
              &nbsp;
            </span>
          )}
        </div>

        {/* Verify Action Button */}
        <div>
          <button
            type="button"
            onClick={handleVerify}
            disabled={loading}
            className={`w-full h-11 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide text-white transition-none shadow-md flex items-center justify-center gap-2 select-none cursor-pointer bg-linear-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 ${
              loading ? "opacity-75 cursor-not-allowed" : "active:scale-98"
            }`}
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                <span>Verifying Code...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm & Update Email</span>
              </>
            )}
          </button>

          {/* Resend & External Mail Link */}
          <div className="mt-4 flex items-center justify-between text-xs px-1">
            <span className="text-slate-500 dark:text-slate-400">
              Didn&apos;t get the code?
            </span>
            {resendTimer > 0 ? (
              <span className="text-slate-400 font-medium">
                Resend in {resendTimer}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="font-bold text-sky-500 hover:text-sky-400 cursor-pointer select-none"
              >
                Resend OTP
              </button>
            )}
          </div>

          <div className="mt-3 text-center">
            <a
              href="https://mail.gndec.ac.in/?_task=login"
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-2.5 px-3 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-none ${
                darkMode
                  ? "border-slate-800 bg-[#0c1933]/50 text-cyan-400 hover:bg-[#0c1933]"
                  : "border-slate-200 bg-slate-50 text-sky-600 hover:bg-slate-100"
              }`}
            >
              <span>Open College Webmail</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
