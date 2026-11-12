/**
 * @fileoverview Custom FormTimePicker Component with Configurable Intervals & Formats
 * Standardized to h-11 height, matching FormInput, FormSelect, and FormDatePicker.
 *
 * Supports:
 * - Configurable intervals (e.g. 5, 10, 15, 30, 60 minutes)
 * - 12-hour (e.g., "09:30 AM") vs 24-hour (e.g., "09:30") display format
 * - Custom minTime / maxTime window bounds
 * - Canonical 24-hour "HH:mm" submission value for clean backend/DB storage
 * - Highlight pill + gold checkmark indicator for selected item
 * - Keyboard navigation, auto-scroll to selected item, and click-outside dismissal
 */

import { useState, useRef, useEffect, useMemo } from "react";
import { useFormContext, Controller } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";
import {
  ChevronDownIcon,
  CheckIcon,
} from "../../icons/common/FormControlIcons";
import { formControlTokens } from "./formControlTokens";

/**
 * Format hours & minutes into 12-hour or 24-hour display label
 */
function formatTimeSlot(hours, minutes, format = "24h") {
  const hh24 = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const value24 = `${hh24}:${mm}`;

  if (format === "12h") {
    const period = hours >= 12 ? "PM" : "AM";
    const hours12 = hours % 12 === 0 ? 12 : hours % 12;
    const hh12 = String(hours12).padStart(2, "0");
    return {
      value: value24, // always canonical 24-hour "HH:mm" for DB consistency
      label: `${hh12}:${mm} ${period}`,
    };
  }

  return {
    value: value24,
    label: `${hh24}:${mm}`,
  };
}

/**
 * Parses time string (HH:mm) into total minutes from midnight
 */
function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return null;
  const match = timeStr.trim().match(/^([01]\d|2[0-3]):([0-5]\d)/);
  if (!match) return null;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  return hours * 60 + minutes;
}

export function FormTimePicker({
  name,
  id,
  label,
  icon: Icon,
  placeholder = "Select event time",
  interval = 30, // in minutes (e.g., 5, 15, 30, 60)
  format = "24h", // "12h" | "24h"
  minTime = "00:00",
  maxTime = "23:59",
  rules,
  className = "",
  disabled = false,
  control: explicitControl,
  setValue: explicitSetValue,
  watch: explicitWatch,
  errors: explicitErrors,
  dropdownPlacement = "bottom",
  helperText,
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
  const menuRef = useRef(null);

  const getNestedError = (obj, path) => {
    if (!obj || !path) return null;
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const error = getNestedError(errors, fieldName);

  // Generate slots on the basis of interval, format, minTime, and maxTime
  const timeSlots = useMemo(() => {
    const slots = [];
    const step = Math.max(1, parseInt(interval, 10) || 30);
    const minMinutes = parseTimeToMinutes(minTime) ?? 0;
    const maxMinutes = parseTimeToMinutes(maxTime) ?? 24 * 60 - 1;

    for (let m = 0; m < 24 * 60; m += step) {
      if (m >= minMinutes && m <= maxMinutes) {
        const hours = Math.floor(m / 60);
        const minutes = m % 60;
        slots.push(formatTimeSlot(hours, minutes, format));
      }
    }
    return slots;
  }, [interval, format, minTime, maxTime]);

  // Click outside listener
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

  // Scroll active item into view when opening
  useEffect(() => {
    if (isOpen && menuRef.current) {
      const activeEl = menuRef.current.querySelector('[data-selected="true"]');
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [isOpen]);

  const openUp = dropdownPlacement === "top";

  const buttonBase = formControlTokens.getInputClass({
    error: Boolean(error),
    darkMode,
    disabled,
    extra: `flex items-center justify-between gap-2 text-left ${
      disabled ? "opacity-60 cursor-not-allowed select-none" : "cursor-pointer"
    }`,
  });

  // When control is available (Recommended Controller flow)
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
            const selectedSlot = timeSlots.find(
              (slot) => slot.value === field.value,
            );

            // Display human-readable label or fallback to raw value
            const displayLabel = selectedSlot
              ? selectedSlot.label
              : field.value || placeholder;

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
                    className={`truncate min-w-0 ${
                      field.value ? "" : "text-[#8E8271]"
                    }`}
                  >
                    {displayLabel}
                  </span>
                  <ChevronDownIcon
                    className={`w-4 h-4 text-[#8E8271] shrink-0 transition-none ${
                      isOpen ? "rotate-180 text-[#C18A49]" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    ref={menuRef}
                    className={formControlTokens.getDropdownMenuClass({
                      darkMode,
                      extra: openUp ? "bottom-full mb-1" : "top-full mt-1",
                    })}
                  >
                    {timeSlots.map((slot) => {
                      const isSelected = slot.value === field.value;
                      return (
                        <button
                          key={slot.value}
                          type="button"
                          data-selected={isSelected}
                          onClick={() => {
                            field.onChange(slot.value);
                            setIsOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-none ${formControlTokens.getDropdownItemClass(
                            { isSelected, darkMode },
                          )}`}
                        >
                          <span className="truncate">{slot.label}</span>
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

        {/* Helper text when no error */}
        {!error && helperText && (
          <p className={formControlTokens.helperText}>{helperText}</p>
        )}

        {/* Error message slot with stable height */}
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

  // Fallback: Using setValue / watch
  const currentValue = watch ? watch(fieldName) : undefined;
  const selectedSlot = timeSlots.find((slot) => slot.value === currentValue);
  const displayLabel = selectedSlot
    ? selectedSlot.label
    : currentValue || placeholder;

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
            className={`truncate min-w-0 ${
              currentValue ? "" : "text-[#8E8271]"
            }`}
          >
            {displayLabel}
          </span>
          <ChevronDownIcon
            className={`w-4 h-4 text-[#8E8271] shrink-0 transition-none ${
              isOpen ? "rotate-180 text-[#C18A49]" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div
            ref={menuRef}
            className={formControlTokens.getDropdownMenuClass({
              darkMode,
              extra: openUp ? "bottom-full mb-1" : "top-full mt-1",
            })}
          >
            {timeSlots.map((slot) => {
              const isSelected = slot.value === currentValue;
              return (
                <button
                  key={slot.value}
                  type="button"
                  data-selected={isSelected}
                  onClick={() => {
                    if (setValue) {
                      setValue(fieldName, slot.value, {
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
                  <span className="truncate">{slot.label}</span>
                  {isSelected && (
                    <CheckIcon className="w-3.5 h-3.5 text-[#C18A49] dark:text-[#E9C99B]" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!error && helperText && (
        <p className={formControlTokens.helperText}>{helperText}</p>
      )}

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

export default FormTimePicker;

