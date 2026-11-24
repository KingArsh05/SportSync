import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import Step1AccountForm from "./Step1AccountForm";
import Step2EmailOtp from "./Step2EmailOtp";
import Step3Success from "./Step3Success";

export default function RegisterPage() {
  const methods = useForm({
    mode: "onChange",
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });

  const [step, setStep] = useState(1);

  const nextStep = (increment = 1) => setStep((s) => s + increment);
  const prevStep = (decrement = 1) => setStep((s) => s - decrement);

  return (
    <FormProvider {...methods}>
      <main className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-[#FAF9F6] text-[#201C16] dark:bg-[#0E0D0B] dark:text-[#F5F1E8]">
        {step === 1 && (
          <Step1AccountForm nextStep={nextStep} setStep={setStep} />
        )}
        {step === 2 && (
          <Step2EmailOtp nextStep={nextStep} prevStep={prevStep} />
        )}
        {step >= 3 && <Step3Success />}
      </main>
    </FormProvider>
  );
}
