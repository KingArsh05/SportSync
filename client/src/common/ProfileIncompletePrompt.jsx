import { useNavigate } from "react-router-dom";
import {
  UserCheck,
  ArrowRight,
  ShieldAlert,
  GraduationCap,
  ShieldCheck,
  IdCard,
  Lock,
} from "lucide-react";

export default function ProfileIncompletePrompt({
  title = "Complete Athlete Profile",
  description = "Institutional guidelines require collegiate athletes to record their academic branch, university roll number, and gender verification before viewing active tournament listings or registering for sports trials.",
  ctaText = "Complete Profile Now",
  badgeText = "Profile Incomplete",
  isExpired = false,
  onAction,
}) {
  const navigate = useNavigate();

  const handleNavigate = () => {
    if (onAction) {
      onAction();
    } else {
      navigate("/portal/user/athlete-onboarding");
    }
  };

  return (
    <div className="flex w-full min-w-0 flex-1 items-center justify-center py-4 sm:py-6">
      {/* Main Contextual Access Panel */}
      <div className="w-full min-w-0 max-w-5xl rounded-3xl border border-[#E5D7C2] bg-white p-6 shadow-sm transition-none sm:p-8 lg:p-10 dark:border-[#493A29] dark:bg-[#201F1D]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* Left Primary Information Section (7 cols) */}
          <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
            <div>
              {/* Header Meta: Icon & Badge Pill */}
              <div className="flex items-center gap-3">
                <div className="flex size-13 shrink-0 items-center justify-center rounded-2xl border border-[#E5D7C2] bg-[#F2EBDD] text-[#825329] transition-none dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477]">
                  <UserCheck className="size-6.5" aria-hidden="true" />
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tracking-tight transition-none ${
                    isExpired
                      ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
                      : "border-[#E5D7C2] bg-[#F2EBDD]/70 text-[#825329] dark:border-[#493A29] dark:bg-[#292622] dark:text-[#D6B477]"
                  }`}
                >
                  {isExpired ? (
                    <ShieldAlert className="size-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <span
                      className="size-2 shrink-0 rounded-full bg-[#C99A50] dark:bg-[#D6B477]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{badgeText}</span>
                </span>
              </div>

              {/* Main Heading */}
              <h2 className="mt-5 font-['Outfit'] text-2xl font-black leading-tight tracking-tight text-[#26231F] sm:text-3xl lg:text-[32px] dark:text-[#F5F1E8]">
                {title}
              </h2>

              {/* Main Description */}
              <p className="mt-3.5 text-sm leading-relaxed text-[#736B5E] break-words sm:text-[15px] dark:text-[#B5A897]">
                {description}
              </p>
            </div>

            {/* Desktop Action Area & Safety Note */}
            <div className="mt-8 hidden lg:block">
              <button
                type="button"
                onClick={handleNavigate}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#C99A50] to-[#D6B477] px-6 py-3 text-sm font-bold text-[#201F1D] cursor-pointer shadow-xs transition-none hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A50] focus-visible:ring-offset-2 active:scale-98 dark:focus-visible:ring-offset-[#201F1D]"
              >
                <span>{ctaText}</span>
                <ArrowRight className="size-4.5 shrink-0" aria-hidden="true" />
              </button>
              <div className="mt-3 flex items-center gap-1.5 text-xs text-[#8C7C67] dark:text-[#8C7C67]">
                <Lock className="size-3.5" aria-hidden="true" />
                <span>Takes less than 2 minutes to verify and unlock event access</span>
              </div>
            </div>
          </div>

          {/* Right Requirements Panel (5 cols) */}
          <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-[#E5D7C2]/90 bg-[#F9F7F2] p-5.5 sm:p-6 lg:col-span-5 dark:border-[#493A29] dark:bg-[#26221D]">
            <div>
              {/* Requirements Header */}
              <div className="flex items-center justify-between gap-2 border-b border-[#E5D7C2]/70 pb-3 dark:border-[#493A29]/70">
                <span className="font-['Outfit'] text-xs font-bold uppercase tracking-wider text-[#825329] dark:text-[#D6B477]">
                  Verification Checklist
                </span>
                <span className="rounded-full bg-[#E5D7C2]/50 px-2 py-0.5 text-[11px] font-semibold text-[#736B5E] dark:bg-[#493A29]/50 dark:text-[#B5A897]">
                  3 Steps
                </span>
              </div>

              {/* Requirements List */}
              <ul className="mt-4 space-y-4">
                {/* Step 1: Academic Details */}
                <li className="flex min-w-0 items-start gap-3.5">
                  <div className="flex size-9.5 shrink-0 items-center justify-center rounded-xl border border-[#E5D7C2]/80 bg-white text-[#825329] shadow-xs transition-none dark:border-[#493A29] dark:bg-[#201F1D] dark:text-[#D6B477]">
                    <GraduationCap className="size-4.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#26231F] dark:text-[#F5F1E8]">
                      Academic Details
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#736B5E] dark:text-[#B5A897]">
                      Branch, admission year & university roll number.
                    </p>
                  </div>
                </li>

                {/* Step 2: Gender Verification */}
                <li className="flex min-w-0 items-start gap-3.5">
                  <div className="flex size-9.5 shrink-0 items-center justify-center rounded-xl border border-[#E5D7C2]/80 bg-white text-[#825329] shadow-xs transition-none dark:border-[#493A29] dark:bg-[#201F1D] dark:text-[#D6B477]">
                    <ShieldCheck className="size-4.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#26231F] dark:text-[#F5F1E8]">
                      Gender Verification
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#736B5E] dark:text-[#B5A897]">
                      Ensures proper tournament category & bracket allocation.
                    </p>
                  </div>
                </li>

                {/* Step 3: On-Field Pass */}
                <li className="flex min-w-0 items-start gap-3.5">
                  <div className="flex size-9.5 shrink-0 items-center justify-center rounded-xl border border-[#E5D7C2]/80 bg-white text-[#825329] shadow-xs transition-none dark:border-[#493A29] dark:bg-[#201F1D] dark:text-[#D6B477]">
                    <IdCard className="size-4.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-[#26231F] dark:text-[#F5F1E8]">
                      On-Field Pass
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#736B5E] dark:text-[#B5A897]">
                      Enables QR scanning & check-in access on tournament day.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Sub-footer Note inside right card */}
            <div className="mt-6 border-t border-[#E5D7C2]/70 pt-3 dark:border-[#493A29]/70">
              <p className="text-[11px] leading-relaxed text-[#8C7C67] dark:text-[#8C7C67]">
                Required once per academic session according to GNDEC sports guidelines.
              </p>
            </div>
          </div>

          {/* Mobile Primary Action Button */}
          <div className="block lg:hidden w-full">
            <button
              type="button"
              onClick={handleNavigate}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#C99A50] to-[#D6B477] px-5 py-3 text-sm font-bold text-[#201F1D] cursor-pointer shadow-xs transition-none hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99A50] focus-visible:ring-offset-2 active:scale-98 dark:focus-visible:ring-offset-[#201F1D]"
            >
              <span>{ctaText}</span>
              <ArrowRight className="size-4.5 shrink-0" aria-hidden="true" />
            </button>
            <div className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-[#8C7C67] dark:text-[#8C7C67]">
              <Lock className="size-3.5" aria-hidden="true" />
              <span>Takes less than 2 minutes to verify</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
