import React, { useState, useRef, useEffect } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { useTheme } from "../context/ThemeContext";

// Native SVG Icons to replace external dependencies without bundling issues
function ChevronDownIcon({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function CheckIcon({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function MinusIcon({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
    </svg>
  );
}

function PlusIcon({ className }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  );
}

function EyeOpenIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
      />
    </svg>
  );
}

/**
 * Custom Input Component connected to React Hook Form
 */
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

  const inputBase = `w-full rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200 border ${
    isPassword ? "pr-11" : ""
  } ${
    error
      ? darkMode
        ? "!bg-rose-950/25 !border-rose-500/80 text-white placeholder:text-rose-300/40 focus:!border-rose-500 focus:ring-4 focus:ring-rose-500/20 autofill:shadow-[inset_0_0_0px_1000px_#270711] autofill:[-webkit-text-fill-color:#ffffff]"
        : "!bg-rose-50/70 !border-rose-400 text-slate-900 placeholder:text-rose-400/60 focus:!border-rose-500 focus:ring-4 focus:ring-rose-500/15 autofill:shadow-[inset_0_0_0px_1000px_#fff1f2] autofill:[-webkit-text-fill-color:#0f172a]"
      : darkMode
        ? "bg-[#0c1933]/70 hover:bg-[#0e1e3d]/80 focus:bg-[#0c1933] border-slate-700/60 hover:border-slate-600 text-slate-100 placeholder:text-slate-400/60 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20 autofill:shadow-[inset_0_0_0px_1000px_#0c1933] autofill:[-webkit-text-fill-color:#f1f5f9]"
        : "bg-slate-50/70 hover:bg-slate-100/70 focus:bg-white border-slate-200/90 hover:border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15 shadow-xs autofill:shadow-[inset_0_0_0px_1000px_#f8fafc] autofill:[-webkit-text-fill-color:#0f172a]"
  } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`;

  const labelClass = `block text-sm font-bold tracking-normal ${
    darkMode ? "text-slate-200" : "text-slate-700"
  }`;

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
    <div className={`w-full relative pb-5 ${className}`}>
      <div className="flex items-center justify-between mb-1.5">
        {label && (
          <label htmlFor={fieldName} className={`flex items-center gap-1.5 ${labelClass}`}>
            {Icon && <Icon className="w-4 h-4 text-cyan-500 shrink-0" />}
            <span>{label}</span>
            {optional && (
              <span
                className={`text-[11px] font-normal ${
                  darkMode ? "text-slate-400" : "text-slate-400"
                }`}
              >
                (optional)
              </span>
            )}
          </label>
        )}

        {isPassword && forgotFun && (
          <button
            type="button"
            onClick={handleForgotClick}
            disabled={forgotLoading}
            className={`text-xs font-semibold transition-colors duration-200 flex items-center gap-1 cursor-pointer select-none ${
              forgotLoading
                ? "text-slate-400 cursor-not-allowed"
                : darkMode
                ? "text-cyan-400 hover:text-cyan-300"
                : "text-cyan-600 hover:text-cyan-700"
            }`}
          >
            {forgotLoading ? (
              <>
                <svg
                  className="animate-spin h-3 w-3 text-cyan-500"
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
                <span>Processing...</span>
              </>
            ) : (
              "Forgot Password?"
            )}
          </button>
        )}
      </div>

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
            className={`absolute inset-y-0 right-0 flex items-center pr-3.5 transition-colors cursor-pointer ${
              darkMode ? "text-slate-400 hover:text-white" : "text-slate-400 hover:text-slate-700"
            }`}
          >
            {showPassword ? <EyeOffIcon /> : <EyeOpenIcon />}
          </button>
        )}
      </div>

      {error && (
        <p className="absolute bottom-0.5 left-0.5 text-[11px] text-rose-500 font-medium tracking-tight flex items-center gap-1 leading-none">
          <svg className="w-3 h-3 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <span>{error.message}</span>
        </p>
      )}
    </div>
  );
}

/**
 * Custom Select Component built natively and connected to React Hook Form via Controller
 */
export function FormSelect({
  name,
  id,
  label,
  icon: Icon,
  options = [],
  rules,
  className = "",
  disabled = false,
  errors: explicitErrors,
  register,
  dropdownPlacement = "bottom",
  ...rest
}) {
  const { darkMode } = useTheme();
  const formContext = useFormContext();

  const fieldName = name || id;
  const control = formContext?.control;
  const errors = explicitErrors || formContext?.formState?.errors;

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const getNestedError = (obj, path) => {
    if (!obj || !path) return null;
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const error = getNestedError(errors, fieldName);

  // Normalize options to { value, label } format
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === "object" && opt !== null) {
      return { value: opt.value, label: opt.label || opt.value };
    }
    return { value: opt, label: String(opt) };
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const labelClass = `block text-sm font-bold tracking-normal ${
    darkMode ? "text-slate-200" : "text-slate-700"
  }`;

  if (!control) {
    // Fallback if rendered outside FormProvider
    return null;
  }

  const openUp = dropdownPlacement === "top" || id === "year";

  return (
    <div className={`w-full relative pb-5 ${isOpen ? "z-30" : "z-10"} ${className}`} ref={containerRef}>
      {label && (
        <label className={`flex items-center gap-1.5 ${labelClass} mb-1.5`}>
          {Icon && <Icon className="w-4 h-4 text-cyan-500" />}
          {label}
        </label>
      )}

      <Controller
        name={fieldName}
        control={control}
        rules={rules}
        render={({ field }) => {
          const selectedOption = normalizedOptions.find((opt) => opt.value === field.value);

          return (
            <div className="relative">
              <button
                type="button"
                disabled={disabled}
                onClick={() => !disabled && setIsOpen((prev) => !prev)}
                className={`w-full h-12 rounded-xl px-3 sm:px-4 text-sm flex items-center justify-between gap-2 transition-all duration-200 text-left outline-none border ${
                  disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                } ${
                  error
                    ? darkMode
                      ? "!bg-rose-950/25 !border-rose-500/80 text-white focus:!border-rose-500 focus:ring-4 focus:ring-rose-500/20"
                      : "!bg-rose-50/70 !border-rose-400 text-slate-900 focus:!border-rose-500 focus:ring-4 focus:ring-rose-500/15"
                    : darkMode
                      ? "bg-[#0c1933]/70 hover:bg-[#0e1e3d]/80 border-slate-700/60 hover:border-slate-600 text-slate-100 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20"
                      : "bg-slate-50/70 hover:bg-slate-100/70 focus:bg-white border-slate-200/90 hover:border-slate-300 text-slate-900 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15 shadow-xs"
                }`}
              >
                <span
                  className={`truncate min-w-0 ${
                    selectedOption
                      ? ""
                      : darkMode
                        ? "text-slate-400"
                        : "text-slate-400"
                  }`}
                >
                  {selectedOption ? selectedOption.label : `Select ${label || "option"}`}
                </span>
                <ChevronDownIcon
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isOpen
                      ? "rotate-180 text-cyan-500"
                      : error
                        ? "text-rose-500"
                        : darkMode
                          ? "text-slate-400"
                          : "text-slate-400"
                  }`}
                />
              </button>

              {isOpen && (
                <div
                  className={`absolute ${
                    openUp ? "bottom-full mb-1.5" : "top-full mt-1.5"
                  } left-0 min-w-full w-max max-w-[340px] z-50 rounded-xl border shadow-xl overflow-hidden py-1 backdrop-blur-md transition-all duration-150 ${
                    darkMode
                      ? "bg-[#0c1933] border-slate-700/80 text-slate-100 shadow-black/60"
                      : "bg-white border-slate-200 text-slate-900 shadow-slate-200/80"
                  }`}
                >
                  <div className="max-h-48 overflow-y-auto">
                    {normalizedOptions.map((opt) => {
                      const isSelected = field.value === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            field.onChange(opt.value);
                            setIsOpen(false);
                          }}
                          className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold transition-colors text-left cursor-pointer ${
                            isSelected
                              ? darkMode
                                ? "bg-cyan-500/20 text-cyan-300 font-bold"
                                : "bg-cyan-50 text-cyan-700 font-bold"
                              : darkMode
                                ? "text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300"
                                : "text-slate-800 hover:bg-cyan-50/60 hover:text-cyan-700"
                          }`}
                        >
                          <span className="w-4 h-4 flex items-center justify-center shrink-0">
                            {isSelected && (
                              <CheckIcon className="w-4 h-4 text-cyan-500" />
                            )}
                          </span>
                          <span className="flex-1 whitespace-normal text-left">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        }}
      />

      {error && (
        <p className="absolute bottom-0.5 left-0.5 text-[11px] text-rose-500 font-medium tracking-tight whitespace-nowrap flex items-center gap-1 leading-none">
          <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <span>{error.message}</span>
        </p>
      )}
    </div>
  );
}

/**
 * Custom Stepper Number Input connected to React Hook Form via Controller
 */
export function FormNumberStepper({
  name,
  id,
  label,
  icon: Icon,
  rules,
  min = 0,
  max,
  step = 1,
  className = "",
}) {
  const { darkMode } = useTheme();
  const formContext = useFormContext();

  const fieldName = name || id;
  const control = formContext?.control;
  const errors = formContext?.formState?.errors;

  const getNestedError = (obj, path) => {
    if (!obj || !path) return null;
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const error = getNestedError(errors, fieldName);

  const labelClass = `block text-[13px] font-semibold tracking-normal ${
    darkMode ? "text-slate-200" : "text-slate-700"
  }`;

  if (!control) return null;

  return (
    <div className={`w-full relative pb-5 ${className}`}>
      {label && (
        <label className={`flex items-center gap-1.5 ${labelClass} mb-1.5`}>
          {Icon && <Icon className="w-4 h-4 text-cyan-500" />}
          {label}
        </label>
      )}

      <Controller
        name={fieldName}
        control={control}
        rules={rules}
        render={({ field }) => {
          const currentVal =
            field.value !== undefined && field.value !== "" ? field.value : "0";
          const num = parseInt(currentVal, 10) || 0;

          const increment = () => {
            if (max !== undefined && num >= max) return;
            const next = max !== undefined ? Math.min(max, num + step) : num + step;
            field.onChange(next);
          };

          const decrement = () => {
            if (num <= min) return;
            const next = Math.max(min, num - step);
            field.onChange(next);
          };

          return (
            <div
              className={`flex items-center rounded-xl border h-12 transition-all duration-200 ${
                error
                  ? darkMode
                    ? "!bg-rose-950/25 !border-rose-500/80"
                    : "!bg-rose-50/70 !border-rose-400"
                  : darkMode
                    ? "bg-[#0c1933]/70 border-slate-700/60 hover:border-slate-600"
                    : "bg-slate-50/70 border-slate-200/90 hover:border-slate-300 shadow-xs"
              }`}
            >
              <button
                type="button"
                onClick={decrement}
                disabled={num <= min}
                className={`flex items-center justify-center w-10 h-full shrink-0 transition-all duration-150 border-r rounded-l-xl ${
                  darkMode
                    ? "border-slate-700/60 text-slate-400 hover:bg-white/5 hover:text-cyan-400 disabled:opacity-30"
                    : "border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-cyan-600 disabled:opacity-30"
                } disabled:cursor-not-allowed cursor-pointer`}
              >
                <MinusIcon className="w-4 h-4" />
              </button>

              <input
                type="text"
                inputMode="numeric"
                value={currentVal}
                placeholder="0"
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, "");
                  const stripped = raw.replace(/^0+/, "");
                  if (stripped === "") {
                    field.onChange(0);
                    return;
                  }
                  const parsed = parseInt(stripped, 10) || 0;
                  if (max !== undefined && parsed > max) {
                    field.onChange(max);
                    return;
                  }
                  field.onChange(parsed);
                }}
                className={`flex-1 min-w-0 text-center text-sm font-normal bg-transparent outline-none placeholder:text-slate-400 ${
                  darkMode ? "text-white" : "text-slate-900"
                }`}
              />

              <button
                type="button"
                onClick={increment}
                disabled={max !== undefined && num >= max}
                className={`flex items-center justify-center w-10 h-full shrink-0 transition-all duration-150 border-l rounded-r-xl ${
                  darkMode
                    ? "border-slate-700/60 text-slate-400 hover:bg-white/5 hover:text-cyan-400 disabled:opacity-30"
                    : "border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-cyan-600 disabled:opacity-30"
                } disabled:cursor-not-allowed cursor-pointer`}
              >
                <PlusIcon className="w-4 h-4" />
              </button>
            </div>
          );
        }}
      />

      {error && (
        <p className="absolute bottom-0.5 left-0.5 text-[11px] text-rose-500 font-medium tracking-tight flex items-center gap-1 leading-none">
          <svg className="w-3 h-3 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <span>{error.message}</span>
        </p>
      )}
    </div>
  );
}

/**
 * Custom Textarea Component connected to React Hook Form
 */
export function FormTextarea({
  name,
  id,
  label,
  placeholder,
  rules,
  rows = 3,
  optional = false,
  className = "",
}) {
  const { darkMode } = useTheme();
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const fieldName = name || id;

  const getNestedError = (obj, path) => {
    if (!obj || !path) return null;
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const error = getNestedError(errors, fieldName);

  const textareaBase = `w-full rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200 border resize-y ${
    error
      ? darkMode
        ? "!bg-rose-950/25 !border-rose-500/80 text-white placeholder:text-rose-300/40 focus:!border-rose-500 focus:ring-4 focus:ring-rose-500/20"
        : "!bg-rose-50/70 !border-rose-400 text-slate-900 placeholder:text-rose-400/60 focus:!border-rose-500 focus:ring-4 focus:ring-rose-500/15"
      : darkMode
        ? "bg-[#0c1933]/70 hover:bg-[#0e1e3d]/80 focus:bg-[#0c1933] border-slate-700/60 hover:border-slate-600 text-slate-100 placeholder:text-slate-400/60 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20"
        : "bg-slate-50/70 hover:bg-slate-100/70 focus:bg-white border-slate-200/90 hover:border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15 shadow-xs"
  }`;

  const labelClass = `block text-[13px] font-semibold tracking-normal ${
    darkMode ? "text-slate-200" : "text-slate-700"
  }`;

  return (
    <div className={`w-full relative pb-5 ${className}`}>
      {label && (
        <label className={`${labelClass} mb-1.5`}>
          {label}{" "}
          {optional && (
            <span
              className={`text-[11px] font-normal ${
                darkMode ? "text-white/40" : "text-slate-400"
              }`}
            >
              (optional)
            </span>
          )}
        </label>
      )}

      <textarea
        rows={rows}
        placeholder={placeholder}
        {...register(fieldName, rules)}
        className={textareaBase}
      />

      {error && (
        <p className="absolute bottom-0 left-0 text-xs text-rose-500 font-medium tracking-tight">
          {error.message}
        </p>
      )}
    </div>
  );
}

/**
 * Universal polymorphic FormControl component:
 * Adapts existing codebase usages seamlessly to the new design architecture
 */
export default function FormControl({ as = "input", ...props }) {
  if (as === "select") return <FormSelect {...props} />;
  if (as === "textarea") return <FormTextarea {...props} />;
  if (as === "stepper") return <FormNumberStepper {...props} />;
  return <FormInput {...props} />;
}

FormControl.Input = FormInput;
FormControl.Select = FormSelect;
FormControl.NumberStepper = FormNumberStepper;
FormControl.Textarea = FormTextarea;
