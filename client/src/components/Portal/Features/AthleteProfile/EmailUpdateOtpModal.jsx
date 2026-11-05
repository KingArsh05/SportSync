import { useRef, useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import axios from "axios";
import {
  CloseIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  SpinnerIcon,
  ArrowRightIcon,
} from "../../../../icons/common/ActionIcons";
import { MailIcon } from "../../../../icons/Profile/ProfileSectionIcons";

const API_URL = import.meta.env.VITE_API_URL;

export default function EmailUpdateOtpModal({
  isOpen,
  onClose,
  newEmail,
  onOtpVerified,
}) {
  const { darkMode } = useTheme();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [resendTimer, setResendTimer] = useState(60);
  const otpRefs = useRef([]);

  const handleClose = () => {
    if (loading) return; // Prevent closing while verification request is in flight
    setDigits(["", "", "", "", "", ""]);
    setErrorMessage("");
    setSuccessMessage("");
    setResendTimer(60);
    onClose();
  };

  // Auto focus first field on modal open & lock background scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      const timer = setTimeout(() => {
        otpRefs.current[0]?.focus();
      }, 60);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "unset";
      };
    } else {
      document.body.style.overflow = "unset";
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

  // Escape key handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen && !loading) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading]);

  if (!isOpen) return null;

  const handleKeyDown = (e, index) => {
    const key = e.key;

    if (["Tab", "ArrowLeft", "ArrowRight"].includes(key)) return;

    if (/^[0-9]$/.test(key)) {
      e.preventDefault();
      const updated = [...digits];
      updated[index] = key;
      setDigits(updated);
      setErrorMessage("");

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
        setErrorMessage("");
        return;
      }

      if (index > 0) {
        updated[index - 1] = "";
        setDigits(updated);
        setErrorMessage("");
        otpRefs.current[index - 1]?.focus();
      }
    }
  };

  const handleChange = (e, index) => {
    const val = e.target.value.replace(/\D/g, "").slice(-1);
    const updated = [...digits];
    updated[index] = val;
    setDigits(updated);
    setErrorMessage("");

    if (val && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!paste) return;

    const pastedDigits = paste.slice(0, 6).split("");
    const updated = [...digits];
    pastedDigits.forEach((d, i) => {
      updated[i] = d;
    });
    setDigits(updated);
    setErrorMessage("");

    const nextIndex = Math.min(5, pastedDigits.length);
    otpRefs.current[nextIndex]?.focus();
  };

  const handleResend = async () => {
    if (resendTimer > 0 || resending) return;

    try {
      setResending(true);
      setErrorMessage("");
      setSuccessMessage("");

      await axios.post(
        `${API_URL}/user/request-email-otp`,
        { newEmail },
        { withCredentials: true }
      );

      setDigits(["", "", "", "", "", ""]);
      setSuccessMessage("New 6-digit verification code dispatched!");
      setResendTimer(60);
      otpRefs.current[0]?.focus();
    } catch (err) {
      const apiMsg =
        err.response?.data?.message ||
        "Failed to resend code. Please try again.";
      setErrorMessage(apiMsg);
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (e) => {
    e?.preventDefault();
    const enteredOtp = digits.join("");

    if (enteredOtp.length !== 6) {
      setErrorMessage("Please enter all 6 digits of your OTP code.");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("Verifying code with GNDEC mail registry...");

      const response = await axios.post(
        `${API_URL}/user/verify-email-otp`,
        {
          newEmail,
          otp: enteredOtp,
        },
        { withCredentials: true }
      );

      setSuccessMessage("Official college email verified and updated!");

      const updatedUser = response.data?.data?.user;

      setTimeout(() => {
        if (onOtpVerified) {
          onOtpVerified(newEmail, updatedUser);
        }
        handleClose();
      }, 700);
    } catch (err) {
      const apiMsg =
        err.response?.data?.message ||
        "Verification failed. Please check the code and try again.";
      setErrorMessage(apiMsg);
      setSuccessMessage("");
      // Select the first input on error for easy correction
      otpRefs.current[0]?.focus();
      otpRefs.current[0]?.select?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-otp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Dialog Card */}
      <div
        className={`w-full max-w-[440px] rounded-2xl sm:rounded-3xl p-6 sm:p-7 flex flex-col gap-5 border relative shadow-2xl z-10 transition-none ${
          darkMode
            ? "bg-[#202020] border-[#C18A49]/25 text-[#F9F6F0] shadow-[0_25px_60px_rgba(0,0,0,0.8),0_0_35px_rgba(193,138,73,0.12)]"
            : "bg-white border-[#D8CCBD] text-[#171717] shadow-[0_20px_50px_rgba(41,37,34,0.08)]"
        }`}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          disabled={loading}
          aria-label="Close verification modal"
          className={`absolute top-4 right-4 p-2 rounded-xl transition-none cursor-pointer ${
            loading ? "opacity-40 cursor-not-allowed" : ""
          } ${
            darkMode
              ? "text-[#8E8271] hover:text-[#F9F6F0] hover:bg-[#292522]"
              : "text-[#8E8271] hover:text-[#171717] hover:bg-[#ECE4D8]"
          }`}
        >
          <CloseIcon className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Header Section */}
        <div className="text-center pt-1">
          <div
            className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center mb-3 ${
              darkMode
                ? "bg-[#C18A49]/15 text-[#E9C99B] border border-[#C18A49]/30"
                : "bg-[#ECE4D8] text-[#C18A49] border border-[#D8CCBD]"
            }`}
          >
            <MailIcon className="w-6 h-6" />
          </div>

          <h3
            id="email-otp-modal-title"
            className="text-lg sm:text-xl font-bold tracking-tight font-['Outfit']"
          >
            Verify College Email
          </h3>
          <p className="text-xs text-[#8E8271] mt-1 max-w-xs mx-auto leading-relaxed">
            Enter the 6-digit verification code sent to{" "}
            <span className="font-semibold text-[#C18A49] break-all underline underline-offset-2">
              {newEmail}
            </span>
          </p>
        </div>

        {/* 6 Digit Input Boxes */}
        <div className="flex justify-center items-center gap-2 sm:gap-2.5 my-1" role="group" aria-label="6-digit verification code">
          {Array.from({ length: 6 }).map((_, i) => (
            <input
              key={i}
              maxLength={1}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              aria-label={`Digit ${i + 1}`}
              disabled={loading}
              value={digits[i]}
              ref={(el) => (otpRefs.current[i] = el)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              onChange={(e) => handleChange(e, i)}
              onPaste={handlePaste}
              className={`w-10 h-12 sm:w-12 sm:h-13 text-center text-lg font-bold rounded-xl outline-none border transition-none select-none ${
                errorMessage
                  ? "border-rose-500 bg-rose-500/5 text-rose-500"
                  : darkMode
                  ? "bg-[#292522] text-[#F9F6F0] border-white/10 focus:border-[#C18A49] focus:ring-2 focus:ring-[#C18A49]/20"
                  : "bg-[#F9F6F0] text-[#171717] border-[#ECE4D8] focus:border-[#C18A49] focus:ring-2 focus:ring-[#C18A49]/15"
              }`}
            />
          ))}
        </div>

        {/* Feedback / Error Status Container (fixed height to prevent layout jumps) */}
        <div className="min-h-5 flex items-center justify-center px-2 text-center">
          {errorMessage ? (
            <div role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-rose-500">
              <AlertCircleIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          ) : successMessage ? (
            <div role="status" className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500">
              <CheckCircleIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{successMessage}</span>
            </div>
          ) : (
            <span className="text-[11px] text-[#8E8271]">
              Enter your code from GNDEC webmail
            </span>
          )}
        </div>

        {/* Action Buttons: 44px (h-11) standardized height */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={handleVerify}
            disabled={loading}
            className={`w-full h-11 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide text-[#171717] transition-none shadow-sm flex items-center justify-center gap-2 select-none cursor-pointer bg-linear-to-r from-[#C18A49] to-[#E9C99B] hover:brightness-105 active:scale-98 ${
              loading ? "opacity-75 cursor-not-allowed" : ""
            }`}
          >
            {loading ? (
              <>
                <SpinnerIcon className="w-4 h-4 shrink-0" />
                <span>Verifying Code...</span>
              </>
            ) : (
              <>
                <CheckCircleIcon className="w-4 h-4 shrink-0" />
                <span>Confirm & Update Email</span>
              </>
            )}
          </button>

          {/* Resend Action Row */}
          <div className="flex items-center justify-between text-xs px-1">
            <span className="text-[#8E8271]">
              Didn&apos;t get the code?
            </span>
            {resendTimer > 0 ? (
              <span className="text-[#8E8271] font-medium">
                Resend in {resendTimer}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="font-bold text-[#C18A49] hover:text-[#E9C99B] cursor-pointer select-none disabled:opacity-50"
              >
                {resending ? "Sending..." : "Resend OTP"}
              </button>
            )}
          </div>

          {/* Secondary Webmail Link Button (Standardized 44px h-11 height) */}
          <a
            href="https://mail.gndec.ac.in/?_task=login"
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full h-11 px-4 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-none select-none cursor-pointer ${
              darkMode
                ? "border-white/10 bg-[#292522] text-[#E9C99B] hover:bg-[#332B25]"
                : "border-[#ECE4D8] bg-[#F9F6F0] text-[#292522] hover:bg-[#ECE4D8]"
            }`}
          >
            <span>Open College Webmail</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
