import { useRef, useState, useEffect } from "react";
import { useTheme } from "../../../../context/ThemeContext";
import axios from "axios";
import {
  CloseIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  SpinnerIcon,
  ArrowRightIcon,
  RotateCcwIcon,
} from "../../../../icons/common/ActionIcons";
import { MailIcon } from "../../../../icons/Profile/ProfileSectionIcons";

const API_URL = import.meta.env.VITE_API_URL;

export default function EmailUpdateOtpModal({
  isOpen,
  onClose,
  newEmail,
  onOtpVerified,
  remainingSeconds = null,
}) {
  const { darkMode } = useTheme();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [expiryTimestamp, setExpiryTimestamp] = useState(() => {
    const sec =
      remainingSeconds && remainingSeconds > 0 ? remainingSeconds : 300;
    return Date.now() + sec * 1000;
  });

  const [secondsRemaining, setSecondsRemaining] = useState(() => {
    return remainingSeconds && remainingSeconds > 0 ? remainingSeconds : 300;
  });

  const otpRefs = useRef([]);

  const handleClose = () => {
    if (loading) return;
    setDigits(["", "", "", "", "", ""]);
    setErrorMessage("");
    setSuccessMessage("");
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      const timer = setTimeout(() => {
        otpRefs.current[0]?.focus();
      }, 80);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "unset";
      };
    } else {
      document.body.style.overflow = "unset";
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && remainingSeconds && remainingSeconds > 0) {
      const target = Date.now() + remainingSeconds * 1000;
      const timer = setTimeout(() => {
        setExpiryTimestamp(target);
        setSecondsRemaining(remainingSeconds);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, remainingSeconds]);

  useEffect(() => {
    if (!isOpen || !expiryTimestamp) return;

    const interval = setInterval(() => {
      const diff = Math.max(
        0,
        Math.ceil((expiryTimestamp - Date.now()) / 1000),
      );
      setSecondsRemaining(diff);
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, expiryTimestamp]);

  if (!isOpen) return null;

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const isExpired = secondsRemaining <= 0;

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
    if (!isExpired || resending) return;

    try {
      setResending(true);
      setErrorMessage("");
      setSuccessMessage("");

      await axios.post(
        `${API_URL}/user/request-email-otp`,
        { newEmail },
        { withCredentials: true },
      );

      setDigits(["", "", "", "", "", ""]);
      setSuccessMessage("New 6-digit verification code dispatched!");
      const target = Date.now() + 300 * 1000;
      setExpiryTimestamp(target);
      setSecondsRemaining(300);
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

    if (isExpired) {
      setErrorMessage("Verification code expired. Please request a new code.");
      return;
    }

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
        { withCredentials: true },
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
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-xs transition-opacity"
      />

      <div
        className={`w-full max-w-[420px] rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col gap-4.5 border relative shadow-2xl z-10 transition-none ${
          darkMode
            ? "bg-[#201F1D] border-[#493A29] text-[#F5F1E8] shadow-[0_25px_60px_rgba(0,0,0,0.8),0_0_35px_rgba(214,180,119,0.08)]"
            : "bg-white border-[#E5D7C2] text-[#26231F] shadow-[0_20px_50px_rgba(41,37,34,0.12)]"
        }`}
      >
        {/* Explicit Close Button */}
        <button
          type="button"
          onClick={handleClose}
          disabled={loading}
          aria-label="Close verification modal"
          className={`absolute top-3.5 right-3.5 p-2 rounded-xl transition-none cursor-pointer ${
            loading ? "opacity-40 cursor-not-allowed" : ""
          } ${
            darkMode
              ? "text-[#A99A85] hover:text-[#F5F1E8] hover:bg-[#292622]"
              : "text-[#8C7C67] hover:text-[#26231F] hover:bg-[#F2EBDD]"
          }`}
        >
          <CloseIcon className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        {/* Header Section */}
        <div className="text-center pt-0.5">
          <div
            className={`w-11 h-11 sm:w-12 sm:h-12 mx-auto rounded-2xl flex items-center justify-center mb-2.5 ${
              darkMode
                ? "bg-[#493A29]/40 text-[#D6B477] border border-[#493A29]"
                : "bg-[#F2EBDD] text-[#825329] border border-[#E5D7C2]"
            }`}
          >
            <MailIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>

          <h3
            id="email-otp-modal-title"
            className="text-lg sm:text-xl font-bold tracking-tight font-['Outfit']"
          >
            Verify College Email
          </h3>

          {/* Email Address Presentation */}
          <div className="mt-1.5 max-w-full px-1">
            <p className="text-xs text-[#8C7C67] dark:text-[#A99A85] leading-relaxed">
              Enter the 6-digit verification code sent to
            </p>
            <div className="mt-1 inline-block max-w-full px-2.5 py-1 rounded-lg bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
              <span className="font-semibold text-xs sm:text-[13px] text-[#825329] dark:text-[#D6B477] [overflow-wrap:anywhere] break-all">
                {newEmail}
              </span>
            </div>
          </div>
        </div>

        {/* Timer & Resend Status Row */}
        <div className="flex items-center justify-between px-1 text-[11px] font-medium border-y py-2 border-black/5 dark:border-white/5">
          {/* Validity Countdown */}
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                isExpired
                  ? "bg-rose-500"
                  : secondsRemaining <= 60
                    ? "bg-amber-500 animate-pulse"
                    : "bg-emerald-500"
              }`}
            />
            <span
              className={`${
                isExpired
                  ? "text-rose-500 font-bold"
                  : "text-[#8C7C67] dark:text-[#A99A85]"
              }`}
            >
              {isExpired
                ? "Code expired"
                : `Expires in ${formatTime(secondsRemaining)}`}
            </span>
          </div>

          {/* Resend Action - Only allowed when 5-min timer has fully expired */}
          <div>
            {!isExpired ? (
              <span className="text-[#8C7C67] dark:text-[#A99A85]">
                Resend in {formatTime(secondsRemaining)}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="font-bold text-[#825329] dark:text-[#D6B477] hover:underline cursor-pointer select-none disabled:opacity-50 inline-flex items-center gap-1"
              >
                {resending ? (
                  <>
                    <SpinnerIcon className="w-3 h-3 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <RotateCcwIcon className="w-3 h-3" />
                    <span>Resend Code</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* 6 Digit Input Boxes */}
        <div
          className="flex justify-center items-center gap-2 sm:gap-2.5 my-0.5"
          role="group"
          aria-label="6-digit verification code"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <input
              key={i}
              maxLength={1}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              aria-label={`Digit ${i + 1}`}
              disabled={loading || isExpired}
              value={digits[i]}
              ref={(el) => (otpRefs.current[i] = el)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              onChange={(e) => handleChange(e, i)}
              onPaste={handlePaste}
              className={`w-10 h-11 sm:w-11 sm:h-12 text-center text-lg font-bold rounded-xl outline-none border transition-none select-none ${
                isExpired
                  ? "border-rose-500/40 bg-rose-500/5 text-rose-500 opacity-60 cursor-not-allowed"
                  : errorMessage
                    ? "border-rose-500 bg-rose-500/5 text-rose-500"
                    : darkMode
                      ? "bg-[#292622] text-[#F5F1E8] border-[#493A29] focus:border-[#D6B477] focus:ring-2 focus:ring-[#D6B477]/20"
                      : "bg-[#F7F4EE] text-[#26231F] border-[#E5D7C2] focus:border-[#C99A50] focus:ring-2 focus:ring-[#C99A50]/20"
              }`}
            />
          ))}
        </div>

        {/* Feedback / Error Status Container (fixed height to prevent layout shifts) */}
        <div className="min-h-5 flex items-center justify-center px-2 text-center">
          {errorMessage ? (
            <div
              role="alert"
              className="flex items-center gap-1.5 text-xs font-semibold text-rose-500"
            >
              <AlertCircleIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          ) : successMessage ? (
            <div
              role="status"
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-500"
            >
              <CheckCircleIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{successMessage}</span>
            </div>
          ) : isExpired ? (
            <span className="text-[11px] font-medium text-rose-500">
              Code expired. Click &ldquo;Resend Code&rdquo; above to generate a
              new OTP.
            </span>
          ) : (
            <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85]">
              Enter the 6-digit code received on your GNDEC webmail
            </span>
          )}
        </div>

        {/* Action Buttons: Unified 44px (h-11) standardized height */}
        <div className="flex flex-col gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={handleVerify}
            disabled={loading || isExpired}
            className={`w-full h-11 px-4 rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-none shadow-sm flex items-center justify-center gap-2 select-none cursor-pointer ${
              isExpired
                ? "bg-[#8C7C67]/20 text-[#8C7C67] cursor-not-allowed opacity-60"
                : loading
                  ? "opacity-75 cursor-not-allowed bg-linear-to-r from-[#C99A50] to-[#D6B477] text-[#201F1D]"
                  : "bg-linear-to-r from-[#C99A50] to-[#D6B477] text-[#201F1D] hover:brightness-105 active:scale-98"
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

          {/* Secondary Webmail Link Button: Standardized 44px (h-11) */}
          <a
            href="https://mail.gndec.ac.in/?_task=login"
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full h-11 px-4 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-none select-none cursor-pointer ${
              darkMode
                ? "border-[#493A29] bg-[#292622] text-[#D6B477] hover:bg-[#332B25]"
                : "border-[#E5D7C2] bg-[#F7F4EE] text-[#825329] hover:bg-[#F2EBDD]"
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
