import { useState } from "react";
import { useFormContext } from "react-hook-form";
import FormControl from "../../common/FormControl";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import AuthBrandHeader from "../../common/AuthBrandHeader";

export default function Step_1B_NewPassword({ nextStep }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useFormContext();

  const newPassword = watch("newPassword");
  const API_URL = import.meta.env.VITE_API_URL;
  const { login } = useAuth();
  const { darkMode } = useTheme();
  const [statusMessage, setStatusMessage] = useState("");

  const isPasswordValid =
    newPassword &&
    newPassword.length >= 8 &&
    /[A-Z]/.test(newPassword) &&
    /[a-z]/.test(newPassword) &&
    /[0-9]/.test(newPassword) &&
    /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword);

  const onSubmit = async (data) => {
    try {
      setStatusMessage("Updating password...");
      const email = data.email;
      const password = data.newPassword;

      await axios.post(
        `${API_URL}/user/resetPassword`,
        { email, newPassword: password },
        { withCredentials: true },
      );

      setStatusMessage("✅ Password reset successfully! Signing in...");

      setTimeout(async () => {
        try {
          const response = await login({
            email,
            password,
          });
          if (response.success && response.message === "Login successful!") {
            nextStep("2");
          } else {
            setStatusMessage(`⚠️ ${response.data?.message || "Login failed. Please try again."}`);
          }
        } catch (err) {
          console.error("Auto login failed:", err);
          setStatusMessage("⚠️ Auto-login failed. Please sign in manually.");
        }
      }, 1200);
    } catch (error) {
      console.error("Reset password failed:", error.response?.data);
      setStatusMessage(`❌ ${error.response?.data?.message || "Failed to reset password. Try again."}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`w-full max-w-[440px] mx-auto rounded-3xl p-7 sm:p-9 flex flex-col transition-all duration-300 border relative overflow-hidden ${
        darkMode
          ? "bg-[#081225]/95 border-slate-800/90 shadow-[0_25px_60px_rgba(0,0,0,0.7),0_0_35px_rgba(6,182,212,0.08)]"
          : "bg-white border-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.03)]"
      }`}
    >
      {/* Brand Header */}
      <div>
        <AuthBrandHeader
          title="Set New Password"
          subtitle="Choose a strong, secure password for your account"
          className="mb-6"
        />

        <div className="space-y-1">
          <FormControl
            label="New Password"
            id="newPassword"
            type="password"
            placeholder="Create new password"
            register={register}
            showEye={true}
            errors={{}}
          />

          <FormControl
            label="Confirm Password"
            id="confirmPassword"
            type="password"
            placeholder="Re-enter new password"
            register={register}
            showEye={true}
            errors={{}}
          />
        </div>

        {/* Requirements badges */}
        <div className="mt-2 mb-2">
          <div className="grid grid-cols-2 gap-1.5">
            {[
              {
                label: "8+ characters",
                valid: newPassword && newPassword.length >= 8,
              },
              {
                label: "Uppercase (A-Z)",
                valid: newPassword && /[A-Z]/.test(newPassword),
              },
              {
                label: "Lowercase (a-z)",
                valid: newPassword && /[a-z]/.test(newPassword),
              },
              {
                label: "Number (0-9)",
                valid: newPassword && /[0-9]/.test(newPassword),
              },
            ].map(({ label, valid }) => (
              <div
                key={label}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all duration-200 ${
                  valid
                    ? darkMode
                      ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-400"
                      : "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : darkMode
                    ? "bg-[#0c1933]/50 border-slate-700/60 text-slate-500"
                    : "bg-slate-50 border-slate-200 text-slate-400"
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                    valid
                      ? "bg-emerald-500 text-white"
                      : darkMode
                      ? "bg-slate-700"
                      : "bg-slate-300"
                  }`}
                >
                  {valid && (
                    <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <span className="truncate">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Status message only if present - zero empty space when absent */}
        {statusMessage && (
          <div className="mb-2">
            <p
              className={`text-center text-xs font-semibold animate-fade-in flex items-center justify-center gap-1.5 ${
                statusMessage.includes("✅")
                  ? "text-emerald-500"
                  : statusMessage.includes("Updating")
                  ? "text-cyan-500 animate-pulse"
                  : "text-rose-500"
              }`}
            >
              {statusMessage}
            </p>
          </div>
        )}
      </div>

      {/* Action Submit */}
      <div className="mt-2">
        <button
          type="submit"
          disabled={isSubmitting || !isPasswordValid}
          className={`w-full px-4 py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide text-white transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden ${
            isSubmitting || !isPasswordValid
              ? "opacity-50 cursor-not-allowed bg-slate-700"
              : "bg-gradient-to-r from-[#00b4d8] via-[#0077b6] to-[#7209b7] hover:shadow-[0_10px_25px_rgba(0,180,216,0.35)] hover:scale-[1.01] active:scale-[0.99]"
          }`}
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              <span>Updating Password...</span>
            </>
          ) : (
            <span>Set New Password & Login</span>
          )}
        </button>

        {/* Back to sign in matching Step1Credentials & Step1AccountForm color combination */}
        <div className={`mt-6 pt-4 border-t text-center ${darkMode ? "border-slate-800/80" : "border-slate-200/90"}`}>
          <p className={`text-xs sm:text-[13px] ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
            Remember your credentials?{" "}
            <button
              type="button"
              onClick={() => nextStep("1")}
              className="font-bold bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 bg-clip-text text-transparent hover:opacity-85 transition-opacity cursor-pointer"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </form>
  );
}
