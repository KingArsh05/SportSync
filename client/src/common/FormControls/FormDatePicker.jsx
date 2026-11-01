import { useState, useRef, useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  CheckIcon,
} from "../../icons/common/FormControlIcons";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAYS_OF_WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function formatHumanReadableDate(year, month, day) {
  if (!year || month === undefined || !day) return "";
  const monthName = MONTH_NAMES[month];
  return `${day} ${monthName} ${year}`;
}

function toIsoDate(year, month, day) {
  const mm = String(month + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
}

function parseDateInput(str) {
  if (!str) return null;
  const cleaned = str.trim();

  // YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    const [y, m, d] = cleaned.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    if (
      date.getFullYear() === y &&
      date.getMonth() === m - 1 &&
      date.getDate() === d
    ) {
      return { year: y, month: m - 1, day: d };
    }
  }

  // DD/MM/YYYY or DD-MM-YYYY
  if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(cleaned)) {
    const parts = cleaned.split(/[/-]/).map(Number);
    const d = parts[0];
    const m = parts[1] - 1;
    const y = parts[2];
    const date = new Date(y, m, d);
    if (
      date.getFullYear() === y &&
      date.getMonth() === m &&
      date.getDate() === d
    ) {
      return { year: y, month: m, day: d };
    }
  }

  return null;
}

/**
 * ============================================================================
 * FormDatePicker - Custom Date Picker with Inline Display & Popover
 * ============================================================================
 *
 * HOW TO USE:
 * -----------
 * 1) With Explicit Props:
 * ```jsx
 * <FormDatePicker
 *   label="Date of Birth"
 *   id="date_of_birth"
 *   register={register}
 *   setValue={setValue}
 *   watch={watch}
 *   rules={{ required: "Date of birth is required" }}
 *   minAge={16}
 *   maxAge={25}
 *   errors={errors}
 * />
 * ```
 *
 * 2) Inside a Form Wrapped with <FormProvider {...methods}>:
 * ```jsx
 * <FormDatePicker
 *   label="Event Date"
 *   id="event_date"
 *   rules={{ required: "Event date is required" }}
 * />
 * ```
 *
 * Features:
 * - Displays formatted text inside the input box (e.g. "5 February 2006").
 * - Supports typing with auto-slash insertion ("05/02/2006").
 * - Custom month & year jump dropdowns.
 * - Stores clean ISO `YYYY-MM-DD` string in React Hook Form.
 */
export function FormDatePicker({
  name,
  id,
  label,
  rules,
  optional = false,
  className = "",
  disabled = false,
  minAge = 16,
  maxAge = 25,
  minYear,
  maxYear,
  errors: explicitErrors,
  register: explicitRegister,
  setValue: explicitSetValue,
  watch: explicitWatch,
  helperText,
}) {
  const { darkMode } = useTheme();
  const formContext = useFormContext();

  const fieldName = name || id;
  const register = explicitRegister || formContext?.register;
  const setValue = explicitSetValue || formContext?.setValue;
  const watch = explicitWatch || formContext?.watch;
  const errors = explicitErrors || formContext?.formState?.errors;

  const getNestedError = (obj, path) => {
    if (!obj || !path) return null;
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const error = getNestedError(errors, fieldName);
  const rawValue = watch ? watch(fieldName) : "";

  // Year bounds
  const currentYear = new Date().getFullYear();
  const computedMaxYear = maxYear || currentYear - minAge;
  const computedMinYear = minYear || currentYear - maxAge;

  // Calendar popover & display state
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typedBuffer, setTypedBuffer] = useState("");

  const parsedCurrent = parseDateInput(rawValue);
  const [viewYearState, setViewYearState] = useState(null);
  const [viewMonthState, setViewMonthState] = useState(null);

  const viewYear =
    viewYearState ?? (parsedCurrent ? parsedCurrent.year : computedMaxYear);
  const viewMonth =
    viewMonthState ?? (parsedCurrent ? parsedCurrent.month : 0);

  const [activeDropdown, setActiveDropdown] = useState(null); // 'month' | 'year' | null
  const popoverRef = useRef(null);

  // Close calendar popover on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setIsOpen(false);
        setActiveDropdown(null);
        setIsTyping(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  // Derived selected date & formatted display
  const parsedSelection = parseDateInput(rawValue);
  const humanReadableDate = parsedSelection
    ? formatHumanReadableDate(
        parsedSelection.year,
        parsedSelection.month,
        parsedSelection.day
      )
    : "";

  const displayInputValue = isTyping
    ? typedBuffer
    : humanReadableDate || "";

  // Generate days in viewed month
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  // Year list for dropdown selection
  const yearOptions = [];
  const startYr = Math.min(computedMinYear, 1970);
  const endYr = Math.max(computedMaxYear, currentYear);
  for (let yr = endYr; yr >= startYr; yr--) {
    yearOptions.push(yr);
  }

  // Handle manual typing with auto-slash insertion
  const handleTextChange = (e) => {
    setIsTyping(true);
    let input = e.target.value.replace(/[^\d/]/g, "");

    // Auto add slashes: DD/MM/YYYY
    if (input.length === 2 && !input.includes("/")) {
      input = `${input}/`;
    } else if (input.length === 5 && input.split("/").length === 2) {
      input = `${input}/`;
    }

    setTypedBuffer(input);

    const parsed = parseDateInput(input);
    if (parsed) {
      const iso = toIsoDate(parsed.year, parsed.month, parsed.day);
      setViewYearState(parsed.year);
      setViewMonthState(parsed.month);
      if (setValue) {
        setValue(fieldName, iso, { shouldValidate: true, shouldDirty: true });
      }
    } else if (input.length === 0) {
      if (setValue) {
        setValue(fieldName, "", { shouldValidate: true, shouldDirty: true });
      }
    }
  };

  // Select day from visual calendar
  const handleSelectDay = (day) => {
    const iso = toIsoDate(viewYear, viewMonth, day);
    setIsTyping(false);
    setTypedBuffer("");

    if (setValue) {
      setValue(fieldName, iso, { shouldValidate: true, shouldDirty: true });
    }
    setIsOpen(false);
    setActiveDropdown(null);
  };

  // Prev / Next month navigation
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonthState(11);
      setViewYearState((prev) => (prev ?? viewYear) - 1);
    } else {
      setViewMonthState((prev) => (prev ?? viewMonth) - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonthState(0);
      setViewYearState((prev) => (prev ?? viewYear) + 1);
    } else {
      setViewMonthState((prev) => (prev ?? viewMonth) + 1);
    }
  };

  const inputBase = `w-full h-11 rounded-xl px-3.5 text-sm outline-none border cursor-text pr-11 transition-none font-medium ${
    error
      ? "border-rose-500 bg-rose-500/5 text-rose-500 focus:border-rose-500"
      : darkMode
      ? "bg-[#0f1d38] border-white/10 text-white placeholder:text-slate-500 focus:border-sky-500"
      : "bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-sky-500"
  } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`;

  return (
    <div className={`w-full flex flex-col relative ${className}`} ref={popoverRef}>
      {/* Hidden input registered into react-hook-form */}
      {register && (
        <input
          type="hidden"
          {...register(fieldName, {
            ...rules,
            validate: (val) => {
              if (rules?.required && !val) {
                return typeof rules.required === "string"
                  ? rules.required
                  : "Date is required";
              }
              if (val) {
                const parsed = parseDateInput(val);
                if (!parsed) return "Invalid date format";
                const birthYear = parsed.year;
                const athleteAge = currentYear - birthYear;
                if (athleteAge < minAge || athleteAge > maxAge) {
                  return `Collegiate athlete must be between ${minAge} and ${maxAge} years old`;
                }
              }
              return true;
            },
          })}
        />
      )}

      {/* Label */}
      <div className="flex items-center justify-between mb-1.5 h-4.5">
        {label && (
          <label
            htmlFor={fieldName}
            className="flex items-center gap-1.5 text-xs font-semibold"
          >
            <span>{label}</span>
            {optional && (
              <span className="text-[10px] font-normal text-slate-400">
                (optional)
              </span>
            )}
          </label>
        )}
      </div>

      {/* Input container with Calendar icon trigger */}
      <div className="relative">
        <input
          id={fieldName}
          type="text"
          value={displayInputValue}
          placeholder="DD / MM / YYYY"
          onChange={handleTextChange}
          onFocus={() => {
            setIsTyping(true);
            if (parsedSelection) {
              const dd = String(parsedSelection.day).padStart(2, "0");
              const mm = String(parsedSelection.month + 1).padStart(2, "0");
              setTypedBuffer(`${dd}/${mm}/${parsedSelection.year}`);
            }
            setIsOpen(true);
          }}
          onBlur={() => {
            setIsTyping(false);
          }}
          disabled={disabled}
          maxLength={10}
          className={inputBase}
        />

        {/* Calendar Trigger Icon */}
        <button
          type="button"
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
          tabIndex={-1}
          aria-label="Open calendar picker"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-sky-500 dark:hover:text-sky-400 transition-none cursor-pointer"
        >
          <CalendarIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Helper text if no error */}
      {!error && helperText && (
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          {helperText}
        </p>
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

      {/* ================= CALENDAR POPOVER ================= */}
      {isOpen && (
        <div
          className={`absolute top-full mt-1.5 right-0 z-50 p-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl w-72 sm:w-80 select-none ${
            darkMode
              ? "bg-[#0b162c]/95 border-sky-500/20 text-white shadow-black/80"
              : "bg-white/98 border-slate-200 text-slate-900 shadow-slate-300/50"
          }`}
        >
          {/* Calendar Header with Month & Year Selectors */}
          <div className="flex items-center justify-between gap-1.5 mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className={`p-1.5 rounded-lg cursor-pointer ${
                darkMode ? "hover:bg-slate-800" : "hover:bg-slate-100"
              }`}
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>

            {/* Month & Year Jump Custom Select Triggers */}
            <div className="flex items-center gap-1.5 text-xs font-bold relative">
              {/* Custom Month Select */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setActiveDropdown((prev) => (prev === "month" ? null : "month"))
                  }
                  className={`h-7.5 px-2.5 rounded-lg border flex items-center gap-1.5 text-xs font-semibold cursor-pointer outline-none shadow-2xs ${
                    darkMode
                      ? "bg-[#0f1d38] border-white/10 text-white hover:bg-[#16274a] hover:border-sky-500/30"
                      : "bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100 hover:border-slate-300"
                  }`}
                >
                  <span>{MONTH_NAMES[viewMonth]}</span>
                  <ChevronDownIcon
                    className={`w-3 h-3 text-slate-400 transition-transform ${
                      activeDropdown === "month" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {activeDropdown === "month" && (
                  <div
                    className={`absolute top-full left-0 mt-1 z-50 w-32 max-h-48 overflow-y-auto rounded-xl border shadow-xl p-1 backdrop-blur-xl ${
                      darkMode
                        ? "bg-[#0b162c] border-sky-500/20 text-white shadow-black/80"
                        : "bg-white border-slate-200 text-slate-900 shadow-slate-300/50"
                    }`}
                  >
                    {MONTH_NAMES.map((name, idx) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => {
                          setViewMonthState(idx);
                          setActiveDropdown(null);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer ${
                          viewMonth === idx
                            ? "bg-cyan-500 text-white font-bold"
                            : darkMode
                            ? "hover:bg-slate-800 text-slate-200"
                            : "hover:bg-slate-100 text-slate-800"
                        }`}
                      >
                        <span>{name}</span>
                        {viewMonth === idx && <CheckIcon className="w-3.5 h-3.5 text-white" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Custom Year Select */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setActiveDropdown((prev) => (prev === "year" ? null : "year"))
                  }
                  className={`h-7.5 px-2.5 rounded-lg border flex items-center gap-1.5 text-xs font-semibold cursor-pointer outline-none shadow-2xs ${
                    darkMode
                      ? "bg-[#0f1d38] border-white/10 text-white hover:bg-[#16274a] hover:border-sky-500/30"
                      : "bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100 hover:border-slate-300"
                  }`}
                >
                  <span>{viewYear}</span>
                  <ChevronDownIcon
                    className={`w-3 h-3 text-slate-400 transition-transform ${
                      activeDropdown === "year" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {activeDropdown === "year" && (
                  <div
                    className={`absolute top-full left-0 mt-1 z-50 w-24 max-h-48 overflow-y-auto rounded-xl border shadow-xl p-1 backdrop-blur-xl ${
                      darkMode
                        ? "bg-[#0b162c] border-sky-500/20 text-white shadow-black/80"
                        : "bg-white border-slate-200 text-slate-900 shadow-slate-300/50"
                    }`}
                  >
                    {yearOptions.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setViewYearState(yr);
                          setActiveDropdown(null);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between cursor-pointer ${
                          viewYear === yr
                            ? "bg-cyan-500 text-white font-bold"
                            : darkMode
                            ? "hover:bg-slate-800 text-slate-200"
                            : "hover:bg-slate-100 text-slate-800"
                        }`}
                      >
                        <span>{yr}</span>
                        {viewYear === yr && <CheckIcon className="w-3.5 h-3.5 text-white" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className={`p-1.5 rounded-lg cursor-pointer ${
                darkMode ? "hover:bg-slate-800" : "hover:bg-slate-100"
              }`}
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {DAYS_OF_WEEK.map((day) => (
              <span
                key={day}
                className="text-[11px] font-bold text-slate-400 py-1"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Day Cells Grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isSelected =
                parsedSelection &&
                parsedSelection.year === viewYear &&
                parsedSelection.month === viewMonth &&
                parsedSelection.day === day;

              const isToday =
                new Date().getFullYear() === viewYear &&
                new Date().getMonth() === viewMonth &&
                new Date().getDate() === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={`h-8 w-8 mx-auto rounded-lg text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? "bg-cyan-500 text-white font-extrabold shadow-sm shadow-cyan-500/50 scale-105"
                      : isToday
                      ? darkMode
                        ? "border border-cyan-400 text-cyan-400 hover:bg-slate-800"
                        : "border border-cyan-600 text-cyan-600 hover:bg-slate-100"
                      : darkMode
                      ? "hover:bg-slate-800 text-slate-200"
                      : "hover:bg-slate-100 text-slate-800"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Popover Footer: Today shortcut & Close */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setViewYearState(now.getFullYear());
                setViewMonthState(now.getMonth());
                handleSelectDay(now.getDate());
              }}
              className="text-cyan-500 hover:text-cyan-400 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setActiveDropdown(null);
              }}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default FormDatePicker;

