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
            setStatusMessage(
              `⚠️ ${response.data?.message || "Login failed. Please try again."}`,
            );
          }
        } catch (err) {
          console.error("Auto login failed:", err);
          setStatusMessage("⚠️ Auto-login failed. Please sign in manually.");
        }
      }, 1200);
    } catch (error) {
      console.error("Reset password failed:", error.response?.data);
      setStatusMessage(
        `❌ ${error.response?.data?.message || "Failed to reset password. Try again."}`,
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`w-full max-w-[440px] mx-auto rounded-3xl p-7 sm:p-9 flex flex-col border relative overflow-hidden ${
        darkMode
          ? "bg-[#1B1915] border-[#353025] shadow-2xl shadow-black/60"
          : "bg-white border-[#E7E0D4] shadow-xl shadow-stone-900/5"
      }`}
    >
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
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                  valid
                    ? darkMode
                      ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-400"
                      : "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : darkMode
                      ? "bg-[#282115]/50 border-[#685126] text-[#A49B8B]"
                      : "bg-[#F5ECD5]/40 border-[#D8C9A9] text-[#756A55]"
                }`}
              >
                <div
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                    valid
                      ? "bg-emerald-500 text-white"
                      : darkMode
                        ? "bg-[#353025]"
                        : "bg-[#E7E0D4]"
                  }`}
                >
                  {valid && (
                    <svg
                      className="w-2.5 h-2.5"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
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

        {statusMessage && (
          <div className="mb-2">
            <p
              className={`text-center text-xs font-semibold flex items-center justify-center gap-1.5 ${
                statusMessage.includes("✅")
                  ? "text-emerald-500"
                  : statusMessage.includes("Updating")
                    ? "text-[#80520E] dark:text-[#E6C66B] animate-pulse"
                    : "text-rose-500"
              }`}
            >
              {statusMessage}
            </p>
          </div>
        )}
      </div>

      <div className="mt-2">
        <button
          type="submit"
          disabled={isSubmitting || !isPasswordValid}
          className={`w-full px-4 py-3.5 sm:py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide text-[#211A0D] shadow-sm flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] hover:brightness-105 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D4AF37] focus-visible:outline-hidden ${
            isSubmitting || !isPasswordValid
              ? "opacity-50 cursor-not-allowed"
              : ""
          }`}
        >
          {isSubmitting ? (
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
              <span>Updating Password...</span>
            </>
          ) : (
            <span>Set New Password & Login</span>
          )}
        </button>

        <div
          className={`mt-6 pt-4 border-t text-center ${darkMode ? "border-[#353025]" : "border-[#E7E0D4]"}`}
        >
          <p
            className={`text-xs sm:text-[13px] ${darkMode ? "text-[#BDB6A9]" : "text-[#625C50]"}`}
          >
            Remember your credentials?{" "}
            <button
              type="button"
              onClick={() => nextStep("1")}
              className="font-bold text-[#80520E] dark:text-[#E6C66B] hover:underline cursor-pointer"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </form>
  );
}
