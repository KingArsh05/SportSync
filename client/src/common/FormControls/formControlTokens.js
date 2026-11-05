/**
 * @fileoverview Reusable Form Control Theme Tokens & Class Combinations
 *
 * Implements ARENOVA's Warm Editorial design system for all form controls:
 * - Text inputs, Email, Tel, Number, Date, Select, Textarea
 * - Warm Ivory/Sand surfaces in light mode, Graphite/Espresso/Charcoal in dark mode
 * - Gold/Bronze accents (--color-arenova-bronze: #C18A49, champagne: #E9C99B)
 * - Zero blue tones, zero jarring browser focus rings
 */

export const formControlTokens = {
  // Base field container height & geometry
  fieldHeight: "h-11",
  fieldRadius: "rounded-xl",
  fieldPadding: "px-3.5",
  fieldFontSize: "text-sm font-medium",

  // Label styling
  label: "flex items-center gap-1.5 text-xs font-semibold text-[#292522] dark:text-[#E9C99B]",
  labelOptional: "text-[10px] font-normal text-[#8E8271] dark:text-[#8E8271]",
  labelIcon: "w-3.5 h-3.5 text-[#C18A49] dark:text-[#E9C99B] shrink-0",

  // Helper text styling
  helperText: "text-[10px] text-[#8E8271] mt-1 block",

  // Error typography
  errorText: "text-[11px] text-rose-500 font-medium tracking-tight flex items-center gap-1 leading-none",

  /**
   * Generates input / select trigger base styles based on error, dark mode and disabled state
   */
  getInputClass: ({ error = false, darkMode = false, disabled = false, extra = "" } = {}) => {
    const errorClasses = "border-rose-500 bg-rose-500/5 text-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/20";
    const darkClasses = "bg-[#1E1B18] border-[#C18A49]/20 text-[#F9F6F0] placeholder:text-[#8E8271] focus:border-[#C18A49] focus:ring-1 focus:ring-[#C18A49]/25 hover:border-[#C18A49]/40";
    const lightClasses = "bg-[#F9F6F0] border-[#D8CCBD] text-[#171717] placeholder:text-[#8E8271] focus:border-[#C18A49] focus:ring-1 focus:ring-[#C18A49]/25 hover:border-[#C18A49]/50";
    const disabledClasses = disabled ? "opacity-60 cursor-not-allowed select-none" : "";

    return `w-full h-11 rounded-xl px-3.5 text-sm outline-none border transition-none font-medium ${
      error ? errorClasses : darkMode ? darkClasses : lightClasses
    } ${disabledClasses} ${extra}`.trim();
  },

  /**
   * Dropdown menu container styling (for Select, DatePicker menus)
   */
  getDropdownMenuClass: ({ darkMode = false, extra = "" } = {}) => {
    const darkMenu = "bg-[#202020] border-[#C18A49]/25 text-[#F9F6F0] shadow-2xl shadow-black/70";
    const lightMenu = "bg-[#F9F6F0] border-[#D8CCBD] text-[#171717] shadow-xl shadow-stone-900/10";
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
        ? "bg-[#C18A49]/20 text-[#E9C99B] font-semibold"
        : "bg-[#ECE4D8] text-[#292522] font-semibold";
    }
    return darkMode
      ? "hover:bg-white/5 text-[#ECE4D8]"
      : "hover:bg-[#ECE4D8]/60 text-[#292522]";
  },
};

export default formControlTokens;

