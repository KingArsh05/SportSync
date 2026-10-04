import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import FormControl from "../../common/FormControl";
import AuthBrandHeader from "../../common/AuthBrandHeader";
import CustomDialog from "../../common/CustomDialog";
import axios from "axios";

export default function Step1Credentials({ nextStep }) {
  const API_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  const { login } = useAuth();

  // Custom modal dialog state
  const [dialogConfig, setDialogConfig] = useState({
    isOpen: false,
    title: "",
    description: "",
    variant: "danger",
    confirmText: "Okay",
    onConfirm: null,
  });

  const closeDialog = () => {
    setDialogConfig((prev) => ({ ...prev, isOpen: false }));
  };

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useFormContext();

  const onSubmit = async (data) => {
    try {
      const response = await login(data);

      if (response?.success) {
        nextStep();
      } else {
        setDialogConfig({
          isOpen: true,
          title: "Login Failed",
          description:
            response?.message ||
            "Unable to log in. Please check your credentials and try again.",
          variant: "danger",
        });
      }
    } catch (error) {
      const errMsg =
        error.response?.data?.message ||
        "Server error. Please check your internet connection and try again.";
      if (errMsg.includes("verify your email")) {
        reset({
          email: "",
          password: "",
        });
        setDialogConfig({
          isOpen: true,
          title: "Login Failed",
          description:
            "Your Email is not verified. Please verify your email and try again.",
          variant: "danger",
          confirmText: "Verify Email",
          onConfirm: () => {
            closeDialog();
            navigate("/register");
          },
        });
      } else if (errMsg.includes("inactive")) {
        reset({
          email: "",
          password: "",
        });
        setDialogConfig({
          isOpen: true,
          title: "Login Failed",
          description:
            "Your account is inactive. Please contact the administrator for assistance.",
          variant: "danger",
          confirmText: "Okay",
          onConfirm: () => {
            closeDialog();
            navigate("/");
          },
        });
      } else {
        setDialogConfig({
          isOpen: true,
          title: "Login Failed",
          description: errMsg,
          variant: "danger",
          confirmText: "Okay",
          onConfirm: () => {
            closeDialog();
          },
        });
      }
    }
  };

  const onForgotPassword = async () => {
    const email = getValues("email");

    if (!email) {
      setError("email", {
        type: "manual",
        message: "Email is required to reset password",
      });
      return;
    }

    if (!/^[a-zA-Z0-9._%+-]+@gndec\.ac\.in$/.test(email)) {
      setError("email", {
        type: "manual",
        message: "Valid College Mail must end with @gndec.ac.in",
      });
      return;
    }

    try {
      const response = await axios.post(
        `${API_URL}/otp/forgotPasswordOTPGenerator`,
        { email: getValues("email") },
        { withCredentials: true },
      );

      const msg = response.data?.message;

      if (msg === "OTP sent successfully! Please have a look in your inbox.") {
        nextStep("1.1");
      } else {
        setError("email", {
          type: "manual",
          message: response.data?.message || "Something went wrong. Try again.",
        });
      }
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (!error.response) {
        setError("email", {
          type: "manual",
          message: "No internet connection. Please check your network.",
        });
      } else if (status === 400) {
        setError("email", {
          type: "manual",
          message: message || "Email is required.",
        });
      } else if (status === 404) {
        setError("email", {
          type: "manual",
          message: message || "No account found with this email.",
        });
      } else if (status === 429) {
        setError("email", {
          type: "manual",
          message: message || "Too many attempts. Please wait and try again.",
        });
      } else if (status >= 500) {
        setError("email", {
          type: "manual",
          message: "Server error. Please try again later.",
        });
      } else {
        setError("email", {
          type: "manual",
          message: message || "Something went wrong.",
        });
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`w-full max-w-110 min-h-145 mx-auto rounded-3xl p-7 sm:p-9 flex flex-col justify-between transition-all duration-300 border relative overflow-hidden ${
        darkMode
          ? "bg-[#081225]/95 border-slate-800/90 shadow-[0_25px_60px_rgba(0,0,0,0.7),0_0_35px_rgba(6,182,212,0.08)]"
          : "bg-white border-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.03)]"
      }`}
    >
      {/* Main Content: Brand Header + Form Fields */}
      <div>
        <AuthBrandHeader title="Login In Your Credentials" />

        {/* Input Fields Container with deliberate vertical rhythm */}
        <div className="mt-4">
          <FormControl
            label="Email"
            id="email"
            type="email"
            placeholder="Enter your College Email (example@gndec.ac.in)"
            register={register}
            rules={{
              required: { value: true, message: "Email is required" },
              // pattern: {
              //   value: /^[a-zA-Z0-9._%+-]+@gndec\.ac\.in$/,
              //   message: "Valid College Mail must end with @gndec.ac.in",
              // },
            }}
            errors={errors}
          />

          <FormControl
            label="Password"
            id="password"
            type="password"
            placeholder="Enter Your Password"
            register={register}
            showEye={true}
            forgotFun={onForgotPassword}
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

      {/* Action Submit & Switch to Register */}
      <div className="mt-6 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full px-4 py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide text-white transition-all duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden ${
            isSubmitting
              ? "opacity-75 cursor-not-allowed bg-slate-800"
              : "bg-linear-to-r from-[#00b4d8] via-[#0077b6] to-[#7209b7] hover:shadow-[0_10px_25px_rgba(0,180,216,0.35)] hover:scale-[1.01] active:scale-[0.99]"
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
              <span>Logging in...</span>
            </>
          ) : (
            <span>Login</span>
          )}
        </button>

        {/* Footer with clean divider line and precise reference copy */}
        <div
          className={`mt-6 pt-4 border-t text-center ${darkMode ? "border-slate-800/80" : "border-slate-200/90"}`}
        >
          <p
            className={`text-xs sm:text-[13px] ${darkMode ? "text-slate-400" : "text-slate-600"}`}
          >
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-bold bg-linear-to-r from-cyan-500 via-blue-500 to-purple-500 bg-clip-text text-transparent hover:opacity-85 transition-opacity"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>

      {/* Custom AreNova Glassmorphism Dialog */}
      <CustomDialog
        isOpen={dialogConfig.isOpen}
        onClose={closeDialog}
        variant={dialogConfig.variant}
        title={dialogConfig.title}
        description={dialogConfig.description}
        confirmText={dialogConfig.confirmText || "Okay"}
        onConfirm={dialogConfig.onConfirm || closeDialog}
      />
    </form>
  );
}
