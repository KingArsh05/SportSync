/**
 * @fileoverview Custom Select Component with Animated Dropdown Menu
 * Standardized to h-11 height, matching FormInput, FormDatePicker, and FormPhoneInput.
 */

import { useState, useRef, useEffect } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";
import { ChevronDownIcon, CheckIcon } from "../../icons/common/FormControlIcons";

export default function FormSelect({
  name,
  id,
  label,
  icon: Icon,
  placeholder = "Select an option",
  options = [],
  rules,
  className = "",
  disabled = false,
  control: explicitControl,
  setValue: explicitSetValue,
  watch: explicitWatch,
  register: explicitRegister,
  errors: explicitErrors,
  dropdownPlacement = "bottom",
}) {
  const { darkMode } = useTheme();
  const formContext = useFormContext();

  const fieldName = name || id;
  const control = explicitControl || formContext?.control;
  const setValue = explicitSetValue || formContext?.setValue;
  const watch = explicitWatch || formContext?.watch;
  const register = explicitRegister || formContext?.register;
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

  const openUp = dropdownPlacement === "top" || id === "year";

  const buttonBase = `w-full h-11 px-3.5 rounded-xl border text-sm flex items-center justify-between gap-2 text-left outline-none transition-none font-medium ${
    disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
  } ${
    error
      ? "border-rose-500 bg-rose-500/5 text-rose-500 focus:border-rose-500"
      : darkMode
      ? "bg-[#0f1d38] border-white/10 text-white focus:border-sky-500"
      : "bg-slate-50 border-slate-200 text-slate-900 focus:border-sky-500"
  }`;

  // If control is available, use Controller
  if (control) {
    return (
      <div
        className={`w-full flex flex-col relative ${isOpen ? "z-30" : "z-10"} ${className}`}
        ref={containerRef}
      >
        <div className="flex items-center justify-between mb-1.5 h-4.5">
          {label && (
            <label htmlFor={id} className="text-xs font-semibold">
              {label}
            </label>
          )}
        </div>

        <Controller
          name={fieldName}
          control={control}
          rules={rules}
          render={({ field }) => {
            const selectedOption = normalizedOptions.find(
              (opt) => opt.value === field.value
            );

            return (
              <div className="relative">
                <button
                  type="button"
                  id={id}
                  disabled={disabled}
                  onClick={() => !disabled && setIsOpen((prev) => !prev)}
                  className={buttonBase}
                >
                  <span
                    className={`truncate min-w-0 ${
                      selectedOption
                        ? ""
                        : darkMode
                        ? "text-slate-500"
                        : "text-slate-400"
                    }`}
                  >
                    {selectedOption ? selectedOption.label : placeholder}
                  </span>
                  <ChevronDownIcon
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-none ${
                      isOpen ? "rotate-180 text-sky-500" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    className={`absolute left-0 right-0 z-50 rounded-xl border shadow-xl p-1.5 max-h-56 overflow-y-auto ${
                      openUp ? "bottom-full mb-1" : "top-full mt-1"
                    } ${
                      darkMode
                        ? "bg-[#0b1528] border-white/10 text-white shadow-black/60"
                        : "bg-white border-slate-200 text-slate-900 shadow-slate-300/40"
                    }`}
                  >
                    {normalizedOptions.map((opt) => {
                      const isSelected = opt.value === field.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            field.onChange(opt.value);
                            setIsOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-none ${
                            isSelected
                              ? darkMode
                                ? "bg-sky-500/15 text-sky-400 font-semibold"
                                : "bg-sky-50 text-sky-600 font-semibold"
                              : darkMode
                              ? "hover:bg-white/5 text-slate-200"
                              : "hover:bg-slate-100 text-slate-700"
                          }`}
                        >
                          <span className="truncate">{opt.label}</span>
                          {isSelected && <CheckIcon className="w-3.5 h-3.5 text-sky-500" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }}
        />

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

  // Fallback: Using setValue/watch
  const currentValue = watch ? watch(fieldName) : undefined;
  const selectedOption = normalizedOptions.find((opt) => opt.value === currentValue);

  return (
    <div
      className={`w-full flex flex-col relative ${isOpen ? "z-30" : "z-10"} ${className}`}
      ref={containerRef}
    >
      <div className="flex items-center justify-between mb-1.5 h-4.5">
        {label && (
          <label htmlFor={id} className="text-xs font-semibold">
            {label}
          </label>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          id={id}
          disabled={disabled}
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          className={buttonBase}
        >
          <span
            className={`truncate min-w-0 ${
              selectedOption
                ? ""
                : darkMode
                ? "text-slate-500"
                : "text-slate-400"
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDownIcon
            className={`w-4 h-4 text-slate-400 shrink-0 transition-none ${
              isOpen ? "rotate-180 text-sky-500" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div
            className={`absolute left-0 right-0 z-50 rounded-xl border shadow-xl p-1.5 max-h-56 overflow-y-auto ${
              openUp ? "bottom-full mb-1" : "top-full mt-1"
            } ${
              darkMode
                ? "bg-[#0b1528] border-white/10 text-white shadow-black/60"
                : "bg-white border-slate-200 text-slate-900 shadow-slate-300/40"
            }`}
          >
            {normalizedOptions.map((opt) => {
              const isSelected = opt.value === currentValue;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    if (setValue) {
                      setValue(fieldName, opt.value, { shouldValidate: true, shouldDirty: true });
                    }
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-none ${
                    isSelected
                      ? darkMode
                        ? "bg-sky-500/15 text-sky-400 font-semibold"
                        : "bg-sky-50 text-sky-600 font-semibold"
                      : darkMode
                      ? "hover:bg-white/5 text-slate-200"
                      : "hover:bg-slate-100 text-slate-700"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <CheckIcon className="w-3.5 h-3.5 text-sky-500" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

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
export { FormSelect };
