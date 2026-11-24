import { useRef, useState, useEffect } from "react";
import { useFormContext } from "react-hook-form";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import AuthBrandHeader from "../../common/AuthBrandHeader";

export default function Step_1A_OtpVerify({ nextStep }) {
  const { setValue, handleSubmit, getValues } = useFormContext();
  const otpRefs = useRef([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const timeoutRef = useRef(null);
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL;
  const { darkMode } = useTheme();

  const handleKeyDown = (e, index) => {
    const key = e.key;

    if (["Tab", "ArrowLeft", "ArrowRight"].includes(key)) return;

    if (/^[0-9]$/.test(key)) {
      e.preventDefault();

      setValue(`otp${index}`, key);
      otpRefs.current[index].value = key;

      if (index < 5) {
        otpRefs.current[index + 1].focus();
        otpRefs.current[index + 1].select?.();
      }
      return;
    }

    if (key === "Backspace") {
      e.preventDefault();
      const current = otpRefs.current[index].value;

      if (current) {
        setValue(`otp${index}`, "");
        otpRefs.current[index].value = "";
        return;
      }

      if (index > 0) {
        setValue(`otp${index - 1}`, "");
        otpRefs.current[index - 1].value = "";
        otpRefs.current[index - 1].focus();
      }
    }
  };

  const handleChange = (e, index) => {
    let value = e.target.value.replace(/\D/g, "").slice(-1);

    setValue(`otp${index}`, value);
    otpRefs.current[index].value = value;

    if (value && index < 5) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData("text").replace(/\D/g, "");
    const digits = paste.slice(0, 6).split("");

    digits.forEach((d, i) => {
      setValue(`otp${i}`, d);
      otpRefs.current[i].value = d;
    });

    if (digits.length < 6) otpRefs.current[digits.length]?.focus();
    else otpRefs.current[5]?.focus();
  };

  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => setResendTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const clearOtpInputs = () => {
    otpRefs.current.forEach((ref, i) => {
      if (ref) {
        ref.value = "";
        setValue(`otp${i}`, "");
      }
    });

    otpRefs.current[0]?.focus();
  };

  const onSubmit = async (data) => {
    const email = getValues("email");
    const otp = Array.from({ length: 6 }, (_, i) => data[`otp${i}`]).join("");

    if (otp.length !== 6) {
      setMessage("❌ Please enter all 6 digits of the OTP.");
      return;
    }

    try {
      setLoading(true);
      setMessage("Verifying OTP...");

      const { data: response } = await axios.post(
        `${API_URL}/otp/forgotPasswordOTPVerifier`,
        { email, otp },
        { withCredentials: true },
      );

      if (
        response &&
        response.message ===
          "OTP verified successfully. You can now reset your password!"
      ) {
        setMessage("✅ OTP verified! Redirecting...");
        setTimeout(() => {
          nextStep("1.2");
        }, 1500);
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || "";

      if (errMsg.includes("attempt(s) remaining.")) {
        setMessage(`❌ ${errMsg}`);
        clearOtpInputs();
        return;
      }

      if (errMsg.includes("Too many incorrect attempts")) {
        setMessage("❌ Too many attempts. Please request a new OTP.");
        setTimeout(() => nextStep("1"), 2000);
        return;
      }

      if (errMsg.includes("expired") || errMsg.includes("No valid OTP found")) {
        setMessage("⏳ OTP expired or invalid. Please request a new one.");
        setTimeout(() => nextStep("1"), 2000);
        return;
      }

      if (errMsg.includes("verify your email")) {
        setMessage("📧 Please verify your email first.");
        setTimeout(() => navigate("/register"), 2000);
        return;
      }

      setMessage("❌ Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = timeoutRef.current;
    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, []);

  const userEmail = getValues("email");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(onSubmit)(e);
      }}
      className={`w-full max-w-[440px] mx-auto rounded-3xl p-7 sm:p-9 flex flex-col border relative overflow-hidden ${
        darkMode
          ? "bg-[#1B1915] border-[#353025] shadow-2xl shadow-black/60"
          : "bg-white border-[#E7E0D4] shadow-xl shadow-stone-900/5"
      }`}
    >
      <div>
        <AuthBrandHeader
          title="Verify One-Time Password"
          subtitle={
            userEmail
              ? `Enter the 6-digit password reset OTP sent to ${userEmail}`
              : "Enter the 6-digit password reset OTP sent to your college email"
          }
          className="mb-8"
        />

        <div className="flex justify-center gap-2 sm:gap-2.5 my-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <input
              key={i}
              maxLength={1}
              inputMode="numeric"
              pattern="[0-9]*"
              ref={(el) => (otpRefs.current[i] = el)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              onChange={(e) => handleChange(e, i)}
              onPaste={handlePaste}
              className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-lg font-bold rounded-xl outline-none border ${
                darkMode
                  ? "bg-[#13110E] text-[#F5F1E8] border-[#353025] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/25 hover:border-[#685126]"
                  : "bg-[#FAF9F6] text-[#201C16] border-[#E7E0D4] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 hover:border-[#D8C9A9]"
              }`}
            />
          ))}
        </div>

        <div className="min-h-[24px] flex items-center justify-center mb-3">
          {message ? (
            <p
              className={`text-center text-xs font-semibold flex items-center gap-1.5 ${
                message.includes("✅")
                  ? "text-emerald-500"
                  : message.includes("Verifying")
                    ? "text-[#80520E] dark:text-[#E6C66B] animate-pulse"
                    : "text-rose-500"
              }`}
            >
              {message}
            </p>
          ) : (
            <span className="invisible text-xs select-none leading-none">
              &nbsp;
            </span>
          )}
        </div>
      </div>

      <div className="mt-2">
        <button
          type="submit"
          disabled={loading}
          className={`w-full px-4 py-3.5 sm:py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide text-[#211A0D] shadow-sm flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] hover:brightness-105 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D4AF37] focus-visible:outline-hidden ${
            loading ? "opacity-75 cursor-not-allowed" : ""
          }`}
        >
          {loading ? (
            <>
              <svg
                className="animate-spin h-4 w-4 text-[#211A0D]"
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
              <span>Verifying OTP...</span>
            </>
          ) : (
            <span>Verify OTP</span>
          )}
        </button>
      </div>
    </form>
  );
}
