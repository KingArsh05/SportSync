import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import {
  UserCheck,
  ArrowRight,
  ShieldAlert,
  GraduationCap,
  Sparkles,
  Trophy,
} from "lucide-react";

export default function ProfileIncompletePrompt({
  title = "Complete Athlete Profile",
  description = "Institutional guidelines require collegiate athletes to record their academic branch, university roll number, and gender verification before viewing active tournament listings or registering for sports trials.",
  ctaText = "Complete Profile Now",
  badgeText = "Profile Incomplete",
  isExpired = false,
  onAction,
}) {
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const handleNavigate = () => {
    if (onAction) {
      onAction();
    } else {
      navigate("/portal/user/athlete-onboarding");
    }
  };

  return (
    <div className="w-full flex-1 flex items-center justify-center py-4 sm:py-8">
      {/* Background Soft Ambient Lighting */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        {darkMode ? (
          <div className="w-160 h-95 rounded-full blur-[150px] bg-[#C18A49]/10 pointer-events-none" />
        ) : (
          <div className="w-160 h-95 rounded-full blur-[130px] bg-[#C18A49]/10 pointer-events-none" />
        )}
      </div>

      {/* Main Full-Width Surface Container */}
      <div
        className={`relative w-full rounded-3xl p-6 sm:p-10 md:p-12 border shadow-xl transition-none ${
          darkMode
            ? "bg-[#202020] border-[#C18A49]/25 text-[#F9F6F0] shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
            : "bg-white border-[#D8CCBD]/80 text-[#171717] shadow-[0_15px_40px_rgba(41,37,34,0.08)]"
        }`}
      >
        <div className="max-w-2xl mx-auto flex flex-col items-center text-center">
          {/* Status Pill Badge */}
          <div className="flex items-center justify-center mb-5">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border ${
                isExpired
                  ? darkMode
                    ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                  : darkMode
                    ? "bg-[#C18A49]/15 text-[#E9C99B] border-[#C18A49]/30"
                    : "bg-[#ECE4D8] text-[#825329] border-[#D8CCBD]"
              }`}
            >
              <ShieldAlert
                className={`w-3.5 h-3.5 ${
                  isExpired ? "text-rose-500" : "text-[#C18A49]"
                }`}
              />
              <span>{badgeText}</span>
            </span>
          </div>

          {/* Ambient Icon Medallion */}
          <div className="relative mx-auto mb-6 w-20 h-20 sm:w-22 sm:h-22 flex items-center justify-center">
            <div
              className={`absolute inset-0 rounded-full blur-xl pointer-events-none ${
                darkMode ? "bg-[#C18A49]/20" : "bg-[#C18A49]/15"
              }`}
            />
            <div
              className={`relative w-full h-full rounded-2xl border flex items-center justify-center shadow-lg transition-none ${
                darkMode
                  ? "bg-linear-to-b from-[#292622] to-[#1C1A17] border-[#C18A49]/35 text-[#E9C99B]"
                  : "bg-linear-to-b from-[#F9F6F0] to-[#ECE4D8] border-[#D8CCBD] text-[#825329]"
              }`}
            >
              <Trophy className="w-10 h-10 text-[#C18A49] dark:text-[#E9C99B]" />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#C18A49] text-white flex items-center justify-center shadow-md">
                <UserCheck className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>

          {/* Heading & Subtitle */}
          <div className="text-center space-y-2.5 mb-8">
            <h2 className="text-2xl sm:text-3xl font-black font-['Outfit'] tracking-tight text-[#171717] dark:text-[#F9F6F0]">
              {title}
            </h2>
            <p className="text-xs sm:text-sm max-w-xl mx-auto leading-relaxed text-[#736B5E] dark:text-[#A89F91]">
              {description}
            </p>
          </div>

          {/* Feature Checkpoints Grid (Two columns on tablet/desktop, full width) */}
          <div
            className={`w-full rounded-2xl p-4 sm:p-6 mb-8 border text-xs sm:text-sm transition-none text-left grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 ${
              darkMode
                ? "bg-[#1A1917]/80 border-[#C18A49]/15"
                : "bg-[#F9F6F0]/90 border-[#D8CCBD]/60"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-[#C18A49]/10 text-[#C18A49] shrink-0 mt-0.5">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-[#171717] dark:text-[#F9F6F0] mb-0.5">
                  Academic Details
                </h4>
                <p className="text-[11px] leading-snug text-[#736B5E] dark:text-[#A89F91]">
                  Course, department & roll number verification.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-[#C18A49]/10 text-[#C18A49] shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-[#171717] dark:text-[#F9F6F0] mb-0.5">
                  Gender Verification
                </h4>
                <p className="text-[11px] leading-snug text-[#736B5E] dark:text-[#A89F91]">
                  Ensures valid tournament bracket eligibility.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-[#C18A49]/10 text-[#C18A49] shrink-0 mt-0.5">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-[#171717] dark:text-[#F9F6F0] mb-0.5">
                  On-Field Pass
                </h4>
                <p className="text-[11px] leading-snug text-[#736B5E] dark:text-[#A89F91]">
                  Generates valid passes for event attendance.
                </p>
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleNavigate}
              className={`w-full sm:w-auto h-12 px-8 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 cursor-pointer shadow-md transition-all active:scale-[0.98] ${
                darkMode
                  ? "bg-[#C18A49] text-[#171717] hover:bg-[#d69c57]"
                  : "bg-[#825329] text-white hover:bg-[#6c4320]"
              }`}
            >
              <span>{ctaText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
