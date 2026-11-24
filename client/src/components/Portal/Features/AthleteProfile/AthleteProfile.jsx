import { useState, useEffect, useCallback, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useAuth } from "../../../../context/AuthContext";
import { useTheme } from "../../../../context/ThemeContext";
import { ACADEMIC_PROGRAMS } from "../../../../common/academicData";
import { LoadingExperience } from "../../../../common/loading";
import EmailUpdateOtpModal from "./EmailUpdateOtpModal";
import ProfilePhotoManager from "./ProfilePhotoManager";
import FormControl from "../../../../common/FormControl";
import axios from "axios";

// Custom SVG Icons (Zero third-party icon libraries)
import {
  UserIcon,
  GraduationCapIcon,
  CalendarIcon,
  PhoneIcon,
  MailIcon as ProfileMailIcon,
  BookOpenIcon,
  HashIcon,
  InfoIcon,
} from "../../../../icons/Profile/ProfileSectionIcons";
import {
  CheckIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  SpinnerIcon,
  RotateCcwIcon,
} from "../../../../icons/common/ActionIcons";
import {
  MailIcon as FormMailIcon,
  PhoneCallIcon,
} from "../../../../icons/common/FormControlIcons";

const API_URL = import.meta.env.VITE_API_URL;

const FIELD_ICONS = {
  "Full Name": UserIcon,
  "Father's Name": UserIcon,
  "Date of Birth": CalendarIcon,
  Gender: UserIcon,
  "Phone Number": PhoneIcon,
  "College Email": ProfileMailIcon,
  "Course Program": GraduationCapIcon,
  "Department / Branch": GraduationCapIcon,
  "Academic Year": BookOpenIcon,
  "University Roll No (URN)": HashIcon,
  "College Roll No (CRN)": HashIcon,
};

// Reusable clean read-only field display component for View Mode (Warm Editorial Styling)
function DisplayField({ label, value, placeholder = "—" }) {
  const Icon = FIELD_ICONS[label] || InfoIcon;
  return (
    <div className="flex items-center gap-3.5 py-3.5 border-b border-black/5 dark:border-white/5 last:border-b-0">
      <div className="shrink-0 w-8.5 h-8.5 rounded-xl bg-[#ECE4D8]/60 dark:bg-[#292522] flex items-center justify-center border border-[#D8CCBD]/40 dark:border-white/5">
        <Icon className="w-4 h-4 text-[#C18A49] dark:text-[#E9C99B]" />
      </div>
      <div className="flex flex-col gap-0.5 min-w-0 flex-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E8271] dark:text-[#8E8271]">
          {label}
        </span>
        <span
          className={`text-sm font-semibold truncate ${
            value
              ? "text-[#171717] dark:text-[#F9F6F0]"
              : "text-[#8E8271] dark:text-[#8E8271] italic font-normal"
          }`}
        >
          {value || placeholder}
        </span>
      </div>
    </div>
  );
}

export default function AthleteProfile() {
  const { user, updateUser } = useAuth();
  const { darkMode } = useTheme();

  // Loading, success & error lifecycle states for data fetching
  const isProfileComplete = Boolean(
    user?.is_profile_complete ??
    user?.is_profile_completed ??
    user?.is_athlete_profile_details_exists,
  );

  const [isLoadingProfile, setIsLoadingProfile] = useState(isProfileComplete);
  const [profileError, setProfileError] = useState(null);

  // Mode state: false = View Mode (default), true = Edit Mode
  const [isEditing, setIsEditing] = useState(!isProfileComplete);

  // Photo document state (holds raw File + preview URL)
  const [athleteProfilePicDoc, setAthleteProfilePicDoc] = useState(null);
  const [photoError, setPhotoError] = useState(null);
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [pendingOtpEmail, setPendingOtpEmail] = useState("");
  const [otpRemainingSeconds, setOtpRemainingSeconds] = useState(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [emailSuccessToast, setEmailSuccessToast] = useState("");

  const isProvisional = Boolean(
    user?.profile_details?.is_provisional ?? user?.is_provisional,
  );
  const provisionalExpiresAt =
    user?.profile_details?.provisional_expires_at ??
    user?.provisional_expires_at;

  // Reusable derived expiry status for provisional accounts
  const isProvisionalExpired = Boolean(
    isProvisional &&
    (!provisionalExpiresAt ||
      new Date().getTime() >= new Date(provisionalExpiresAt).getTime()),
  );

  // Saved snapshots for pristine cancel restoration without redundant API calls
  const [savedProfile, setSavedProfile] = useState({});
  const [savedPhotoUrl, setSavedPhotoUrl] = useState(null);

  // Active identity badge popover tooltip state: null | 'verified_photo' | 'urn' | 'crn' | 'active_status'
  const [activeBadgePopover, setActiveBadgePopover] = useState(null);
  const badgePopoverRef = useRef(null);

  // Click outside to dismiss badge popovers
  useEffect(() => {
    const handleDocumentClick = (e) => {
      if (
        badgePopoverRef.current &&
        !badgePopoverRef.current.contains(e.target)
      ) {
        setActiveBadgePopover(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveBadgePopover(null);
      }
    };
    if (activeBadgePopover) {
      document.addEventListener("mousedown", handleDocumentClick);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleDocumentClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeBadgePopover]);

  // Cleanup temporary Blob URLs
  useEffect(() => {
    const preview = athleteProfilePicDoc?.preview;

    return () => {
      if (typeof preview === "string" && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [athleteProfilePicDoc?.preview]);

  // React Hook Form
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    clearErrors,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: user?.email,
    },
  });

  const hasProfileDetails = isProfileComplete;
  const userEmail = user?.email || "";

  const is_athlete_details_present =
    user.is_profile_complete ||
    (user.is_provisional &&
      new Date().getTime() > new Date(user.provisional_expires_at).getTime());

  const fetchAthleteProfileDetails = useCallback(async () => {
    if (!is_athlete_details_present) {
      return;
    }

    try {
      setIsLoadingProfile(true);
      setProfileError(null);

      const { data: response } = await axios.get(
        `${API_URL}/user/athlete-profile`,
        {
          withCredentials: true,
        },
      );

      const data = response?.data;
      const formData = {
        full_name: data?.full_name || "",
        father_name: data?.father_name || "",
        date_of_birth: data?.date_of_birth
          ? data.date_of_birth.split("T")[0]
          : "",
        gender: data?.gender || "",
        phone: data?.phone || "",
        email: userEmail,
        course: data?.course || "",
        branch: data?.branch || "",
        year: data?.year || "",
        urn: data?.urn || "",
        crn: data?.crn || "",
      };

      reset(formData);
      setSavedProfile(formData);

      const photoUrl =
        typeof data?.athlete_photo === "string"
          ? data.athlete_photo
          : data?.athlete_photo?.url ||
            (typeof data?.athlete_photo_url === "string"
              ? data.athlete_photo_url
              : null);
      setSavedPhotoUrl(photoUrl);

      if (photoUrl) {
        setAthleteProfilePicDoc({
          file: null,
          preview: photoUrl,
        });
      }
    } catch (error) {
      console.error("Failed to load athlete profile:", error);
      setProfileError(
        error.response?.data?.message ||
          "Unable to load your sports profile records. Please check your connection and retry.",
      );
    } finally {
      setIsLoadingProfile(false);
    }
  }, [is_athlete_details_present, userEmail, reset]);

  useEffect(() => {
    if (!is_athlete_details_present) return;

    let ignore = false;

    const loadProfile = async () => {
      try {
        const { data: response } = await axios.get(
          `${API_URL}/user/athlete-profile`,
          { withCredentials: true },
        );

        if (ignore) return;

        const data = response?.data;
        const formData = {
          full_name: data?.full_name || "",
          father_name: data?.father_name || "",
          date_of_birth: data?.date_of_birth
            ? data.date_of_birth.split("T")[0]
            : "",
          gender: data?.gender || "",
          phone: data?.phone || "",
          email: userEmail,
          course: data?.course || "",
          branch: data?.branch || "",
          year: data?.year || "",
          urn: data?.urn || "",
          crn: data?.crn || "",
        };

        reset(formData);
        setSavedProfile(formData);

        const photoUrl =
          typeof data?.athlete_photo === "string"
            ? data.athlete_photo
            : data?.athlete_photo?.url ||
              (typeof data?.athlete_photo_url === "string"
                ? data.athlete_photo_url
                : null);
        setSavedPhotoUrl(photoUrl);

        if (photoUrl) {
          setAthleteProfilePicDoc({
            file: null,
            preview: photoUrl,
          });
        }
      } catch (error) {
        if (ignore) return;
        console.error("Failed to load athlete profile:", error);
        setProfileError(
          error.response?.data?.message ||
            "Unable to load your sports profile records. Please check your connection and retry.",
        );
      } finally {
        if (!ignore) {
          setIsLoadingProfile(false);
        }
      }
    };

    loadProfile();

    return () => {
      ignore = true;
    };
  }, [hasProfileDetails, userEmail, reset]);

  const formValues = useWatch({ control });

  const selectedCourse = formValues?.course;
  const availableCourses = Object.keys(ACADEMIC_PROGRAMS);
  const availableBranches = ACADEMIC_PROGRAMS[selectedCourse]?.branches || [];
  const hasBranches = availableBranches.length > 0;
  const isPermanentStudent = !isProvisional;

  const activeMandatoryKeys = [
    "photo",
    "full_name",
    "father_name",
    "date_of_birth",
    "gender",
    "phone",
    "course",
    "year",
    ...(hasBranches ? ["branch"] : []),
    ...(isPermanentStudent ? ["urn", "crn"] : []),
  ];

  const totalRequiredFields = activeMandatoryKeys.length;

  const filledCount = activeMandatoryKeys.filter((key) => {
    if (key === "photo") return Boolean(athleteProfilePicDoc?.preview);
    return Boolean(formValues?.[key]?.toString().trim());
  }).length;

  const completionPercent =
    totalRequiredFields > 0
      ? Math.min(100, Math.round((filledCount / totalRequiredFields) * 100))
      : 100;

  const phoneValue = formValues?.phone;
  const urnValue = formValues?.urn;
  const crnValue = formValues?.crn;

  const availableCoursesDuration = [
    "1st Year",
    "2nd Year",
    "3rd Year",
    "4th Year",
  ].filter(
    (_, index) => index < ACADEMIC_PROGRAMS[selectedCourse]?.durationYears,
  );

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) {
      setPhotoError("Only JPG and PNG images are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size > 1 * 1024 * 1024) {
      setPhotoError("Maximum image size is 1 MB.");
      e.target.value = "";
      return;
    }
    setPhotoError(null);
    setAthleteProfilePicDoc({
      file,
      preview: URL.createObjectURL(file),
    });
  };

  const handleRemovePhoto = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setAthleteProfilePicDoc(null);
    const input = document.getElementById("athlete_photo_input");
    if (input) input.value = "";
    setPhotoError(null);
  };

  const handleCancel = () => {
    reset(savedProfile);
    if (savedPhotoUrl) {
      setAthleteProfilePicDoc({
        file: null,
        preview: savedPhotoUrl,
      });
    } else {
      setAthleteProfilePicDoc(null);
    }
    const input = document.getElementById("athlete_photo_input");
    if (input) input.value = "";
    setPhotoError(null);
    setIsEditing(false);
  };

  const onSubmit = async (data) => {
    if (!athleteProfilePicDoc?.preview) {
      setPhotoError("Please upload your profile photo.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    try {
      const formData = new FormData();
      if (athleteProfilePicDoc?.file) {
        formData.append("photo", athleteProfilePicDoc.file);
      }
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });

      const response = await axios.post(
        `${API_URL}/user/athlete-profile`,
        formData,
        {
          withCredentials: true,
        },
      );

      // On successful submission: update saved snapshots and switch to View Mode
      setSavedProfile({ ...data });
      setSavedPhotoUrl(athleteProfilePicDoc?.preview || null);
      setIsEditing(false);
      updateUser({
        is_profile_complete: true,
        is_profile_completed: true,
        is_athlete_profile_details_exists: true,
      });
      console.log({ response });
    } catch (error) {
      console.error(error);
    }
  };

  const handleEmailUpdate = async () => {
    const enteredEmail = (formValues?.email || "").trim().toLowerCase();
    const currentEmail = (user?.email || "").trim().toLowerCase();

    if (!enteredEmail) {
      setError("email", {
        type: "manual",
        message: "Please enter your updated official college email.",
      });
      return;
    }

    if (enteredEmail === currentEmail) {
      setError("email", {
        type: "manual",
        message:
          "Enter a new official email. Current provisional email is expired.",
      });
      return;
    }

    if (!/^[a-zA-Z0-9._%+-]+@gndec\.ac\.in$/.test(enteredEmail)) {
      setError("email", {
        type: "manual",
        message: "Official college email must end with @gndec.ac.in",
      });
      return;
    }

    clearErrors("email");
    setEmailSuccessToast("");

    try {
      setIsSendingOtp(true);
      await axios.post(
        `${API_URL}/user/request-email-otp`,
        { newEmail: enteredEmail },
        { withCredentials: true },
      );

      setOtpRemainingSeconds(300);
      setPendingOtpEmail(enteredEmail);
      setIsOtpModalOpen(true);
    } catch (err) {
      const apiMsg =
        err.response?.data?.message ||
        "Failed to send verification code. Please check your network and try again.";

      const leftSeconds = err.response?.data?.errors?.[0]?.leftSeconds;
      if (leftSeconds && leftSeconds > 0) {
        setOtpRemainingSeconds(leftSeconds);
        setPendingOtpEmail(enteredEmail);
        setIsOtpModalOpen(true);
        clearErrors("email");
        return;
      }

      setError("email", {
        type: "manual",
        message: apiMsg,
      });
    } finally {
      setIsSendingOtp(false);
    }
  };

  // 1. Initial Loading State: Render unified LoadingExperience
  if (isLoadingProfile) {
    return (
      <LoadingExperience
        phase="loading"
        title="Fetching profile details"
        description="Retrieving personal and academic information for your sports clearance..."
        identity={user?.username}
        identityType="user"
        variant="fullscreen"
      />
    );
  }

  // 2. Error State: Clear error message and retry action
  if (profileError) {
    return (
      <div
        role="alert"
        className={`w-full rounded-3xl p-6 sm:p-8 border flex flex-col items-center justify-center text-center gap-4 ${
          darkMode
            ? "bg-[#202020] border-rose-500/20 text-[#F9F6F0]"
            : "bg-white border-rose-200 text-[#171717] shadow-sm"
        }`}
      >
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
          <AlertCircleIcon className="w-6 h-6" />
        </div>
        <div className="space-y-1 max-w-md">
          <h3 className="text-base sm:text-lg font-bold font-['Outfit']">
            Unable to Load Sports Profile
          </h3>
          <p className="text-xs sm:text-sm text-[#8E8271] leading-relaxed">
            {profileError}
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchAthleteProfileDetails()}
          className={`h-11 px-5 rounded-xl font-bold text-xs flex items-center gap-2 border transition-none cursor-pointer active:scale-98 ${
            darkMode
              ? "bg-[#292522] border-[#C18A49]/30 text-[#E9C99B] hover:bg-[#332B25]"
              : "bg-[#F9F6F0] border-[#ECE4D8] text-[#171717] hover:bg-[#ECE4D8]"
          }`}
        >
          <RotateCcwIcon className="w-4 h-4 shrink-0" />
          <span>Retry Profile Fetch</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full pb-24 sm:pb-8 space-y-6">
      {/* First-Time Onboarding Banner */}
      {!user.is_profile_completed && (
        <div
          className={`rounded-2xl p-4 flex items-start gap-3 border ${
            darkMode
              ? "bg-[#C18A49]/10 border-[#C18A49]/25 text-[#E9C99B]"
              : "bg-[#ECE4D8] border-[#D8CCBD] text-[#292522]"
          }`}
        >
          <InfoIcon className="w-4 h-4 shrink-0 mt-0.5 text-[#C18A49]" />
          <div>
            <p className="text-xs font-bold mb-0.5 font-['Outfit']">
              Profile Setup Required
            </p>
            <p className="text-[11px] leading-relaxed opacity-90">
              Complete your athlete profile to register for GNDEC sports events.
              All fields marked required are needed for PTU Inter-College
              clearance.
            </p>
          </div>
        </div>
      )}

      {/* ================= 1. WARM EDITORIAL TOP ATHLETE SUMMARY HERO CARD ================= */}
      <div
        className={`rounded-3xl p-5 sm:p-7 md:p-8 border relative overflow-hidden transition-none ${
          darkMode
            ? "bg-linear-to-r from-[#2A231C] via-[#221D18] to-[#1A1714] border-[#C18A49]/25 text-[#F9F6F0] shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
            : "bg-linear-to-r from-[#F7F2EA] via-[#EFE6D8] to-[#E9DEC9] border-[#D8CCBD] text-[#171717] shadow-[0_12px_36px_rgba(41,37,34,0.06)]"
        }`}
      >
        {/* Subtle Ambient Warm Glow (Right side of hero) */}
        <div
          className={`absolute -right-20 -top-20 w-80 h-80 rounded-full blur-3xl pointer-events-none ${
            darkMode ? "bg-[#C18A49]/15" : "bg-[#E9C99B]/35"
          }`}
        />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Left: Avatar / Photo Upload + Identity Details */}
          <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-7 flex-1 min-w-0 w-full">
            {/* Dedicated Profile Photo Manager (Mutually exclusive states, zero layout shifts) */}
            <ProfilePhotoManager
              isEditing={isEditing}
              previewUrl={athleteProfilePicDoc?.preview}
              photoError={photoError}
              darkMode={darkMode}
              hasExistingProfile={isProfileComplete}
              onPhotoChange={handlePhotoChange}
              onRemovePhoto={handleRemovePhoto}
              onEnterEdit={() => setIsEditing(true)}
            />

            {/* Profile Header Text - Editorial Typography */}
            <div className="flex flex-col justify-center gap-2.5 text-center sm:text-left flex-1 min-w-0 self-center">
              {/* Group A: Profile Status (Interactive Profile Active Badge) */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 relative">
                {isProfileComplete ? (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveBadgePopover((prev) =>
                          prev === "active_status" ? null : "active_status",
                        )
                      }
                      aria-label="Profile status details"
                      aria-expanded={activeBadgePopover === "active_status"}
                      className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1 hover:bg-emerald-500/25 cursor-pointer transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.15)]"
                    >
                      <CheckCircleIcon className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                      <span>Profile Active</span>
                    </button>

                    {activeBadgePopover === "active_status" && (
                      <div
                        ref={badgePopoverRef}
                        className={`absolute left-0 sm:left-0 top-full mt-2 z-50 w-64 rounded-xl border p-3 text-left shadow-2xl backdrop-blur-md animate-fade-in ${
                          darkMode
                            ? "bg-[#201F1D] border-[#493A29] text-[#F5F1E8]"
                            : "bg-[#FFFFFF] border-[#E5D7C2] text-[#26231F]"
                        }`}
                      >
                        <p className="font-bold text-xs text-emerald-600 dark:text-emerald-400 mb-1 flex items-center gap-1.5">
                          <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Collegiate Sports Clearance</span>
                        </p>
                        <p className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] leading-relaxed">
                          Your profile is fully active in the GNDEC sports
                          directory and cleared to register for upcoming
                          tournaments.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveBadgePopover(null)}
                          className="mt-2 text-[10px] font-bold text-[#C18A49] dark:text-[#E9C99B] hover:underline cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                    Profile Setup Required
                  </span>
                )}

                {isEditing && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#C18A49]/15 text-[#C18A49] dark:text-[#E9C99B] border border-[#C18A49]/30">
                    Editing Mode
                  </span>
                )}
              </div>

              {/* Group B: Identity Heading */}
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-3 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl font-black font-['Outfit'] tracking-tight">
                    {user?.username
                      ? user.username.charAt(0).toUpperCase() +
                        user.username.slice(1)
                      : "Athlete"}
                  </h1>
                </div>
                <p className="text-xs text-[#8E8271] font-medium mt-0.5">
                  @{user?.username} · {formValues?.course || "Athlete"}
                </p>
              </div>

              {/* Group C: Contact Info */}
              <div className="flex flex-col items-center sm:items-start gap-1.5 text-xs">
                {/* Email row */}
                <div className="flex items-center gap-2 font-medium max-w-full">
                  <FormMailIcon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isProvisional ? "text-rose-500" : "text-[#C18A49]"
                    }`}
                  />
                  <span
                    className={`truncate ${
                      isProvisional
                        ? "text-rose-500 font-semibold"
                        : "text-[#292522] dark:text-[#E9C99B] font-semibold"
                    }`}
                  >
                    {user?.email}
                  </span>
                  {isProvisional ? (
                    <div className="relative inline-flex items-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveBadgePopover((prev) =>
                            prev === "email_info" ? null : "email_info",
                          );
                        }}
                        aria-label="Provisional Email Info"
                        className="p-1 rounded-full hover:bg-rose-500/10 focus:outline-none cursor-pointer transition-none"
                      >
                        <InfoIcon className="w-3.5 h-3.5 text-rose-500 hover:text-rose-600" />
                      </button>

                      {activeBadgePopover === "email_info" && (
                        <div
                          ref={badgePopoverRef}
                          className={`absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 bottom-full mb-2 z-50 w-64 max-w-[calc(100vw-3rem)] rounded-xl border p-3 text-center shadow-2xl backdrop-blur-md animate-fade-in ${
                            darkMode
                              ? "bg-[#201F1D] border-[#493A29] text-[#F5F1E8]"
                              : "bg-[#FFFFFF] border-[#E5D7C2] text-[#26231F]"
                          }`}
                        >
                          <p className="font-semibold text-rose-500 text-xs mb-1">
                            Temporary Assigned Email
                          </p>
                          <p className="text-[11px] leading-relaxed text-[#8C7C67] dark:text-[#A99A85]">
                            This email is provisional. You must update it within
                            3 months when official college credentials are
                            released.
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveBadgePopover(null)}
                            className="mt-2 text-[10px] font-bold text-[#C18A49] dark:text-[#E9C99B] hover:underline cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="relative inline-flex items-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveBadgePopover((prev) =>
                            prev === "email_info" ? null : "email_info",
                          );
                        }}
                        aria-label="Verified Institutional Email"
                        className="p-1 rounded-full hover:bg-[#C18A49]/10 focus:outline-none cursor-pointer transition-none"
                      >
                        <InfoIcon className="w-3.5 h-3.5 text-[#C18A49]" />
                      </button>

                      {activeBadgePopover === "email_info" && (
                        <div
                          ref={badgePopoverRef}
                          className={`absolute left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 bottom-full mb-2 z-50 w-64 max-w-[calc(100vw-3rem)] rounded-xl border p-3 text-center shadow-2xl backdrop-blur-md animate-fade-in ${
                            darkMode
                              ? "bg-[#201F1D] border-[#493A29] text-[#F5F1E8]"
                              : "bg-[#FFFFFF] border-[#E5D7C2] text-[#26231F]"
                          }`}
                        >
                          <p className="font-semibold text-[#C18A49] dark:text-[#D6B477] text-xs mb-1">
                            Verified Institutional Email
                          </p>
                          <p className="text-[11px] leading-relaxed text-[#8C7C67] dark:text-[#A99A85]">
                            Authenticated directly via GNDEC institutional
                            Google Workspace directory.
                          </p>
                          <button
                            type="button"
                            onClick={() => setActiveBadgePopover(null)}
                            className="mt-2 text-[10px] font-bold text-[#C18A49] dark:text-[#E9C99B] hover:underline cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Phone row */}
                <div className="flex items-center gap-2 font-medium">
                  {phoneValue && phoneValue.trim().length === 10 ? (
                    <div className="flex items-center gap-1.5 text-[#292522] dark:text-[#E9C99B]">
                      <PhoneCallIcon className="w-3.5 h-3.5 text-[#C18A49] shrink-0" />
                      <span>+91 {phoneValue}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-rose-500 font-semibold">
                      <PhoneCallIcon className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>Phone unlinked</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Group D: Academic Identifiers (Interactive URN / CRN Badges) */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 relative">
                {/* URN Badge with Interactive Tooltip Popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveBadgePopover((prev) =>
                        prev === "urn" ? null : "urn",
                      );
                    }}
                    aria-label="University Roll Number information"
                    aria-expanded={activeBadgePopover === "urn"}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border tracking-tight cursor-pointer transition-none flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C18A49] ${
                      urnValue
                        ? "bg-[#C18A49]/15 text-[#292522] dark:text-[#E9C99B] border-[#C18A49]/30 hover:bg-[#C18A49]/25"
                        : "bg-[#ECE4D8]/60 dark:bg-[#292522] text-[#8E8271] border-[#D8CCBD]/40 dark:border-white/5 hover:border-[#C18A49]/30"
                    }`}
                  >
                    <span>URN: {urnValue ? urnValue : "Pending"}</span>
                  </button>

                  {activeBadgePopover === "urn" && (
                    <div
                      ref={badgePopoverRef}
                      className={`absolute left-0 sm:left-0 bottom-full mb-2 z-50 w-64 max-w-[calc(100vw-3rem)] rounded-xl border p-3 text-left shadow-2xl backdrop-blur-md animate-fade-in ${
                        darkMode
                          ? "bg-[#201F1D] border-[#493A29] text-[#F5F1E8]"
                          : "bg-[#FFFFFF] border-[#E5D7C2] text-[#26231F]"
                      }`}
                    >
                      <p className="font-bold text-xs text-[#C18A49] dark:text-[#D6B477] mb-0.5">
                        University Roll Number (URN)
                      </p>
                      <p className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] leading-relaxed">
                        Issued by I.K. Gujral Punjab Technical University
                        (IKGPTU). Required for inter-college university athletic
                        eligibility stamping.
                      </p>
                      <p className="text-[11px] font-semibold mt-1 text-[#26231F] dark:text-[#F5F1E8]">
                        Current: {urnValue || "Pending university allotment"}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveBadgePopover(null)}
                        className="mt-2 text-[10px] font-bold text-[#C18A49] dark:text-[#D6B477] hover:underline cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>

                {/* CRN Badge with Interactive Tooltip Popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveBadgePopover((prev) =>
                        prev === "crn" ? null : "crn",
                      );
                    }}
                    aria-label="College Roll Number information"
                    aria-expanded={activeBadgePopover === "crn"}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border tracking-tight cursor-pointer transition-none flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C18A49] ${
                      crnValue
                        ? "bg-[#C18A49]/15 text-[#292522] dark:text-[#E9C99B] border-[#C18A49]/30 hover:bg-[#C18A49]/25"
                        : "bg-[#ECE4D8]/60 dark:bg-[#292522] text-[#8E8271] border-[#D8CCBD]/40 dark:border-white/5 hover:border-[#C18A49]/30"
                    }`}
                  >
                    <span>CRN: {crnValue ? crnValue : "Pending"}</span>
                  </button>

                  {activeBadgePopover === "crn" && (
                    <div
                      ref={badgePopoverRef}
                      className={`absolute right-0 sm:left-0 sm:right-auto bottom-full mb-2 z-50 w-64 max-w-[calc(100vw-3rem)] rounded-xl border p-3 text-left shadow-2xl backdrop-blur-md animate-fade-in ${
                        darkMode
                          ? "bg-[#201F1D] border-[#493A29] text-[#F5F1E8]"
                          : "bg-[#FFFFFF] border-[#E5D7C2] text-[#26231F]"
                      }`}
                    >
                      <p className="font-bold text-xs text-[#C18A49] dark:text-[#D6B477] mb-0.5">
                        College Roll Number (CRN)
                      </p>
                      <p className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] leading-relaxed">
                        Internal departmental roll number assigned by Guru Nanak
                        Dev Engineering College (GNDEC) for campus athletic
                        records.
                      </p>
                      <p className="text-[11px] font-semibold mt-1 text-[#26231F] dark:text-[#F5F1E8]">
                        Current: {crnValue || "Pending college allotment"}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveBadgePopover(null)}
                        className="mt-2 text-[10px] font-bold text-[#C18A49] dark:text-[#D6B477] hover:underline cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Mandatory Details Dynamic Progress Card (Editorial Styling) */}
          <div className="w-full lg:w-auto flex justify-center lg:justify-end shrink-0 self-center">
            <div
              className={`p-5 rounded-2xl border transition-none w-full max-w-sm sm:w-88 flex flex-col gap-3.5 ${
                completionPercent === 100
                  ? darkMode
                    ? "bg-[#292522]/90 border-[#C18A49]/40 shadow-xl shadow-black/40"
                    : "bg-white border-[#C18A49]/30 shadow-md shadow-[#C18A49]/5"
                  : darkMode
                    ? "bg-[#202020] border-white/10 shadow-lg shadow-black/30"
                    : "bg-white/95 border-[#D8CCBD] shadow-sm"
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Dynamic Circular Progress Meter */}
                <div className="relative w-13 h-13 flex items-center justify-center shrink-0">
                  {completionPercent === 100 && (
                    <div
                      className="absolute inset-0 rounded-full bg-[#C18A49]/20 animate-ping pointer-events-none"
                      style={{ animationDuration: "2s" }}
                    />
                  )}
                  <svg
                    className="w-13 h-13 -rotate-90 relative z-10"
                    viewBox="0 0 36 36"
                  >
                    {/* Background Track */}
                    <path
                      className={darkMode ? "text-[#171717]" : "text-[#ECE4D8]"}
                      strokeWidth="3.2"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    {/* Animated Progress Stroke */}
                    <path
                      className={
                        completionPercent === 100
                          ? "text-[#C18A49] drop-shadow-[0_0_6px_rgba(193,138,73,0.4)]"
                          : "text-[#C18A49] drop-shadow-[0_0_4px_rgba(193,138,73,0.25)]"
                      }
                      strokeDasharray={`${completionPercent}, 100`}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span
                    className={`absolute font-black text-xs tracking-tight z-10 ${
                      completionPercent === 100
                        ? "text-[#C18A49] dark:text-[#E9C99B]"
                        : "text-[#171717] dark:text-[#F9F6F0]"
                    }`}
                  >
                    {completionPercent}%
                  </span>
                </div>

                {/* Status & Copy */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1.5 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E8271] truncate">
                      Mandatory Details
                    </span>
                    <span
                      className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap leading-none ${
                        completionPercent === 100
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                          : "bg-[#825329]/15 text-[#825329] dark:text-[#D6B477] border border-[#825329]/30"
                      }`}
                    >
                      {completionPercent === 100 ? "Complete" : "In Progress"}
                    </span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-extrabold tracking-tight truncate leading-snug font-['Outfit']">
                    {completionPercent === 100
                      ? "Ready for Submission"
                      : "Mandatory Setup Pending"}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-[#8E8271] font-medium truncate mt-0.5">
                    {filledCount} of {totalRequiredFields} Required Fields
                    Filled
                  </p>
                </div>
              </div>

              {/* Segmented Micro-Track Progress Bar */}
              <div className="w-full bg-[#ECE4D8] dark:bg-[#171614] h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    completionPercent === 100
                      ? "bg-linear-to-r from-[#825329] via-[#C99A50] to-[#D6B477]"
                      : "bg-linear-to-r from-[#825329] to-[#C99A50]"
                  }`}
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* ================= FORM (REACT HOOK FORM) ================= */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* ================= SECTION 1: PERSONAL INFORMATION ================= */}
        <div
          className={`rounded-2xl p-5 sm:p-6 transition-none border ${
            isEditing
              ? darkMode
                ? "bg-[#202020] border-[#C18A49]/20 text-[#F9F6F0]"
                : "bg-white border-[#ECE4D8] text-[#171717]"
              : darkMode
                ? "bg-[#202020]/90 border-white/5 text-[#F9F6F0]"
                : "bg-white/80 border-[#ECE4D8] text-[#171717]"
          }`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-black/5 dark:border-white/5 mb-5">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl ${
                  darkMode
                    ? "bg-[#C18A49]/15 text-[#E9C99B]"
                    : "bg-[#292522] text-[#E9C99B] shadow-xs"
                }`}
              >
                <UserIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold font-['Outfit']">
                  1. Personal Information
                </h3>
                <p className="text-xs text-[#8E8271]">
                  Basic identity verified with your GNDEC admission registry
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {/* Full Name */}
            {isEditing ? (
              <FormControl
                label="Full Name"
                id="full_name"
                autoComplete="name"
                placeholder="Enter Your Full Name"
                register={register}
                rules={{
                  required: {
                    value: true,
                    message: "Full Name is required",
                  },
                  minLength: {
                    value: 3,
                    message: "Full Name be at least 3 characters long",
                  },
                  pattern: {
                    value: /^[a-zA-Z ]+$/,
                    message: "Only letters and spaces are allowed.",
                  },
                  setValueAs: (v) => v.trim().replace(/\s+/g, " "),
                }}
                errors={errors}
              />
            ) : (
              <DisplayField label="Full Name" value={formValues?.full_name} />
            )}

            {/* Father's Name */}
            {isEditing ? (
              <FormControl
                label="Father's Name"
                id="father_name"
                autoComplete="off"
                placeholder="Enter Your Father's Name"
                register={register}
                rules={{
                  required: {
                    value: true,
                    message: "Father's Name is required",
                  },
                  minLength: {
                    value: 3,
                    message: "Father's Name be at least 3 characters long",
                  },
                  pattern: {
                    value: /^[a-zA-Z ]+$/,
                    message: "Only letters and spaces are allowed.",
                  },
                  setValueAs: (v) => v.trim().replace(/\s+/g, " "),
                }}
                errors={errors}
              />
            ) : (
              <DisplayField
                label="Father's Name"
                value={formValues?.father_name}
              />
            )}

            {/* Date of Birth */}
            {isEditing ? (
              <FormControl.DatePicker
                label="Date of Birth"
                id="date_of_birth"
                register={register}
                setValue={setValue}
                control={control}
                watch={watch}
                minYear={new Date().getFullYear() - 25}
                maxYear={new Date().getFullYear() - 16}
                rules={{
                  required: {
                    type: true,
                    message: "Date of birth is required",
                  },
                  validate: (val) => {
                    if (!val) return "Date of birth is required";
                    const birthYear = new Date(val).getFullYear();
                    const age = new Date().getFullYear() - birthYear;
                    if (age < 16 || age > 25) {
                      return "Collegiate athlete must be between 16 and 25 years old";
                    }
                    return true;
                  },
                }}
                errors={errors}
              />
            ) : (
              <DisplayField
                label="Date of Birth"
                value={
                  formValues?.date_of_birth
                    ? new Date(formValues.date_of_birth).toLocaleDateString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      )
                    : null
                }
              />
            )}

            {/* Gender */}
            {isEditing ? (
              <FormControl.Select
                label="Gender"
                id="gender"
                control={control}
                options={[
                  { value: "Male", label: "♂ Male" },
                  { value: "Female", label: "♀ Female" },
                ]}
                rules={{
                  required: {
                    value: true,
                    message: "Please select your gender.",
                  },
                }}
                errors={errors}
              />
            ) : (
              <DisplayField label="Gender" value={formValues?.gender} />
            )}

            {/* Phone Number */}
            {isEditing ? (
              <FormControl.Phone
                label="Phone Number"
                id="phone"
                placeholder="Enter Your 10-digit mobile number"
                register={register}
                rules={{
                  required: {
                    value: true,
                    message: "Phone number is required",
                  },
                  pattern: {
                    value: /^[6-9]\d{9}$/,
                    message: "Invalid 10-digit phone number",
                  },
                }}
                errors={errors}
              />
            ) : (
              <DisplayField
                label="Phone Number"
                value={formValues?.phone ? `+91 ${formValues.phone}` : null}
              />
            )}

            {/* Official Email */}
            {isEditing ? (
              <div className="flex flex-col gap-1.5">
                <FormControl
                  label="College Email"
                  id="email"
                  autoComplete="email"
                  type="email"
                  disabled={!isProvisionalExpired}
                  placeholder="Enter your College Email (example@gndec.ac.in)"
                  register={register}
                  rules={{
                    required: { value: true, message: "Email is required" },
                    pattern: {
                      value: /^[a-zA-Z0-9._%+-]+@gndec\.ac\.in$/,
                      message: "Valid College Mail must end with @gndec.ac.in",
                    },
                  }}
                  headerRight={
                    isProvisional ? (
                      isProvisionalExpired ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-rose-500">
                          <AlertCircleIcon className="w-3.5 h-3.5" />
                          Update Required
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-500">
                          <InfoIcon className="w-3.5 h-3.5" />
                          Temporary Active
                        </span>
                      )
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                        <CheckCircleIcon className="w-3.5 h-3.5" />
                        Verified College Email
                      </span>
                    )
                  }
                  errors={errors}
                />

                {/* Verification CTA Action Button for Expired Provisional Accounts */}
                {isProvisionalExpired && (
                  <div className="flex flex-col gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={handleEmailUpdate}
                      disabled={isSendingOtp}
                      className={`w-full h-11 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-none cursor-pointer select-none active:scale-98 ${
                        isSendingOtp ? "opacity-70 cursor-not-allowed" : ""
                      } ${
                        darkMode
                          ? "bg-[#C18A49]/15 border border-[#C18A49]/30 text-[#E9C99B] hover:bg-[#C18A49]/25"
                          : "bg-[#ECE4D8] border border-[#D8CCBD] text-[#292522] hover:bg-[#D8CCBD]"
                      }`}
                    >
                      {isSendingOtp ? (
                        <>
                          <SpinnerIcon className="w-4 h-4 shrink-0" />
                          <span>Dispatching Verification OTP...</span>
                        </>
                      ) : (
                        <>
                          <ProfileMailIcon className="w-4 h-4 shrink-0" />
                          <span>Send Verification OTP</span>
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-[#8E8271] leading-tight">
                      Your temporary college email has expired. Enter your
                      official @gndec.ac.in email and verify via OTP.
                    </p>
                  </div>
                )}

                {/* Success feedback toast when email is updated */}
                {emailSuccessToast && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                    <CheckCircleIcon className="w-4 h-4 shrink-0" />
                    <span>{emailSuccessToast}</span>
                  </div>
                )}
              </div>
            ) : (
              <DisplayField
                label="College Email"
                value={formValues?.email || user?.email}
              />
            )}
          </div>
        </div>

        {/* ================= SECTION 2: ACADEMIC INFORMATION ================= */}
        <div
          className={`rounded-2xl p-5 sm:p-6 transition-none border ${
            isEditing
              ? darkMode
                ? "bg-[#202020] border-[#C18A49]/20 text-[#F9F6F0]"
                : "bg-white border-[#ECE4D8] text-[#171717]"
              : darkMode
                ? "bg-[#202020]/90 border-white/5 text-[#F9F6F0]"
                : "bg-white/80 border-[#ECE4D8] text-[#171717]"
          }`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-black/5 dark:border-white/5 mb-5">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl ${
                  darkMode
                    ? "bg-[#C18A49]/15 text-[#E9C99B]"
                    : "bg-[#292522] text-[#E9C99B] shadow-xs"
                }`}
              >
                <GraduationCapIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold font-['Outfit']">
                  2. Academic Information
                </h3>
                <p className="text-xs text-[#8E8271]">
                  Course records for PTU Inter-College sports quota clearance
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {/* Course Program */}
            {isEditing ? (
              <FormControl.Select
                label="Course Program"
                id="course"
                control={control}
                options={availableCourses}
                placeholder="Select Course (e.g., B.Tech, M.Tech)"
                rules={{
                  required: {
                    value: true,
                    message: "Course is required",
                  },
                }}
                errors={errors}
              />
            ) : (
              <DisplayField label="Course Program" value={formValues?.course} />
            )}

            {/* Department / Branch */}
            {isEditing ? (
              <FormControl.Select
                label="Department / Branch"
                id="branch"
                control={control}
                options={availableBranches}
                disabled={
                  !selectedCourse || availableBranches?.length === 0
                    ? true
                    : false
                }
                placeholder={
                  selectedCourse
                    ? availableBranches?.length === 0
                      ? "No Branch Available"
                      : "Select Branch"
                    : "Select Course First"
                }
                rules={{
                  validate: (value) => {
                    if (
                      availableBranches?.length > 0 &&
                      (!value || !value.toString().trim())
                    ) {
                      return "Branch is required";
                    }
                    return true;
                  },
                }}
                errors={errors}
              />
            ) : (
              <DisplayField
                label="Department / Branch"
                value={formValues?.branch || (hasBranches ? null : "N/A")}
              />
            )}

            {/* Academic Year */}
            {isEditing ? (
              <FormControl.Select
                label="Academic Year"
                id="year"
                control={control}
                disabled={!selectedCourse ? true : false}
                options={availableCoursesDuration}
                placeholder={
                  selectedCourse ? "Select Year" : "Select Course First"
                }
                rules={{
                  required: {
                    value: true,
                    message: "Academic year is required",
                  },
                }}
                errors={errors}
              />
            ) : (
              <DisplayField label="Academic Year" value={formValues?.year} />
            )}

            {/* University Roll No (URN) */}
            {isEditing ? (
              <FormControl
                label="University Roll No (URN)"
                id="urn"
                type="text"
                autoComplete="off"
                placeholder="Enter 7-digit URN"
                register={register}
                rules={{
                  validate: (value) => {
                    if (
                      isPermanentStudent &&
                      (!value || !value.toString().trim())
                    ) {
                      return "URN is required";
                    }
                    return true;
                  },
                }}
                headerRight={
                  <span className="text-[10px] text-[#8E8271] font-medium">
                    {isPermanentStudent
                      ? "Required (IKGPTU)"
                      : "IKGPTU Registered"}
                  </span>
                }
                errors={errors}
              />
            ) : (
              <DisplayField
                label="University Roll No (URN)"
                value={formValues?.urn}
                placeholder="Pending / Unassigned"
              />
            )}

            {/* College Roll No (CRN) */}
            {isEditing ? (
              <FormControl
                label="College Roll No (CRN)"
                id="crn"
                type="text"
                autoComplete="off"
                placeholder="Enter college roll number"
                register={register}
                rules={{
                  validate: (value) => {
                    if (
                      isPermanentStudent &&
                      (!value || !value.toString().trim())
                    ) {
                      return "CRN is required";
                    }
                    return true;
                  },
                }}
                headerRight={
                  <span className="text-[10px] text-[#8E8271] font-medium">
                    {isPermanentStudent ? "Required (GNDEC)" : "GNDEC Campus"}
                  </span>
                }
                errors={errors}
              />
            ) : (
              <DisplayField
                label="College Roll No (CRN)"
                value={formValues?.crn}
                placeholder="Pending / Unassigned"
              />
            )}
          </div>
        </div>

        {/* ================= SUBMIT / ACTION FOOTER (Only shown in Edit Mode) ================= */}
        {isEditing && (
          <div
            className={`sticky bottom-0 z-30 sm:static rounded-t-2xl sm:rounded-2xl p-4 sm:p-5 border-t sm:border flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-5 shadow-2xl sm:shadow-none pb-[max(1rem,env(safe-area-inset-bottom))] ${
              darkMode
                ? "bg-[#202020]/95 sm:bg-[#202020] backdrop-blur-md border-[#C18A49]/20 text-[#F9F6F0]"
                : "bg-white/95 sm:bg-white backdrop-blur-md border-[#ECE4D8] text-[#171717]"
            }`}
          >
            {/* AIU Clearance Notice: Compact helper text */}
            <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#8E8271] w-full sm:w-auto text-center sm:text-left justify-center sm:justify-start">
              <AlertCircleIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C18A49] shrink-0" />
              <span className="leading-tight sm:leading-relaxed">
                All fields required for collegiate clearance & AIU roster
                stamping.
              </span>
            </div>

            {/* Action Buttons: Prominent stacked on mobile, inline on desktop */}
            <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
              {isProfileComplete ? (
                <button
                  type="button"
                  onClick={handleCancel}
                  className={`w-full sm:w-auto h-11 px-5 rounded-xl text-xs sm:text-sm font-bold border transition-none cursor-pointer flex items-center justify-center shrink-0 ${
                    darkMode
                      ? "bg-[#292522] border-white/10 text-[#ECE4D8] hover:bg-[#332B25] active:scale-98"
                      : "bg-[#ECE4D8] border-[#D8CCBD] text-[#292522] hover:bg-[#D8CCBD] active:scale-98"
                  }`}
                >
                  Cancel
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className={`w-full sm:w-auto h-11 px-5 rounded-xl text-xs sm:text-sm font-bold border transition-none cursor-pointer flex items-center justify-center shrink-0 ${
                    darkMode
                      ? "bg-rose-500/10 border-rose-500/20 text-rose-300 hover:bg-rose-500/20 active:scale-98"
                      : "bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100 active:scale-98"
                  }`}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className={`w-full sm:w-auto sm:min-w-52.5 h-11.5 px-6 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap flex items-center justify-center gap-2 shadow-sm transition-none cursor-pointer select-none active:scale-98 ${
                  isSubmitting ? "opacity-70 cursor-not-allowed" : ""
                } ${
                  darkMode
                    ? "bg-linear-to-r from-[#C18A49] to-[#E9C99B] text-[#171717] hover:brightness-105 shadow-[#C18A49]/20"
                    : "bg-linear-to-b from-[#292522] via-[#202020] to-[#171717] text-[#E9C99B] hover:brightness-110 shadow-slate-900/20"
                }`}
              >
                <div className="w-4 h-4 shrink-0 flex items-center justify-center">
                  {isSubmitting ? (
                    <SpinnerIcon className="w-4 h-4" />
                  ) : (
                    <CheckIcon className="w-4 h-4" />
                  )}
                </div>
                <span className="truncate">
                  {isSubmitting
                    ? "Saving..."
                    : isProfileComplete
                      ? "Save Changes"
                      : "Save & Complete Profile"}
                </span>
              </button>
            </div>
          </div>
        )}
      </form>

      {/* OTP Verification Modal for Expired Provisional Email Update */}
      <EmailUpdateOtpModal
        isOpen={isOtpModalOpen}
        onClose={() => {
          setIsOtpModalOpen(false);
          setOtpRemainingSeconds(null);
        }}
        newEmail={pendingOtpEmail}
        remainingSeconds={otpRemainingSeconds}
        onOtpVerified={(verifiedEmail, updatedUser) => {
          setOtpRemainingSeconds(null);
          // 1. Update React Hook Form value
          setValue("email", verifiedEmail);
          clearErrors("email");

          // 2. Update snapshots for cancel restoration
          setSavedProfile((prev) => ({ ...prev, email: verifiedEmail }));

          // 3. Atomically synchronize AuthContext with confirmed backend user
          if (updatedUser) {
            updateUser(updatedUser);
          } else {
            updateUser({
              email: verifiedEmail,
              is_email_verified: true,
              is_provisional: false,
              provisional_expires_at: null,
              profile_details: {
                is_provisional: false,
                provisional_expires_at: null,
              },
            });
          }

          // 4. Trigger visual success feedback in parent component
          setEmailSuccessToast(
            `Official email ${verifiedEmail} verified and saved!`,
          );
        }}
      />
    </div>
  );
}
