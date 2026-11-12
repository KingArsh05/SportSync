import { useFormContext } from "react-hook-form";
import { useTheme } from "../../context/ThemeContext";
import { formControlTokens } from "./formControlTokens";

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
  textareaClassName = "",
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

  const textareaBase = `w-full rounded-xl px-4 py-3 text-sm outline-none transition-none border resize-y font-medium ${
    error
      ? "border-rose-500 bg-rose-500/5 text-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/20"
      : darkMode
      ? "bg-[#1E1B18] border-[#C18A49]/20 text-[#F9F6F0] placeholder:text-[#8E8271] focus:border-[#C18A49] focus:ring-1 focus:ring-[#C18A49]/25 hover:border-[#C18A49]/40"
      : "bg-[#F9F6F0] border-[#D8CCBD] text-[#171717] placeholder:text-[#8E8271] focus:border-[#C18A49] focus:ring-1 focus:ring-[#C18A49]/25 hover:border-[#C18A49]/50"
  }`;

  const labelClass = formControlTokens.label;

  if (!register) return null;

  return (
    <div className={`w-full relative pb-5 ${className}`}>
      {label && (
        <label htmlFor={fieldName} className={`${labelClass} mb-1.5`}>
          <span>{label}</span>
          {optional && (
            <span className={formControlTokens.labelOptional}>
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
        className={`${textareaBase} ${textareaClassName}`}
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

