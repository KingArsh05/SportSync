/**
 * @fileoverview Custom Select Component with Animated Dropdown Menu
 * Standardized to h-11 height, matching FormInput, FormDatePicker, and FormPhoneInput.
 */

import { useState, useRef, useEffect } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";
import {
  ChevronDownIcon,
  CheckIcon,
} from "../../icons/common/FormControlIcons";
import { formControlTokens } from "./formControlTokens";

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
  errors: explicitErrors,
  dropdownPlacement = "bottom",
}) {
  const { darkMode } = useTheme();
  const formContext = useFormContext();

  const fieldName = name || id;
  const control = explicitControl || formContext?.control;
  const setValue = explicitSetValue || formContext?.setValue;
  const watch = explicitWatch || formContext?.watch;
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
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const openUp = dropdownPlacement === "top";

  const buttonBase = formControlTokens.getInputClass({
    error: Boolean(error),
    darkMode,
    disabled,
    extra: `flex items-center justify-between gap-2 text-left ${
      disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
    }`,
  });

  // If control is available, use Controller
  if (control) {
    return (
      <div
        className={`w-full flex flex-col relative ${isOpen ? "z-30" : "z-10"} ${className}`}
        ref={containerRef}
      >
        <div className="flex items-center justify-between mb-1.5 h-4.5">
          {label && (
            <label htmlFor={fieldName} className={formControlTokens.label}>
              {Icon && <Icon className={formControlTokens.labelIcon} />}
              <span>{label}</span>
            </label>
          )}
        </div>

        <Controller
          name={fieldName}
          control={control}
          rules={rules}
          render={({ field }) => {
            const selectedOption = normalizedOptions.find(
              (opt) => opt.value === field.value,
            );

            return (
              <div className="relative">
                <button
                  type="button"
                  id={fieldName}
                  name={fieldName}
                  disabled={disabled}
                  onClick={() => !disabled && setIsOpen((prev) => !prev)}
                  className={buttonBase}
                >
                  <span
                    className={`truncate min-w-0 inline-flex items-center gap-1.5 ${
                      selectedOption ? "" : "text-[#8E8271]"
                    }`}
                  >
                    {selectedOption ? selectedOption.label : placeholder}
                  </span>
                  <ChevronDownIcon
                    className={`w-4 h-4 text-[#8E8271] shrink-0 transition-none ${
                      isOpen ? "rotate-180 text-[#C18A49]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    className={formControlTokens.getDropdownMenuClass({
                      darkMode,
                      extra: openUp ? "bottom-full mb-1" : "top-full mt-1",
                    })}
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
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-none ${formControlTokens.getDropdownItemClass(
                            { isSelected, darkMode },
                          )}`}
                        >
                          <span className="truncate inline-flex items-center gap-1.5">
                            {opt.label}
                          </span>
                          {isSelected && (
                            <CheckIcon className="w-3.5 h-3.5 text-[#C18A49] dark:text-[#E9C99B]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }}
        />

        <div className="min-h-4.5 mt-1 flex items-center">
          {error && (
            <p className={formControlTokens.errorText}>
              <svg
                className="w-3 h-3 shrink-0"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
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

  // Fallback: Using setValue/watch
  const currentValue = watch ? watch(fieldName) : undefined;
  const selectedOption = normalizedOptions.find(
    (opt) => opt.value === currentValue,
  );

  return (
    <div
      className={`w-full flex flex-col relative ${isOpen ? "z-30" : "z-10"} ${className}`}
      ref={containerRef}
    >
      <div className="flex items-center justify-between mb-1.5 h-4.5">
        {label && (
          <label htmlFor={fieldName} className={formControlTokens.label}>
            {Icon && <Icon className={formControlTokens.labelIcon} />}
            <span>{label}</span>
          </label>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          id={fieldName}
          name={fieldName}
          disabled={disabled}
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          className={buttonBase}
        >
          <span
            className={`truncate min-w-0 inline-flex items-center gap-1.5 ${
              selectedOption ? "" : "text-[#8E8271]"
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDownIcon
            className={`w-4 h-4 text-[#8E8271] shrink-0 transition-none ${
              isOpen ? "rotate-180 text-[#C18A49]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div
            className={formControlTokens.getDropdownMenuClass({
              darkMode,
              extra: openUp ? "bottom-full mb-1" : "top-full mt-1",
            })}
          >
            {normalizedOptions.map((opt) => {
              const isSelected = opt.value === currentValue;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    if (setValue) {
                      setValue(fieldName, opt.value, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    }
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-none ${formControlTokens.getDropdownItemClass(
                    { isSelected, darkMode },
                  )}`}
                >
                  <span className="truncate inline-flex items-center gap-1.5">
                    {opt.label}
                  </span>
                  {isSelected && (
                    <CheckIcon className="w-3.5 h-3.5 text-[#C18A49] dark:text-[#E9C99B]" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="min-h-4.5 mt-1 flex items-center">
        {error && (
          <p className={formControlTokens.errorText}>
            <svg
              className="w-3 h-3 shrink-0"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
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
      <p className="text-[11px] text-rose-500 font-medium tracking-tight flex items-center gap-1 leading-none">
        <svg
          className="w-3 h-3 shrink-0"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
        <span>{error.message}</span>
      </p>
    </div>
  );
}
export { FormSelect };
