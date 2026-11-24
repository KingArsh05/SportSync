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
      className={`w-full max-w-110 min-h-145 mx-auto rounded-3xl p-7 sm:p-9 flex flex-col justify-between border relative overflow-hidden ${
        darkMode
          ? "bg-[#1B1915] border-[#353025] shadow-2xl shadow-black/60"
          : "bg-white border-[#E7E0D4] shadow-xl shadow-stone-900/5"
      }`}
    >
      <div>
        <AuthBrandHeader title="Login In Your Credentials" />

        <div className="mt-4">
          <FormControl
            label="Email"
            id="email"
            type="email"
            placeholder="Enter your College Email (example@gndec.ac.in)"
            register={register}
            rules={{
              required: { value: true, message: "Email is required" },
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

      <div className="mt-6 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full px-4 py-3.5 sm:py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide text-[#211A0D] shadow-sm flex items-center justify-center gap-2 cursor-pointer relative overflow-hidden bg-linear-to-r from-[#F0D27D] via-[#D4AF37] to-[#C49A3A] hover:brightness-105 active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D4AF37] focus-visible:outline-hidden ${
            isSubmitting ? "opacity-75 cursor-not-allowed" : ""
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
              <span>Logging in...</span>
            </>
          ) : (
            <span>Login</span>
          )}
        </button>

        <div
          className={`mt-6 pt-4 border-t text-center ${darkMode ? "border-[#353025]" : "border-[#E7E0D4]"}`}
        >
          <p
            className={`text-xs sm:text-[13px] ${darkMode ? "text-[#BDB6A9]" : "text-[#625C50]"}`}
          >
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-bold text-[#80520E] dark:text-[#E6C66B] hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>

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
