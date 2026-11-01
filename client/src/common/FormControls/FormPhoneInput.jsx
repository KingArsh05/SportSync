/**
 * @fileoverview Custom Phone Input Component with Dedicated +91 India College Dial Code
 * Standardized to h-11 height, matching FormInput, FormSelect, and FormDatePicker.
 */

import { useFormContext } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";

// Dedicated college dial code configuration (India +91)
const INDIA_DIAL_CONFIG = {
  dialCode: "+91",
  flag: "🇮🇳",
};

export default function FormPhoneInput({
  id = "phone",
  name,
  label = "Phone Number",
  placeholder = "Enter 10-digit mobile number",
  actionText,
  onActionClick,
  actionComponent,
  rules,
  register: explicitRegister,
  errors: explicitErrors,
  disabled = false,
  className = "",
}) {
  const { darkMode } = useTheme();
  const formContext = useFormContext();

  const fieldName = name || id;
  const register = explicitRegister || formContext?.register;
  const errors = explicitErrors || formContext?.formState?.errors;

  const error = errors?.[fieldName];

  // Register RHF input
  const registration = register ? register(fieldName, rules) : {};

  return (
    <div className={`w-full flex flex-col ${className}`}>
      {/* Top Header / Label & Optional Action */}
      <div className="flex justify-between items-center mb-1.5 h-4.5">
        {label && (
          <label htmlFor={id} className="text-xs font-semibold">
            {label}
          </label>
        )}
        {actionComponent ? (
          actionComponent
        ) : actionText ? (
          <button
            type="button"
            onClick={onActionClick}
            className="text-[10px] text-sky-500 hover:text-sky-400 font-bold cursor-pointer transition-none"
          >
            {actionText}
          </button>
        ) : null}
      </div>

      {/* Input Group: Flag + Country Code Pill + Phone Number Input */}
      <div className="flex items-center gap-2">
        {/* Country Code Pill (🇮🇳 +91) */}
        <div
          className={`h-11 flex items-center gap-2 px-3.5 rounded-xl border text-sm font-semibold select-none shrink-0 transition-none ${
            error
              ? "border-rose-500 bg-rose-500/5 text-rose-500"
              : darkMode
              ? "bg-[#0f1d38] border-white/10 text-white"
              : "bg-slate-50 border-slate-200 text-slate-800"
          } ${disabled ? "opacity-50" : ""}`}
        >
          <span className="text-base leading-none">{INDIA_DIAL_CONFIG.flag}</span>
          <span className="tracking-tight">{INDIA_DIAL_CONFIG.dialCode}</span>
        </div>

        {/* Numeric Phone Number Input */}
        <div className="relative flex-1">
          <input
            id={id}
            type="tel"
            autoComplete="tel-national"
            inputMode="numeric"
            maxLength={10}
            placeholder={placeholder}
            disabled={disabled}
            {...registration}
            onChange={(e) => {
              // Strip non-digit characters and enforce max 10 digits
              const sanitized = e.target.value.replace(/\D/g, "").slice(0, 10);
              e.target.value = sanitized;
              registration.onChange?.(e);
            }}
            className={`w-full h-11 px-3.5 rounded-xl border text-sm outline-none font-medium transition-none ${
              error
                ? "border-rose-500 bg-rose-500/5 text-rose-500 focus:border-rose-500"
                : darkMode
                ? "bg-[#0f1d38] border-white/10 focus:border-sky-500 text-white placeholder:text-slate-500"
                : "bg-slate-50 border-slate-200 focus:border-sky-500 text-slate-900 placeholder:text-slate-400"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
          />
        </div>
      </div>

      {/* Error slot with stable height */}
      <div className="min-h-[18px] mt-1 flex items-center">
        {error && (
          <p className="text-[11px] text-rose-500 font-medium tracking-tight flex items-center gap-1 leading-none">
            <svg className="w-3 h-3 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>{error.message}</span>
          </p>
        )}
      </div>
    </div>
  );
}
