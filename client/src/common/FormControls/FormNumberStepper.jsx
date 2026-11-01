import { useFormContext, Controller } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";
import { MinusIcon, PlusIcon } from "../../icons/common/FormControlIcons";

/**
 * ============================================================================
 * FormNumberStepper - Custom Increment / Decrement Stepper Component
 * ============================================================================
 *
 * HOW TO USE:
 * -----------
 * ```jsx
 * <FormNumberStepper
 *   label="Jersey Number"
 *   id="jersey_number"
 *   min={1}
 *   max={99}
 *   step={1}
 *   rules={{ required: "Jersey number is required" }}
 * />
 * ```
 *
 * Supported Props:
 * - `min`: number (minimum allowed value)
 * - `max`: number (maximum allowed value)
 * - `step`: number (increment/decrement step, default: 1)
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
                    ? "bg-rose-950/25 border-rose-500/80"
                    : "bg-rose-50/70 border-rose-400"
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
  );
}

export default FormNumberStepper;

