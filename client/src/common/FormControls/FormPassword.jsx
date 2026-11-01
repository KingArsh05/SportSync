/**
 * @fileoverview Custom Password / Masked Input Component with Built-in Eye Toggle
 *
 * Designed in collaboration with Senior Front-End, Web Design, and UI/UX Engineers.
 * Features:
 * - Dedicated toggle button (show/hide) for passwords and masked credentials (e.g. Aadhaar).
 * - Standardized h-11 height, matching FormInput, FormSelect, and FormDatePicker.
 * - Monospace and numeric entry support (strips non-digits when `isNumber={true}`).
 * - Direct React Hook Form integration with `register`, `rules`, and `errors`.
 * - Clean ergonomic hover state on the eye toggle in both dark and light modes.
 * - Zero-delay theme switching compatible with dark/light mode tokens.
 *
 * @example
 * ```jsx
 * <FormControl.Password
 *   label="Government Aadhaar Number"
 *   id="aadhar_card_number"
 *   isNumber={true}
 *   maxLength={12}
 *   placeholder="XXXX XXXX XXXX"
 *   register={register}
 *   rules={{
 *     required: { value: true, message: "Aadhaar number is required" },
 *     pattern: { value: /^\d{12}$/, message: "Aadhaar must be exactly 12 digits" },
 *   }}
 *   errors={errors}
 * />
 * ```
 */

import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";
import { EyeOpenIcon, EyeOffIcon } from "../../icons/common/FormControlIcons";

export default function FormPassword({
  name,
  id = "password",
  label = "Password",
  icon: Icon,
  placeholder = "••••••••",
  rules,
  maxLength,
  optional = false,
  transform,
  isNumber = false,
  forgotFun,
  headerRight,
  helperText,
  inputClassName = "",
  className = "",
  disabled = false,
  errors: explicitErrors,
  register: explicitRegister,
  ...rest
}) {
  const { darkMode } = useTheme();
  const formContext = useFormContext();

  const fieldName = name || id;
  const register = explicitRegister || formContext?.register;
  const errors = explicitErrors || formContext?.formState?.errors;

  const [showPassword, setShowPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  const getNestedError = (obj, path) => {
    if (!obj || !path) return null;
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const error = getNestedError(errors, fieldName);

  const inputBase = `w-full h-11 rounded-xl px-3.5 pr-11 text-sm outline-none border transition-none font-medium ${
    error
      ? "border-rose-500 bg-rose-500/5 text-rose-500 focus:border-rose-500"
      : darkMode
      ? "bg-[#0f1d38] border-white/10 text-white placeholder:text-slate-500 focus:border-sky-500"
      : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-sky-500"
  } ${disabled ? "opacity-60 cursor-not-allowed" : ""} ${inputClassName}`;

  // Register RHF without numeric coercion so empty strings properly fail required validation
  const registeredProps = register
    ? register(fieldName, {
        ...rules,
        setValueAs: isNumber
          ? (v) => (typeof v === "string" ? v.trim() : v || "")
          : rules?.setValueAs,
      })
    : {};

  const handleForgotClick = async () => {
    if (forgotLoading || !forgotFun) return;
    setForgotLoading(true);
    try {
      await forgotFun();
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className={`w-full flex flex-col ${className}`}>
      {/* Label & Header */}
      <div className="flex items-center justify-between mb-1.5 h-4.5">
        {label && (
          <label htmlFor={fieldName} className="flex items-center gap-1.5 text-xs font-semibold">
            {Icon && <Icon className="w-3.5 h-3.5 text-sky-500 shrink-0" />}
            <span>{label}</span>
            {optional && (
              <span className="text-[10px] font-normal text-slate-400">
                (optional)
              </span>
            )}
          </label>
        )}

        {headerRight ? (
          headerRight
        ) : forgotFun ? (
          <button
            type="button"
            onClick={handleForgotClick}
            disabled={forgotLoading}
            className="text-xs font-semibold flex items-center gap-1 cursor-pointer select-none text-sky-500 hover:text-sky-400 transition-none"
          >
            {forgotLoading ? "Processing..." : "Forgot Password?"}
          </button>
        ) : null}
      </div>

      {/* Input container with Ergonomic Eye Toggle Icon */}
      <div className="relative">
        <input
          id={fieldName}
          type={showPassword ? "text" : "password"}
          autoComplete={rest.autoComplete || "off"}
          maxLength={maxLength}
          placeholder={placeholder}
          disabled={disabled}
          {...registeredProps}
          {...rest}
          onChange={(e) => {
            if (transform) {
              e.target.value = transform(e.target.value);
            } else if (isNumber) {
              e.target.value = e.target.value.replace(/\D/g, "");
            }
            if (registeredProps.onChange) {
              registeredProps.onChange(e);
            }
          }}
          className={inputBase}
        />

        {/* Eye Toggle with theme-safe hover and padded hit area */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            tabIndex={-1}
            className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-none ${
              darkMode
                ? "text-slate-400 hover:text-white hover:bg-white/10"
                : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/60"
            }`}
          >
            {showPassword ? (
              <EyeOffIcon className="w-4 h-4 text-sky-500" />
            ) : (
              <EyeOpenIcon className="w-4 h-4 text-slate-400 hover:text-slate-300" />
            )}
          </button>
        </div>
      </div>

      {/* Helper text when no error */}
      {!error && helperText && (
        <span className="text-[10px] text-slate-400 mt-1 block">
          {helperText}
        </span>
      )}

      {/* Error message slot with stable height */}
      <div className="min-h-[18px] mt-1 flex items-center">
        {error && (
          <p className="text-[11px] text-rose-500 font-medium tracking-tight flex items-center gap-1 leading-none">
            <svg className="w-3 h-3 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span>{error.message}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export { FormPassword };
