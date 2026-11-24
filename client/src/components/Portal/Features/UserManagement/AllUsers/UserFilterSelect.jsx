import { useState, useRef, useEffect, useId } from "react";
import { useTheme } from "../../../../../context/ThemeContext";
import {
  ChevronDownIcon,
  CheckIcon,
} from "../../../../../icons/common/FormControlIcons";

export default function UserFilterSelect({
  label,
  value,
  onChange,
  options = [],
  placeholder = "All",
}) {
  const { darkMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const listboxId = useId();

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const normalizedOptions = options.map((opt) =>
    typeof opt === "object" && opt !== null
      ? { value: opt.value, label: opt.label || opt.value }
      : { value: opt, label: String(opt) },
  );

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  return (
    <div className="relative w-full" ref={containerRef}>
      {label && (
        <label className="block mb-1 text-[10px] font-bold uppercase tracking-wider text-[#8E8271]">
          {label}
        </label>
      )}
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full h-10 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border transition-colors duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#C18A49]/30 ${
          darkMode
            ? "bg-[#292522] border-[#C18A49]/20 text-[#F9F6F0] hover:border-[#C18A49]/50"
            : "bg-[#F9F6F0] border-[#D8CCBD]/80 text-[#171717] hover:border-[#C18A49]/50"
        }`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDownIcon
          className={`w-3.5 h-3.5 text-[#8E8271] shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#C18A49]" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          className={`absolute left-0 right-0 z-50 mt-1.5 p-1 rounded-xl border shadow-xl max-h-56 overflow-y-auto animate-fade-in ${
            darkMode
              ? "bg-[#202020] border-[#C18A49]/25 text-[#F9F6F0] shadow-black/70"
              : "bg-[#FFFFFF] border-[#D8CCBD] text-[#171717] shadow-stone-900/10"
          }`}
        >
          {normalizedOptions.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors duration-150 text-left ${
                  isSelected
                    ? darkMode
                      ? "bg-[#C18A49]/20 text-[#E9C99B] font-semibold"
                      : "bg-[#ECE4D8] text-[#292522] font-semibold"
                    : darkMode
                      ? "hover:bg-white/5 text-[#ECE4D8]"
                      : "hover:bg-[#ECE4D8]/60 text-[#292522]"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <CheckIcon className="w-3.5 h-3.5 text-[#C18A49] dark:text-[#E9C99B] shrink-0 ml-1.5" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
