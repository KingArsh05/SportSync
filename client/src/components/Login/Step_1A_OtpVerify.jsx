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
      className={`w-full max-w-[440px] mx-auto rounded-3xl p-7 sm:p-9 flex flex-col transition-all duration-300 border relative overflow-hidden ${
        darkMode
          ? "bg-[#081225]/95 border-slate-800/90 shadow-[0_25px_60px_rgba(0,0,0,0.7),0_0_35px_rgba(6,182,212,0.08)]"
          : "bg-white border-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.03)]"
      }`}
    >
      {/* Brand Header */}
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

        {/* 6 Digit Inputs matching Step2EmailOtp spacing and rounded-xl */}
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
              className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-lg font-bold rounded-xl transition-all duration-200 outline-none border ${
                darkMode
                  ? "bg-[#0c1933]/70 text-white border-slate-700/60 hover:border-slate-600 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20"
                  : "bg-slate-50/70 text-slate-900 border-slate-200/90 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15 shadow-xs"
              }`}
            />
          ))}
        </div>

        {/* Reserved message slot: guarantees zero card resizing when errors or status messages appear */}
        <div className="min-h-[24px] flex items-center justify-center mb-3">
          {message ? (
            <p
              className={`text-center text-xs font-semibold animate-fade-in flex items-center gap-1.5 ${
                message.includes("✅")
                  ? "text-emerald-500"
                  : message.includes("Verifying")
                  ? "text-cyan-500 animate-pulse"
                  : "text-rose-500"
              }`}
            >
              {message}
            </p>
          ) : (
            <span className="invisible text-xs select-none leading-none">&nbsp;</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-2">
        <button
          type="submit"
          disabled={loading}
          className={`w-full px-4 py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide text-white transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden ${
            loading
              ? "opacity-75 cursor-not-allowed bg-slate-700"
              : "bg-gradient-to-r from-[#00b4d8] via-[#0077b6] to-[#7209b7] hover:shadow-[0_10px_25px_rgba(0,180,216,0.35)] hover:scale-[1.01] active:scale-[0.99]"
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              <span>Verifying OTP...</span>
            </>
          ) : (
            <span>Verify & Reset Password</span>
          )}
        </button>

        {/* Supporting Hint + Open College Email Button */}
        <div className="mt-4 text-center">
          <p className={`text-[11px] mb-2 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
            Check your college email for the password reset code
          </p>
          <a
            href="https://mail.gndec.ac.in/?_task=login"
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-4 px-4 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all ${
              darkMode
                ? "border-slate-800 bg-[#0c1933]/50 text-cyan-400 hover:bg-[#0c1933]"
                : "border-slate-200 bg-slate-50/80 text-[#0077b6] hover:bg-slate-100 hover:border-slate-300"
            }`}
          >
            <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>Open College Email</span>
            <svg className="w-3.5 h-3.5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>
    </form>
  );
}
