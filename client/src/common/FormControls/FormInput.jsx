/**
 * @fileoverview Custom Input Component connected to React Hook Form
 * Standardized to h-11 height, matching FormSelect, FormDatePicker, and FormPhoneInput.
 */

import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";
import { EyeOpenIcon, EyeOffIcon } from "../../icons/common/FormControlIcons";

export function FormInput({
  name,
  id,
  label,
  icon: Icon,
  placeholder,
  rules,
  type = "text",
  maxLength,
  optional = false,
  transform,
  isNumber = false,
  showEye = false,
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
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  const getNestedError = (obj, path) => {
    if (!obj || !path) return null;
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const error = getNestedError(errors, fieldName);

  const inputBase = `w-full h-11 rounded-xl px-3.5 text-sm outline-none border transition-none font-medium ${
    isPassword ? "pr-11" : ""
  } ${
    error
      ? "border-rose-500 bg-rose-500/5 text-rose-500 focus:border-rose-500"
      : darkMode
      ? "bg-[#0f1d38] border-white/10 text-white placeholder:text-slate-500 focus:border-sky-500"
      : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-sky-500"
  } ${disabled ? "opacity-60 cursor-not-allowed" : ""} ${inputClassName}`;

  const registeredProps = register
    ? register(fieldName, {
        ...rules,
        setValueAs: isNumber
          ? (v) => (v === "" || v === undefined || v === null ? "" : parseInt(v, 10) || 0)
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
        ) : isPassword && forgotFun ? (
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

      {/* Input container */}
      <div className="relative">
        <input
          id={fieldName}
          type={resolvedType}
          maxLength={maxLength}
          placeholder={placeholder}
          disabled={disabled}
          {...registeredProps}
          {...rest}
          onChange={(e) => {
            if (transform) {
              e.target.value = transform(e.target.value);
            } else if (isNumber) {
              e.target.value = e.target.value.replace(/[^0-9]/g, "");
            }
            if (registeredProps.onChange) {
              registeredProps.onChange(e);
            }
          }}
          className={inputBase}
        />

        {isPassword && (showEye || forgotFun) && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-white transition-none cursor-pointer"
          >
            {showPassword ? <EyeOffIcon /> : <EyeOpenIcon />}
          </button>
        )}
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
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <span>{error.message}</span>
          </p>
        )}
      </div>
    </div>
  );
}

export default FormInput;
