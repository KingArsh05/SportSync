import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import FormControl from "../../common/FormControl";
import { useTheme } from "../../context/ThemeContext";
import AuthBrandHeader from "../../common/AuthBrandHeader";
import CustomDialog from "../../common/CustomDialog";
import axios from "axios";

export default function Step1AccountForm({ nextStep }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useFormContext();

  const navigate = useNavigate();
  const { darkMode } = useTheme();

  // State for Custom Dialog
  const [dialogState, setDialogState] = useState({
    isOpen: false,
    variant: "info",
    title: "",
    description: "",
    confirmText: "Got it",
    onConfirm: null,
  });

  const closeDialog = () => {
    setDialogState((prev) => ({ ...prev, isOpen: false }));
  };

  const onSubmit = async (data) => {
    const API_URL = import.meta.env.VITE_API_URL;

    try {
      const { data: response } = await axios.post(
        `${API_URL}/otp/registerOtpSender`,
        data,
        { withCredentials: true },
      );

      const message = response?.message;
      const extraData = response?.data;

      // Case 1: OTP was already sent recently (valid for remainingMinutes)
      if (message === "OTP already sent. Please check your email.") {
        const minutes = extraData?.remainingMinutes || 5;
        setDialogState({
          isOpen: true,
          variant: "warning",
          title: "OTP Already Sent",
          description: `An OTP was already sent to your email. It remains valid for approximately ${minutes} minute(s). Check your spam/promotions folder as well.`,
          confirmText: "Enter OTP",
          onConfirm: () => {
            closeDialog();
            nextStep();
          },
        });
        return;
      }

      // Case 2: Newly sent OTP
      if (message === "OTP sent successfully! Please verify your email.") {
        nextStep();
        return;
      }

      // Default fallback
      nextStep();
    } catch (error) {
      console.error("OTP Sender Error:", error.response?.data);

      const errorMsg = error.response?.data?.message || "Failed to send OTP. Please try again.";

      if (errorMsg === "Username already taken.") {
        setError("username", {
          type: "manual",
          message: "Username is already taken. Please choose another.",
        });
        return;
      }

      if (errorMsg === "Email already verified. Please login.") {
        setError("email", {
          type: "manual",
          message: "Email is already registered and verified. Please sign in.",
        });
        setDialogState({
          isOpen: true,
          variant: "info",
          title: "Account Already Exists",
          description:
            "This college email has already been verified and registered. You can directly log in to your account.",
          confirmText: "Go to Login",
          onConfirm: () => {
            closeDialog();
            navigate("/login");
          },
        });
        return;
      }

      if (errorMsg === "Email already linked to another username.") {
        setError("email", {
          type: "manual",
          message: "This email is already linked to another username.",
        });
        return;
      }

      if (errorMsg === "All fields are required") {
        if (!data.username) {
          setError("username", { type: "manual", message: "Username is required" });
        }
        if (!data.email) {
          setError("email", { type: "manual", message: "College email is required" });
        }
        if (!data.password) {
          setError("password", { type: "manual", message: "Password is required" });
        }
        return;
      }

      // 500 or Network error modal
      setDialogState({
        isOpen: true,
        variant: "danger",
        title: "Registration Error",
        description: errorMsg,
        confirmText: "Try Again",
        onConfirm: closeDialog,
      });
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
      className={`w-full max-w-110 min-h-145 mx-auto rounded-3xl p-7 sm:p-9 flex flex-col justify-between transition-all duration-300 border relative overflow-hidden ${
        darkMode
          ? "bg-[#081225]/95 border-slate-800/90 shadow-[0_25px_60px_rgba(0,0,0,0.7),0_0_35px_rgba(6,182,212,0.08)]"
          : "bg-white border-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.03)]"
      }`}
    >
      {/* Brand Header */}
      <div>
        <AuthBrandHeader title="Create Your Account" />

        {/* Form Controls */}
        <div className="mt-4">
          <FormControl
            label="Username"
            id="username"
            autoComplete="username"
            placeholder="Create a new Username"
            register={register}
            rules={{
              required: {
                value: true,
                message: "Username is required",
              },
              minLength: {
                value: 3,
                message: "Username must be at least 3 characters long",
              },
              pattern: {
                value: /^[a-zA-Z0-9_]+$/,
                message:
                  "Only letters, numbers, and underscores (_). No spaces.",
              },
              setValueAs: (v) => v.trim(),
            }}
            errors={errors}
          />

          <FormControl
            label="Email"
            id="email"
            autoComplete="email"
            type="email"
            placeholder="Enter your College Email (example@gndec.ac.in)"
            register={register}
            // rules={{
            //   required: { value: true, message: "Email is required" },
            //   pattern: {
            //     value: /^[a-zA-Z0-9._%+-]+@gndec\.ac\.in$/,
            //     message: "Valid College Mail must end with @gndec.ac.in",
            //   },
            // }}
            errors={errors}
          />

          <FormControl
            label="Password"
            id="password"
            autoComplete="new-password"
            type="password"
            placeholder="Create a new Strong Password"
            register={register}
            showEye={true}
            rules={{
              required: { value: true, message: "Password is required" },
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters long",
              },
            }}
            errors={errors}
          />
        </div>
      </div>

      {/* Action Submit & Switch to Login */}
      <div className="mt-5 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full px-4 py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide text-white transition-all duration-200 shadow-md flex items-center justify-center gap-2 relative overflow-hidden bg-linear-to-r from-[#00b4d8] via-[#0077b6] to-[#7209b7] ${
            isSubmitting
              ? "opacity-80 cursor-wait shadow-[0_4px_20px_rgba(0,180,216,0.3)] animate-pulse"
              : "cursor-pointer hover:shadow-[0_10px_25px_rgba(0,180,216,0.35)] hover:scale-[1.01] active:scale-[0.99]"
          }`}
        >
          {isSubmitting ? (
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
              <span>Sending Email OTP...</span>
            </>
          ) : (
            <span>Send Email OTP</span>
          )}
        </button>

        <div
          className={`mt-6 pt-4 border-t text-center ${darkMode ? "border-slate-800/80" : "border-slate-200/90"}`}
        >
          <p
            className={`text-xs sm:text-[13px] ${darkMode ? "text-slate-400" : "text-slate-600"}`}
          >
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold bg-linear-to-r from-cyan-500 via-blue-500 to-purple-500 bg-clip-text text-transparent hover:opacity-85 transition-opacity"
            >
              Login here
            </Link>
          </p>
        </div>
      </div>
    </form>

    {/* Custom Dialog for Error and Info notifications */}
    <CustomDialog
      isOpen={dialogState.isOpen}
      onClose={closeDialog}
      variant={dialogState.variant}
      title={dialogState.title}
      description={dialogState.description}
      confirmText={dialogState.confirmText}
      onConfirm={dialogState.onConfirm}
    />
    </>
  );
}
