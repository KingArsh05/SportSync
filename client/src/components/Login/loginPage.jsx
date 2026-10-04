import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import Step1Credentials from "./Step1Credentials";
import Step2LoginSuccess from "./Step2LoginSuccess";
import Step_1A_OtpVerify from "./Step_1A_OtpVerify";
import Step_1B_NewPassword from "./Step_1B_NewPassword";
import { useTheme } from "../../context/ThemeContext";

export default function LoginPage() {
  const { darkMode } = useTheme();
  const methods = useForm({
    mode: "onChange",
  });
  const [step, setStep] = useState("1");

  const nextStep = (customStep) => {
    if (customStep) {
      setStep(customStep);
    } else {
      setStep((s) => String(Number(s) + 1));
    }
  };

  return (
    <FormProvider {...methods}>
      <main
        className={`min-h-screen w-full flex items-center justify-center p-4 sm:p-6 transition-colors duration-300 ${
          darkMode ? "bg-[#040813] text-slate-100" : "bg-[#f8fafd] text-slate-800"
        }`}
      >
        {step === "1" && <Step1Credentials nextStep={nextStep} />}
        {step === "1.1" && <Step_1A_OtpVerify nextStep={nextStep} />}
        {step === "1.2" && <Step_1B_NewPassword nextStep={nextStep} />}
        {step === "2" && <Step2LoginSuccess />}
      </main>
    </FormProvider>
  );
}