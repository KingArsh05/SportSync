import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import Step1Credentials from "./Step1Credentials";
import Step2LoginSuccess from "./Step2LoginSuccess";
import Step_1A_OtpVerify from "./Step_1A_OtpVerify";
import Step_1B_NewPassword from "./Step_1B_NewPassword";

export default function LoginPage() {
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
      <main className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-[#FAF9F6] text-[#201C16] dark:bg-[#0E0D0B] dark:text-[#F5F1E8]">
        {step === "1" && <Step1Credentials nextStep={nextStep} />}
        {step === "1.1" && <Step_1A_OtpVerify nextStep={nextStep} />}
        {step === "1.2" && <Step_1B_NewPassword nextStep={nextStep} />}
        {step === "2" && <Step2LoginSuccess />}
      </main>
    </FormProvider>
  );
}
