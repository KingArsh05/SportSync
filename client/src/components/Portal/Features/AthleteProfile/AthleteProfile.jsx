import { useState, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useAuth } from "../../../../context/AuthContext";
import { useTheme } from "../../../../context/ThemeContext";
import { ACADEMIC_PROGRAMS } from "../../../../common/academicData";
import EmailUpdateOtpModal from "./EmailUpdateOtpModal";
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  User,
  Check,
  Info,
  X,
  Loader2,
  Pencil,
  Calendar,
  Phone,
  Mail,
  BookOpen,
  Hash,
} from "lucide-react";
import FormControl from "../../../../common/FormControl";
import {
  MailIcon,
  PhoneCallIcon,
} from "../../../../icons/common/FormControlIcons";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const FIELD_ICONS = {
  "Full Name": User,
  "Father's Name": User,
  "Date of Birth": Calendar,
  Gender: User,
  "Phone Number": Phone,
  "College Email": Mail,
  "Course Program": GraduationCap,
  "Department / Branch": GraduationCap,
  "Academic Year": BookOpen,
  "University Roll No (URN)": Hash,
  "College Roll No (CRN)": Hash,
};

// Reusable clean read-only field display component for View Mode
function DisplayField({ label, value, placeholder = "—" }) {
  const Icon = FIELD_ICONS[label] || Info;
  return (
    <div className="flex items-center gap-3 py-3 border-b border-slate-100 dark:border-white/5 last:border-b-0">
      <div className="shrink-0 w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center">
        <Icon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
      </div>
      <div className="flex flex-col gap-0.5 min-w-0 flex-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {label}
        </span>
        <span
          className={`text-sm font-semibold truncate ${
            value
              ? "text-slate-900 dark:text-white"
              : "text-slate-400 dark:text-slate-600 italic font-normal"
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

  // Mode state: false = View Mode (default), true = Edit Mode
  const [isEditing, setIsEditing] = useState(
    !user?.is_athlete_profile_details_exists,
  );

  // Photo document state (holds raw File + preview URL)
  const [athleteProfilePicDoc, setAthleteProfilePicDoc] = useState(null);
  const [photoError, setPhotoError] = useState(null);
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [pendingOtpEmail, setPendingOtpEmail] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [emailSuccessToast, setEmailSuccessToast] = useState("");

  // Reusable derived expiry status for provisional accounts
  const isProvisionalExpired = Boolean(
    user?.is_provisional &&
      user?.provisional_expires_at &&
      new Date().getTime() > new Date(user.provisional_expires_at).getTime()
  );

  // Saved snapshots for pristine cancel restoration without redundant API calls
  const [savedProfile, setSavedProfile] = useState({});
  const [savedPhotoUrl, setSavedPhotoUrl] = useState(null);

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

  useEffect(() => {
    const populateForm = (data) => {
      const formData = {
        full_name: data?.full_name || "",
        father_name: data?.father_name || "",
        date_of_birth: data?.date_of_birth
          ? data.date_of_birth.split("T")[0]
          : "",
        gender: data?.gender || "",
        phone: data?.phone || "",
        email: user?.email || "",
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
    };

    const getAthleteProfileDetails = async () => {
      try {
        const { data: response } = await axios.get(
          `${API_URL}/user/athlete-profile`,
          {
            withCredentials: true,
          },
        );
        populateForm(response.data);
      } catch (error) {
        console.log(error.message);
      }
    };

    if (user?.is_athlete_profile_details_exists) {
      getAthleteProfileDetails();
    }
  }, [user?.is_athlete_profile_details_exists, user?.email, reset]);

  // Use useWatch hook for safe, compiler-compatible reactivity
  const formValues = useWatch({ control });

  // Base fields required for every athlete
  const selectedCourse = formValues?.course;
  const availableCourses = Object.keys(ACADEMIC_PROGRAMS);
  const availableBranches = ACADEMIC_PROGRAMS[selectedCourse]?.branches || [];
  const hasBranches = availableBranches.length > 0;
  const isPermanentStudent = !user?.is_provisional;

  // Dynamically assemble required fields based on user account type & selected program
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
      // file size must be less than 1MB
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
    // 1. Reset form back to last-saved server data
    reset(savedProfile);

    // 2. Restore initial saved photo
    if (savedPhotoUrl) {
      setAthleteProfilePicDoc({
        file: null,
        preview: savedPhotoUrl,
      });
    } else {
      setAthleteProfilePicDoc(null);
    }

    // 3. Reset file input & error
    const input = document.getElementById("athlete_photo_input");
    if (input) input.value = "";
    setPhotoError(null);

    // 4. Return to View Mode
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
        message: "Enter a new official email. Current provisional email is expired.",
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
        { withCredentials: true }
      );

      setPendingOtpEmail(enteredEmail);
      setIsOtpModalOpen(true);
    } catch (err) {
      const apiMsg =
        err.response?.data?.message ||
        "Failed to send verification code. Please check your network and try again.";
      setError("email", {
        type: "manual",
        message: apiMsg,
      });
    } finally {
      setIsSendingOtp(false);
    }
  };

  return (
    <div className="w-full sm:pb-4 space-y-6">
      {/* First-Time Onboarding Banner */}
      {!user?.is_athlete_profile_details_exists && (
        <div
          className={`rounded-2xl p-4 flex items-start gap-3 border ${
            darkMode
              ? "bg-sky-500/5 border-sky-500/15 text-sky-300"
              : "bg-sky-50 border-sky-100 text-sky-700"
          }`}
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-500" />
          <div>
            <p className="text-xs font-bold mb-0.5">Profile Setup Required</p>
            <p className="text-[11px] leading-relaxed opacity-90">
              Complete your athlete profile to register for GNDEC sports events.
              All fields marked required are needed for PTU Inter-College
              clearance.
            </p>
          </div>
        </div>
      )}

      {/* ================= 1. TOP ATHLETE SUMMARY CARD ================= */}
      <div
        className={`rounded-2xl p-4 sm:p-5 md:p-6 border relative ${
          darkMode
            ? "bg-[#0b1528] border-white/10 text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        {/* Mobile-Only Compact Icon Edit Button (top-right corner of card below 640px) */}
        {!isEditing && user?.is_athlete_profile_details_exists && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            aria-label="Edit Profile"
            title="Edit Profile"
            className={`sm:hidden absolute top-3.5 right-3.5 w-10 h-10 rounded-xl border flex items-center justify-center transition-none cursor-pointer active:scale-95 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              darkMode
                ? "bg-slate-800/80 border-white/10 text-slate-300 hover:bg-slate-700/80 hover:text-white"
                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}

        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Left: Avatar / Photo Upload + Identity Details */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 flex-1 min-w-0 w-full">
            {/* Photo Column - Complete vertical unit centered against identity section */}
            <div className="flex flex-col items-center justify-center shrink-0 self-center">
              {isEditing ? (
                /* EDIT MODE: Upload Dropzone with input & remove button */
                <>
                  <input
                    id="athlete_photo_input"
                    type="file"
                    onChange={handlePhotoChange}
                    accept=".png, .jpg, .jpeg"
                    className="hidden"
                  />
                  <div className="relative group">
                    <label
                      htmlFor="athlete_photo_input"
                      className={`relative w-28 h-28 sm:w-[120px] sm:h-[120px] lg:w-32 lg:h-32 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-none ${
                        athleteProfilePicDoc?.preview
                          ? "border-emerald-500 bg-emerald-500/5"
                          : photoError
                            ? "border-rose-500 bg-rose-500/5 text-rose-500"
                            : darkMode
                              ? "border-sky-500/30 bg-[#0f1d38] hover:border-sky-400"
                              : "border-sky-300 bg-sky-50/50 hover:border-sky-500"
                      }`}
                    >
                      {athleteProfilePicDoc?.preview ? (
                        <>
                          <img
                            src={athleteProfilePicDoc.preview}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                          {/* Hover Overlay to Re-upload */}
                          <div className="absolute inset-0 bg-black/45 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera className="w-5 h-5 text-white mb-0.5" />
                            <span className="text-[10px] font-bold text-white tracking-wide">
                              CHANGE
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <Camera
                            className={`w-7 h-7 mb-1 ${
                              photoError ? "text-rose-500" : "text-sky-500"
                            }`}
                          />
                          <span
                            className={`text-[11px] font-bold tracking-tight ${
                              photoError
                                ? "text-rose-500"
                                : "text-sky-600 dark:text-sky-400"
                            }`}
                          >
                            ADD PHOTO
                          </span>
                        </>
                      )}
                    </label>

                    {/* Remove / Cross Button when photo is set */}
                    {athleteProfilePicDoc?.preview && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        title="Remove Photo"
                        aria-label="Remove Photo"
                        className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-md shadow-rose-950/40 border-2 border-white dark:border-[#0b1528] cursor-pointer z-10 transition-transform active:scale-95"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Status Badge & Helper/Error Container - Fixed Height */}
                  <div className="flex flex-col items-center mt-2 min-h-11 justify-start">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-semibold border ${
                        athleteProfilePicDoc?.preview
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/25"
                          : photoError
                            ? "bg-rose-500/10 text-rose-500 border-rose-500/30"
                            : "bg-amber-500/10 text-amber-600 border-amber-500/25"
                      }`}
                    >
                      {athleteProfilePicDoc?.preview
                        ? "Photo Added"
                        : photoError
                          ? "Action Required"
                          : "Pending Photo"}
                    </span>

                    <p
                      role="alert"
                      className={`text-[10px] font-medium mt-0.5 text-center max-w-28 leading-tight transition-opacity ${
                        photoError
                          ? "text-rose-500 opacity-100"
                          : "opacity-0 pointer-events-none select-none"
                      }`}
                      aria-hidden={!photoError}
                    >
                      {photoError || "Placeholder"}
                    </p>
                  </div>
                </>
              ) : (
                /* VIEW MODE: Solid Clean Avatar Image with Trust Ring & Corner Badge */
                <>
                  <div className="relative w-28 h-28 sm:w-[120px] sm:h-[120px] lg:w-32 lg:h-32 shrink-0">
                    <div className="w-full h-full rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10 ring-2 ring-emerald-500/30 ring-offset-2 ring-offset-white dark:ring-offset-[#0b1528] shadow-sm flex items-center justify-center bg-slate-100 dark:bg-[#0f1d38]">
                      {athleteProfilePicDoc?.preview ? (
                        <img
                          src={athleteProfilePicDoc.preview}
                          alt="Athlete Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-slate-400">
                          <Camera className="w-8 h-8 opacity-40 mb-1" />
                          <span className="text-[10px] font-bold tracking-wider">
                            NO PHOTO
                          </span>
                        </div>
                      )}
                    </div>
                    {/* Bottom-right verified badge pinned over the corner */}
                    {athleteProfilePicDoc?.preview && (
                      <div
                        className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white dark:border-[#0b1528] flex items-center justify-center shadow-sm"
                        title="Verified Photo"
                      >
                        <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                      </div>
                    )}
                  </div>

                  {/* Reserved space equal to Edit Mode's status & error container */}
                  <div className="flex flex-col items-center mt-2 min-h-11 justify-start">
                    <span className="px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-semibold border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25">
                      Verified Photo
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Profile Header Text - Compact & Natural Flow */}
            <div className="flex flex-col justify-center gap-2 text-center sm:text-left flex-1 min-w-0 self-center">
              {/* Group A: Profile Status */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                {user?.is_athlete_profile_details_exists ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    Profile Active
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                    Profile Setup Required
                  </span>
                )}

                {isEditing && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30">
                    Editing Mode
                  </span>
                )}
              </div>

              {/* Group B: Identity Heading with Edit Profile button directly beside username (Tablet & Desktop only) */}
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2.5 flex-wrap">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-black font-['Outfit'] tracking-tight">
                    {user?.username.charAt(0).toUpperCase() +
                      user.username.slice(1)}
                  </h1>

                  {!isEditing && user?.is_athlete_profile_details_exists && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition-none cursor-pointer active:scale-95 ${
                        darkMode
                          ? "bg-sky-500/10 border-sky-500/20 text-sky-400 hover:bg-sky-500/20"
                          : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                      }`}
                      title="Edit Profile"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit Profile</span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  @{user?.username}
                </p>
              </div>

              {/* Group C: Contact info: Email on top, Phone on bottom with crisp icons */}
              <div className="flex flex-col items-center sm:items-start gap-1 text-xs">
                {/* Email row */}
                <div className="flex items-center gap-1.5 font-medium max-w-full">
                  <MailIcon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      user?.is_provisional
                        ? "text-rose-500"
                        : "text-emerald-500"
                    }`}
                  />
                  <span
                    className={`truncate ${
                      user?.is_provisional
                        ? "text-rose-600 dark:text-rose-400 font-semibold"
                        : "text-emerald-600 dark:text-emerald-400 font-semibold"
                    }`}
                  >
                    {user?.email}
                  </span>
                  {user?.is_provisional ? (
                    <div className="relative group inline-flex items-center">
                      <button
                        type="button"
                        aria-label="Provisional Email Info"
                        className="p-0.5 rounded-full hover:bg-rose-500/10 focus:outline-none cursor-help transition-none"
                      >
                        <Info className="w-3.5 h-3.5 text-rose-500 hover:text-rose-600" />
                      </button>
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:flex flex-col items-center z-50 pointer-events-none w-64">
                        <div className="bg-slate-900/95 dark:bg-slate-800 text-white text-[11px] leading-relaxed rounded-xl py-2 px-3 shadow-xl border border-white/10 text-center font-normal">
                          <p className="font-semibold text-rose-400 mb-0.5">
                            Temporary Assigned Email
                          </p>
                          This email is provisional. You must update it within 3
                          months when official college credentials are released.
                        </div>
                        <div className="w-2 h-2 -mt-1 rotate-45 bg-slate-900/95 dark:bg-slate-800 border-r border-b border-white/10"></div>
                      </div>
                    </div>
                  ) : (
                    <div className="relative group inline-flex items-center">
                      <button
                        type="button"
                        aria-label="Verified Institutional Email"
                        className="p-0.5 rounded-full hover:bg-emerald-500/10 focus:outline-none cursor-help transition-none"
                      >
                        <Info className="w-3.5 h-3.5 text-emerald-500 hover:text-emerald-600" />
                      </button>
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:flex flex-col items-center z-50 pointer-events-none w-60">
                        <div className="bg-slate-900/95 dark:bg-slate-800 text-white text-[11px] leading-relaxed rounded-xl py-2 px-3 shadow-xl border border-white/10 text-center font-normal">
                          <p className="font-semibold text-emerald-400 mb-0.5">
                            Verified Institutional Email
                          </p>
                          Authenticated directly via GNDEC institutional Google
                          Workspace.
                        </div>
                        <div className="w-2 h-2 -mt-1 rotate-45 bg-slate-900/95 dark:bg-slate-800 border-r border-b border-white/10"></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Phone row */}
                <div className="flex items-center gap-1.5 font-medium">
                  {phoneValue && phoneValue.trim().length === 10 ? (
                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                      <PhoneCallIcon className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>+91 {phoneValue}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-rose-500">
                      <PhoneCallIcon className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>Phone unlinked</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Group D: Academic Identifiers (URN / CRN Badges) */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                <span
                  className={`px-2.5 py-0.5 rounded text-[11px] font-semibold border tracking-tight ${
                    urnValue
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/5"
                  }`}
                >
                  URN: {urnValue ? urnValue : "Pending"}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded text-[11px] font-semibold border tracking-tight ${
                    crnValue
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/5"
                  }`}
                >
                  CRN: {crnValue ? crnValue : "Pending"}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Mandatory Details Dynamic Progress Card */}
          <div className="w-full lg:w-auto flex justify-center lg:justify-end shrink-0 self-center">
            <div
              className={`p-4 sm:p-5 rounded-2xl border transition-none w-full sm:w-88 flex flex-col gap-3 ${
                completionPercent === 100
                  ? darkMode
                    ? "bg-linear-to-br from-emerald-950/30 via-[#0f1d38] to-[#0b1528] border-emerald-500/30 shadow-lg shadow-emerald-950/20"
                    : "bg-linear-to-br from-emerald-50/60 via-white to-slate-50 border-emerald-200 shadow-sm shadow-emerald-500/5"
                  : darkMode
                    ? "bg-[#0f1d38]/90 border-white/10 shadow-lg shadow-black/20"
                    : "bg-white border-slate-200/90 shadow-sm shadow-slate-200/60"
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Dynamic Circular Progress Meter */}
                <div className="relative w-13 h-13 flex items-center justify-center shrink-0">
                  {/* Subtle pulse celebration ring when 100% complete */}
                  {completionPercent === 100 && (
                    <div
                      className="absolute inset-0 rounded-full bg-emerald-400/20 animate-ping pointer-events-none"
                      style={{ animationDuration: "2s" }}
                    />
                  )}
                  <svg
                    className="w-13 h-13 -rotate-90 relative z-10"
                    viewBox="0 0 36 36"
                  >
                    {/* Background Track */}
                    <path
                      className={
                        darkMode
                          ? "text-slate-800"
                          : completionPercent === 100
                            ? "text-emerald-100"
                            : "text-slate-100"
                      }
                      strokeWidth="3.2"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    {/* Animated Progress Stroke */}
                    <path
                      className={
                        completionPercent === 100
                          ? "text-emerald-500 drop-shadow-[0_0_6px_rgba(16,185,129,0.4)]"
                          : "text-sky-500 drop-shadow-[0_0_4px_rgba(14,165,233,0.3)]"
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
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {completionPercent}%
                  </span>
                </div>

                {/* Status & Copy */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1.5 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 truncate">
                      Mandatory Details
                    </span>
                    <span
                      className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap leading-none ${
                        completionPercent === 100
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {completionPercent === 100 ? "Complete" : "In Progress"}
                    </span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-extrabold tracking-tight truncate leading-snug">
                    {completionPercent === 100
                      ? "Ready for Submission"
                      : "Mandatory Setup Pending"}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium truncate mt-0.5">
                    {filledCount} of {totalRequiredFields} Required Fields
                    Filled
                  </p>
                </div>
              </div>

              {/* Segmented Micro-Track Progress Bar */}
              <div className="w-full bg-slate-100 dark:bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    completionPercent === 100
                      ? "bg-linear-to-r from-emerald-500 to-teal-400"
                      : "bg-linear-to-r from-sky-500 to-blue-600"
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
          className={`rounded-2xl p-5 sm:p-6 transition-none ${
            isEditing
              ? darkMode
                ? "bg-[#0b1528] border border-white/10 text-white"
                : "bg-white border border-slate-200 text-slate-900"
              : darkMode
                ? "bg-[#0b1528]/60 text-white"
                : "bg-slate-50/60 text-slate-900"
          }`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/5 mb-5">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl ${
                  darkMode
                    ? "bg-sky-500/10 text-sky-400"
                    : "bg-slate-900 text-white shadow-xs"
                }`}
              >
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">1. Personal Information</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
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
                watch={watch}
                rules={{
                  required: {
                    type: true,
                    message: "Date of birth is required",
                  },
                }}
                minAge={16}
                maxAge={25}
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
                    user?.is_provisional ? (
                      isProvisionalExpired ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-rose-500">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Update Required
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-500">
                          <Info className="w-3.5 h-3.5" />
                          Temporary Active
                        </span>
                      )
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                        <CheckCircle2 className="w-3.5 h-3.5" />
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
                          ? "bg-sky-500/15 border border-sky-500/30 text-sky-400 hover:bg-sky-500/25"
                          : "bg-sky-50 border border-sky-200 text-sky-700 hover:bg-sky-100"
                      }`}
                    >
                      {isSendingOtp ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                          <span>Dispatching Verification OTP...</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4 shrink-0" />
                          <span>Send Verification OTP</span>
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                      Your temporary college email has expired. Enter your official @gndec.ac.in email and verify via OTP.
                    </p>
                  </div>
                )}

                {/* Success feedback toast when email is updated */}
                {emailSuccessToast && (
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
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
          className={`rounded-2xl p-5 sm:p-6 transition-none ${
            isEditing
              ? darkMode
                ? "bg-[#0b1528] border border-white/10 text-white"
                : "bg-white border border-slate-200 text-slate-900"
              : darkMode
                ? "bg-[#0b1528]/60 text-white"
                : "bg-slate-50/60 text-slate-900"
          }`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/5 mb-5">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl ${
                  darkMode
                    ? "bg-sky-500/10 text-sky-400"
                    : "bg-slate-900 text-white shadow-xs"
                }`}
              >
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold">2. Academic Information</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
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
                  <span className="text-[10px] text-slate-400 font-medium">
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
                  <span className="text-[10px] text-slate-400 font-medium">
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
            className={`sticky bottom-0 z-20 sm:static rounded-t-2xl sm:rounded-2xl p-4 sm:p-5 border-t sm:border flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5 shadow-lg sm:shadow-none ${
              darkMode
                ? "bg-[#0b1528]/95 sm:bg-[#0b1528] backdrop-blur-md border-white/10 text-white"
                : "bg-white/95 sm:bg-white backdrop-blur-md border-slate-200 text-slate-900"
            }`}
          >
            {/* AIU Clearance Notice */}
            <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 w-full sm:w-auto text-center sm:text-left justify-center sm:justify-start">
              <AlertCircle className="w-4 h-4 text-sky-500 shrink-0 hidden sm:inline" />
              <span className="leading-relaxed">
                All fields are required for collegiate tournament clearance and
                AIU athlete roster stamping.
              </span>
            </div>

            {/* Action Buttons: Stacked on Mobile (Primary on top), Inline on Desktop */}
            <div className="flex flex-col-reverse sm:flex-row items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
              {user?.is_athlete_profile_details_exists ? (
                <button
                  type="button"
                  onClick={handleCancel}
                  className={`w-full sm:w-auto h-11 px-5 rounded-xl text-xs font-bold border transition-none cursor-pointer flex items-center justify-center ${
                    darkMode
                      ? "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700/80 active:scale-98"
                      : "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200 active:scale-98"
                  }`}
                >
                  Cancel
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className={`w-full sm:w-auto h-11 px-5 rounded-xl text-xs font-bold border transition-none cursor-pointer flex items-center justify-center ${
                    darkMode
                      ? "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20 active:scale-98"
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
                className={`w-full sm:w-auto sm:min-w-52.5 h-11 px-6 rounded-xl text-xs font-bold whitespace-nowrap flex items-center justify-center gap-2 shadow-sm transition-none cursor-pointer select-none active:scale-98 ${
                  isSubmitting ? "opacity-70 cursor-not-allowed" : ""
                } ${
                  darkMode
                    ? "bg-linear-to-r from-sky-500 to-blue-600 text-white hover:from-sky-400 hover:to-blue-500 shadow-sky-500/20"
                    : "bg-linear-to-b from-slate-900 via-slate-800 to-slate-900 text-white hover:from-slate-800 hover:to-black shadow-slate-900/20"
                }`}
              >
                <div className="w-4 h-4 shrink-0 flex items-center justify-center">
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                </div>
                <span className="truncate">
                  {isSubmitting
                    ? "Saving..."
                    : user?.is_athlete_profile_details_exists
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
        onClose={() => setIsOtpModalOpen(false)}
        newEmail={pendingOtpEmail}
        onOtpVerified={(verifiedEmail, updatedUser) => {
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
            });
          }

          // 4. Trigger visual success feedback in parent component
          setEmailSuccessToast(`Official email ${verifiedEmail} verified and saved!`);
        }}
      />
    </div>
  );
}
