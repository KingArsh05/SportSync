import { useState } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { useTheme } from "../../../../context/ThemeContext";
import ProfileIncompletePrompt from "../../../../common/ProfileIncompletePrompt";
import { Award, Search } from "lucide-react";

const roleAccessPoints = (role) => {
  if (role === "manager") return 4;
  if (role === "teacher") return 3;
  if (role === "admin") return 2;
  if (role === "student") return 1;
  return 0;
};

export default function Certificates() {
  const { user } = useAuth();
  const { darkMode } = useTheme();

  const isStudent = roleAccessPoints(user?.role) === 1;
  const isProfileComplete = Boolean(
    user?.is_profile_complete ??
      user?.is_profile_completed ??
      user?.is_athlete_profile_details_exists,
  );
  const isProvisional = Boolean(
    user?.profile_details?.is_provisional ?? user?.is_provisional,
  );
  const provisionalExpiresAt =
    user?.profile_details?.provisional_expires_at ?? user?.provisional_expires_at;
  const isProvisionalExpired = Boolean(
    isProvisional &&
      (!provisionalExpiresAt ||
        Date.now() >= new Date(provisionalExpiresAt).getTime()),
  );
  const isAccessBlocked = isStudent && !isProfileComplete;

  const [searchQuery, setSearchQuery] = useState("");
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto">
      {/* ── Page Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-['Outfit'] font-black text-2xl sm:text-3xl text-[#171717] dark:text-[#F9F6F0]">
              Participation & Merit Certificates
            </h1>
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-bold border ${
                darkMode
                  ? "border-[#C18A49]/30 bg-[#C18A49]/10 text-[#E9C99B]"
                  : "border-[#D8CCBD] bg-[#ECE4D8]/60 text-[#825329]"
              }`}
            >
              {isStudent ? "Student Records" : "Institution Records"}
            </span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#8E8271]">
            View and download official GNDEC digital participation awards and
            sports achievement credentials.
          </p>
        </div>
      </div>

      {/* ── Main Viewport Content ── */}
      {isAccessBlocked ? (
        <div className="w-full flex-1 flex flex-col justify-center">
          <ProfileIncompletePrompt
            title={
              isProvisionalExpired
                ? "Provisional Account Expired"
                : "Complete Athlete Profile to View Certificates"
            }
            description={
              isProvisionalExpired
                ? "Your provisional student access has expired. Please update and verify your official college email and complete your profile to access certificates."
                : "Institutional guidelines require verified academic details, roll numbers, and department affiliation before awarding official sports participation and merit certificates."
            }
            badgeText={
              isProvisionalExpired ? "Access Expired" : "Profile Incomplete"
            }
            isExpired={isProvisionalExpired}
            ctaText={
              isProvisionalExpired
                ? "Update Email & Complete Profile"
                : "Complete Profile to Unlock Certificates"
            }
          />
        </div>
      ) : (
        <div className="w-full flex flex-col gap-6">
          {/* Active Certificates Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border border-[#D8CCBD]/80 bg-white dark:border-[#C18A49]/20 dark:bg-[#202020] shadow-sm">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#8E8271]" />
              <input
                type="text"
                placeholder="Search certificates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-[#D8CCBD]/80 bg-[#F9F6F0] text-[#171717] dark:border-[#C18A49]/30 dark:bg-[#171513] dark:text-[#F9F6F0] outline-none focus:border-[#C18A49]"
              />
            </div>
            <div className="text-xs font-semibold text-[#8E8271]">
              Showing {certificates.length} credentials
            </div>
          </div>

          {/* Empty Records State */}
          <div className="relative rounded-3xl border border-[#D8CCBD]/80 bg-white p-12 text-center shadow-sm dark:border-[#C18A49]/20 dark:bg-[#202020]">
            <div className="flex size-16 mx-auto items-center justify-center rounded-2xl border border-[#D8CCBD] bg-[#F9F6F0] shadow-xs dark:border-[#C18A49]/30 dark:bg-[#171513]">
              <Award className="size-8 text-[#825329] dark:text-[#E9C99B]" />
            </div>
            <h3 className="mt-4 font-['Outfit'] font-black text-lg text-[#171717] dark:text-[#F9F6F0]">
              No Certificates Issued Yet
            </h3>
            <p className="mt-1.5 max-w-md mx-auto text-xs font-medium text-[#8E8271] leading-relaxed">
              Certificates are automatically generated and stamped with unique
              cryptographic serials upon official tournament completion and
              attendance verification by sports faculty.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
