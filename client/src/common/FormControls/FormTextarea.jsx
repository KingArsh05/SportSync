import { useFormContext } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";

/**
 * ============================================================================
 * FormTextarea - Custom Multiline Textarea Component for React Hook Form
 * ============================================================================
 *
 * HOW TO USE:
 * -----------
 * 1) With Explicit Props:
 * ```jsx
 * <FormTextarea
 *   label="Address"
 *   id="address"
 *   rows={4}
 *   placeholder="Enter residential address"
 *   register={register}
 *   rules={{ required: "Address is required" }}
 *   errors={errors}
 * />
 * ```
 *
 * 2) Inside a Form Wrapped with <FormProvider {...methods}>:
 * ```jsx
 * <FormTextarea
 *   label="Bio / Notes"
 *   id="bio"
 *   rows={3}
 *   placeholder="Optional sports bio"
 *   optional
 * />
 * ```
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
  errors: explicitErrors,
  register: explicitRegister,
}) {
  const { darkMode } = useTheme();
  const formContext = useFormContext();

  const fieldName = name || id;
  const register = explicitRegister || formContext?.register;
  const errors = explicitErrors || formContext?.formState?.errors;

  const getNestedError = (obj, path) => {
    if (!obj || !path) return null;
    return path.split(".").reduce((acc, part) => acc && acc[part], obj);
  };

  const error = getNestedError(errors, fieldName);

  const textareaBase = `w-full rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200 border resize-y ${
    error
      ? darkMode
        ? "bg-rose-950/25 border-rose-500/80 text-white placeholder:text-rose-300/40 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/20"
        : "bg-rose-50/70 border-rose-400 text-slate-900 placeholder:text-rose-400/60 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/15"
      : darkMode
        ? "bg-[#0c1933]/70 hover:bg-[#0e1e3d]/80 focus:bg-[#0c1933] border-slate-700/60 hover:border-slate-600 text-slate-100 placeholder:text-slate-400/60 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-500/20"
        : "bg-slate-50/70 hover:bg-slate-100/70 focus:bg-white border-slate-200/90 hover:border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15 shadow-xs"
  }`;

  const labelClass = `block text-[13px] font-semibold tracking-normal ${
    darkMode ? "text-slate-200" : "text-slate-700"
  }`;

  if (!register) return null;

  return (
    <div className={`w-full relative pb-5 ${className}`}>
      {label && (
        <label htmlFor={fieldName} className={`${labelClass} mb-1.5 block`}>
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
        id={fieldName}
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

export default FormTextarea;

