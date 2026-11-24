import { useState, useRef, useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";
import { formControlTokens } from "./formControlTokens";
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

const MONTH_ABBRS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const DAYS_OF_WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function formatHumanReadableDate(year, month, day) {
  if (!year || month === undefined || !day) return "";
  const monthAbbr = MONTH_ABBRS[month] || MONTH_NAMES[month];
  return `${day} ${monthAbbr} ${year}`;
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
// Helper subcomponent to safely isolate useWatch only when a valid control object exists
function WatchedDatePickerValue({ control, name, defaultValue, children }) {
  const watchedValue = useWatch({
    control,
    name,
    defaultValue: defaultValue || "",
  });
  return children(watchedValue);
}

function FormDatePickerInner({
  name,
  id,
  label,
  rules,
  optional = false,
  className = "",
  disabled = false,
  minYear,
  maxYear,
  rawValue = "",
  errors,
  register,
  setValue,
  helperText,
}) {
  const { darkMode } = useTheme();
  const fieldName = name || id;

  const getNestedError = (obj, path) => {
    if (!obj || !path) return null;
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const error = getNestedError(errors, fieldName);

  // Year bounds: fully generic with clean defaults
  const currentYear = new Date().getFullYear();
  const computedMinYear = minYear !== undefined ? minYear : currentYear - 80;
  const computedMaxYear = maxYear !== undefined ? maxYear : currentYear + 10;

  // Calendar popover & display state
  const [isOpen, setIsOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typedBuffer, setTypedBuffer] = useState("");

  const parsedCurrent = parseDateInput(rawValue);
  const [viewYearState, setViewYearState] = useState(null);
  const [viewMonthState, setViewMonthState] = useState(null);

  const viewYear =
    viewYearState ??
    (parsedCurrent
      ? parsedCurrent.year
      : currentYear >= (computedMinYear ?? currentYear) &&
          currentYear <= (computedMaxYear ?? currentYear)
        ? currentYear
        : (computedMinYear ?? currentYear));
  const viewMonth =
    viewMonthState ??
    (parsedCurrent ? parsedCurrent.month : new Date().getMonth());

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
        parsedSelection.day,
      )
    : "";

  const displayInputValue = isTyping ? typedBuffer : humanReadableDate || "";

  // Generate days in viewed month
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  // Year list for dropdown selection
  const yearOptions = [];
  const startYr = computedMinYear;
  const endYr = computedMaxYear;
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

  const inputBase = formControlTokens.getInputClass({
    error: Boolean(error),
    darkMode,
    disabled,
    extra: "cursor-text pr-11",
  });

  return (
    <div
      className={`w-full flex flex-col relative ${className}`}
      ref={popoverRef}
    >
      {/* Hidden input registered into react-hook-form */}
      {register && (
        <input
          id={`hidden_${fieldName}`}
          name={fieldName}
          type="hidden"
          {...register(fieldName, {
            ...rules,
            validate: (val) => {
              // Custom validate from parent rules takes precedence
              if (rules?.validate) {
                if (typeof rules.validate === "function") {
                  const res = rules.validate(val);
                  if (res !== true) return res;
                } else if (typeof rules.validate === "object") {
                  for (const key of Object.keys(rules.validate)) {
                    const res = rules.validate[key](val);
                    if (res !== true) return res;
                  }
                }
              }

              if (rules?.required && !val) {
                return typeof rules.required === "string"
                  ? rules.required
                  : "Date is required";
              }

              if (val) {
                const parsed = parseDateInput(val);
                if (!parsed) return "Invalid date format";
              }

              return true;
            },
          })}
        />
      )}

      {/* Label */}
      <div className="flex items-center justify-between mb-1.5 h-4.5">
        {label && (
          <label htmlFor={fieldName} className={formControlTokens.label}>
            <span>{label}</span>
            {optional && (
              <span className={formControlTokens.labelOptional}>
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
          name={`${fieldName}_display`}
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
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#8E8271] hover:text-[#C18A49] dark:hover:text-[#E9C99B] transition-none cursor-pointer"
        >
          <CalendarIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Helper text if no error */}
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

      {/* ================= CALENDAR POPOVER ================= */}
      {isOpen && (
        <div
          className={`absolute top-full mt-1.5 left-0 sm:left-auto sm:right-0 z-50 p-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl w-72 sm:w-80 max-w-[calc(100vw-2rem)] select-none ${
            darkMode
              ? "bg-[#202020]/95 border-[#C18A49]/25 text-[#F9F6F0] shadow-black/80"
              : "bg-[#F9F6F0]/98 border-[#D8CCBD] text-[#171717] shadow-stone-900/10"
          }`}
        >
          {/* Calendar Header with Month & Year Selectors */}
          <div className="flex items-center justify-between gap-1.5 mb-3">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className={`p-1.5 rounded-lg cursor-pointer ${
                darkMode ? "hover:bg-white/10" : "hover:bg-[#ECE4D8]"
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
                    setActiveDropdown((prev) =>
                      prev === "month" ? null : "month",
                    )
                  }
                  className={`h-7.5 px-2.5 rounded-lg border flex items-center gap-1.5 text-xs font-semibold cursor-pointer outline-none shadow-2xs ${
                    darkMode
                      ? "bg-[#292522] border-[#C18A49]/30 text-[#E9C99B] hover:bg-[#332B25]"
                      : "bg-[#ECE4D8] border-[#D8CCBD] text-[#292522] hover:bg-[#E2D7C8]"
                  }`}
                >
                  <span>{MONTH_ABBRS[viewMonth]}</span>
                  <ChevronDownIcon
                    className={`w-3 h-3 text-[#8E8271] transition-transform ${
                      activeDropdown === "month"
                        ? "rotate-180 text-[#C18A49]"
                        : ""
                    }`}
                  />
                </button>

                {activeDropdown === "month" && (
                  <div
                    className={`absolute top-full left-0 mt-1 z-50 w-32 max-h-48 overflow-y-auto rounded-xl border shadow-xl p-1 backdrop-blur-xl ${
                      darkMode
                        ? "bg-[#202020] border-[#C18A49]/25 text-[#F9F6F0] shadow-black/80"
                        : "bg-[#F9F6F0] border-[#D8CCBD] text-[#171717] shadow-stone-900/10"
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
                            ? "bg-[#C18A49] text-white font-bold"
                            : darkMode
                              ? "hover:bg-white/10 text-[#ECE4D8]"
                              : "hover:bg-[#ECE4D8] text-[#292522]"
                        }`}
                      >
                        <span>{name}</span>
                        {viewMonth === idx && (
                          <CheckIcon className="w-3.5 h-3.5 text-white" />
                        )}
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
                    setActiveDropdown((prev) =>
                      prev === "year" ? null : "year",
                    )
                  }
                  className={`h-7.5 px-2.5 rounded-lg border flex items-center gap-1.5 text-xs font-semibold cursor-pointer outline-none shadow-2xs ${
                    darkMode
                      ? "bg-[#292522] border-[#C18A49]/30 text-[#E9C99B] hover:bg-[#332B25]"
                      : "bg-[#ECE4D8] border-[#D8CCBD] text-[#292522] hover:bg-[#E2D7C8]"
                  }`}
                >
                  <span>{viewYear}</span>
                  <ChevronDownIcon
                    className={`w-3 h-3 text-[#8E8271] transition-transform ${
                      activeDropdown === "year"
                        ? "rotate-180 text-[#C18A49]"
                        : ""
                    }`}
                  />
                </button>

                {activeDropdown === "year" && (
                  <div
                    className={`absolute top-full left-0 mt-1 z-50 w-24 max-h-48 overflow-y-auto rounded-xl border shadow-xl p-1 backdrop-blur-xl ${
                      darkMode
                        ? "bg-[#202020] border-[#C18A49]/25 text-[#F9F6F0] shadow-black/80"
                        : "bg-[#F9F6F0] border-[#D8CCBD] text-[#171717] shadow-stone-900/10"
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
                            ? "bg-[#C18A49] text-white font-bold"
                            : darkMode
                              ? "hover:bg-white/10 text-[#ECE4D8]"
                              : "hover:bg-[#ECE4D8] text-[#292522]"
                        }`}
                      >
                        <span>{yr}</span>
                        {viewYear === yr && (
                          <CheckIcon className="w-3.5 h-3.5 text-white" />
                        )}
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
                darkMode ? "hover:bg-white/10" : "hover:bg-[#ECE4D8]"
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
                className="text-[11px] font-bold text-[#8E8271] py-1"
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
                      ? "bg-[#C18A49] text-white font-extrabold shadow-sm shadow-[#C18A49]/50 scale-105"
                      : isToday
                        ? darkMode
                          ? "border border-[#C18A49] text-[#E9C99B] hover:bg-white/10"
                          : "border border-[#C18A49] text-[#292522] hover:bg-[#ECE4D8]"
                        : darkMode
                          ? "hover:bg-white/10 text-[#ECE4D8]"
                          : "hover:bg-[#ECE4D8] text-[#292522]"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Popover Footer: Today shortcut & Close */}
          <div className="mt-3 pt-2.5 border-t border-[#D8CCBD]/40 dark:border-white/10 flex items-center justify-between text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setViewYearState(now.getFullYear());
                setViewMonthState(now.getMonth());
                handleSelectDay(now.getDate());
              }}
              className="text-[#C18A49] dark:text-[#E9C99B] hover:brightness-110 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setActiveDropdown(null);
              }}
              className="text-[#8E8271] hover:text-[#171717] dark:hover:text-[#F9F6F0] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function FormDatePicker({
  watch: explicitWatch,
  control: explicitControl,
  register: explicitRegister,
  setValue: explicitSetValue,
  errors: explicitErrors,
  defaultValue = "",
  ...rest
}) {
  const formContext = useFormContext();
  const fieldName = rest.name || rest.id;
  const control = explicitControl || formContext?.control;
  const register = explicitRegister || formContext?.register;
  const setValue = explicitSetValue || formContext?.setValue;
  const errors = explicitErrors || formContext?.formState?.errors;

  const baseProps = {
    ...rest,
    register,
    setValue,
    errors,
  };

  // If control is available from props or FormProvider, safely watch using subcomponent
  if (control) {
    return (
      <WatchedDatePickerValue
        control={control}
        name={fieldName}
        defaultValue={defaultValue}
      >
        {(watchedValue) => {
          const rawValue = explicitWatch
            ? explicitWatch(fieldName)
            : watchedValue || defaultValue;
          return <FormDatePickerInner {...baseProps} rawValue={rawValue} />;
        }}
      </WatchedDatePickerValue>
    );
  }

  // Fallback when control is not provided: read from watch or defaultValue without calling useWatch
  const rawValue = explicitWatch ? explicitWatch(fieldName) : defaultValue;
  return <FormDatePickerInner {...baseProps} rawValue={rawValue} />;
}

export default FormDatePicker;
