/**
 * @fileoverview Reusable Form Control Theme Tokens & Class Combinations
 *
 * Implements SportSync's Premium Gold design system for all form controls:
 * - Text inputs, Email, Tel, Number, Date, Select, Textarea
 * - Warm Ivory (#FAF9F6) surfaces in light mode, Dark (#13110E) in dark mode
 * - Gold accents (#D4AF37, #80520E, #E6C66B)
 * - Harmonized with card surface and zero theme switching lag
 */

export const formControlTokens = {
  // Base field container height & geometry
  fieldHeight: "h-11",
  fieldRadius: "rounded-xl",
  fieldPadding: "px-3.5",
  fieldFontSize: "text-sm font-medium",

  // Label styling
  label:
    "flex items-center gap-1.5 text-xs font-semibold text-[#201C16] dark:text-[#F5F1E8]",
  labelOptional: "text-[10px] font-normal text-[#756A55] dark:text-[#A49B8B]",
  labelIcon: "w-3.5 h-3.5 text-[#80520E] dark:text-[#E6C66B] shrink-0",

  // Helper text styling
  helperText: "text-[10px] text-[#756A55] dark:text-[#A49B8B] mt-1 block",

  // Error typography
  errorText:
    "text-[11px] text-rose-500 font-medium tracking-tight flex items-center gap-1 leading-none",

  /**
   * Generates input / select trigger base styles based on error, dark mode and disabled state
   */
  getInputClass: ({
    error = false,
    darkMode = false,
    disabled = false,
    extra = "",
  } = {}) => {
    const errorClasses =
      "border-rose-500 bg-rose-500/5 text-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/20";
    const darkClasses =
      "bg-[#13110E] border-[#353025] text-[#F5F1E8] placeholder:text-[#A49B8B] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/25 hover:border-[#685126]";
    const lightClasses =
      "bg-[#FAF9F6] border-[#E7E0D4] text-[#201C16] placeholder:text-[#756A55] focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/20 hover:border-[#D8C9A9]";
    const disabledClasses = disabled
      ? "opacity-60 cursor-not-allowed select-none"
      : "";

    return `w-full h-11 rounded-xl px-3.5 text-sm outline-none border transition-none font-medium ${
      error ? errorClasses : darkMode ? darkClasses : lightClasses
    } ${disabledClasses} ${extra}`.trim();
  },

  /**
   * Dropdown menu container styling (for Select, DatePicker menus)
   */
  getDropdownMenuClass: ({ darkMode = false, extra = "" } = {}) => {
    const darkMenu =
      "bg-[#1B1915] border-[#353025] text-[#F5F1E8] shadow-2xl shadow-black/70";
    const lightMenu =
      "bg-[#FAF9F6] border-[#E7E0D4] text-[#201C16] shadow-xl shadow-stone-900/10";
    return `absolute left-0 right-0 z-50 rounded-xl border p-1.5 max-h-56 overflow-y-auto ${
      darkMode ? darkMenu : lightMenu
    } ${extra}`.trim();
  },

  /**
   * Option item button styling inside dropdown menus
   */
  getDropdownItemClass: ({ isSelected = false, darkMode = false } = {}) => {
    if (isSelected) {
      return darkMode
        ? "bg-[#282115] text-[#E6C66B] font-semibold border border-[#685126]/60"
        : "bg-[#F5ECD5] text-[#80520E] font-semibold border border-[#D8C9A9]/60";
    }
    return darkMode
      ? "hover:bg-[#282115]/60 text-[#F5F1E8]"
      : "hover:bg-[#F5ECD5]/40 text-[#201C16]";
  },
};

export default formControlTokens;
