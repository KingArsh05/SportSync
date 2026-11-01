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
  XCircle,
} from "lucide-react";
import FormControl from "../../../../common/FormControl";
import {
  MailIcon,
  PhoneCallIcon,
} from "../../../../icons/common/FormControlIcons";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export default function AthleteProfile() {
  const { user } = useAuth();
  const { darkMode } = useTheme();

  // Photo document state (holds raw File + preview URL)
  const [athleteProfilePicDoc, setAthleteProfilePicDoc] = useState(null);
  const [photoError, setPhotoError] = useState(false);
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [pendingOtpEmail, setPendingOtpEmail] = useState("");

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
      reset({
        full_name: data?.full_name,
        father_name: data?.father_name,
        date_of_birth: data?.date_of_birth
          ? data.date_of_birth.split("T")[0]
          : "",
        gender: data?.gender,
        phone: data?.phone,
        email: user?.email,
        course: data?.course,
        branch: data?.branch,
        year: data?.year,
        urn: data?.urn,
        crn: data?.crn,
      });
      if (data?.athlete_photo_url) {
        setAthleteProfilePicDoc({
          file: null,
          preview: data.athlete_photo_url,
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

    if (user?.is_athlete_profile_completed) {
      getAthleteProfileDetails();
    }
  }, [user?.is_athlete_profile_completed, user?.email, reset]);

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

  // Quick photo preview selector
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (
        typeof athleteProfilePicDoc?.preview === "string" &&
        athleteProfilePicDoc.preview.startsWith("blob:")
      ) {
        URL.revokeObjectURL(athleteProfilePicDoc.preview);
      }
      setPhotoError(false);
      setAthleteProfilePicDoc({
        file,
        preview: URL.createObjectURL(file),
      });
    }
  };

  const handleRemovePhoto = (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (
      typeof athleteProfilePicDoc?.preview === "string" &&
      athleteProfilePicDoc.preview.startsWith("blob:")
    ) {
      URL.revokeObjectURL(athleteProfilePicDoc.preview);
    }
    setAthleteProfilePicDoc(null);
    const input = document.getElementById("athlete_photo_input");
    if (input) input.value = "";
  };

  const onSubmit = async (data) => {
    if (!athleteProfilePicDoc?.preview) {
      setPhotoError(true);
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
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        },
      );
      console.log({ response });
    } catch (error) {
      console.error(error);
    }
  };

  const handleEmailUpdate = () => {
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
        message: "Enter a new updated email. Current email is expired.",
      });
      return;
    }

    if (!/^[a-zA-Z0-9._%+-]+@gndec\.ac\.in$/.test(enteredEmail)) {
      setError("email", {
        type: "manual",
        message: "Valid College Mail must end with @gndec.ac.in",
      });
      return;
    }

    clearErrors("email");
    setPendingOtpEmail(enteredEmail);
    setIsOtpModalOpen(true);

  };

  return (
    <div className="w-full pb-16 space-y-6">
      {/* ================= 1. TOP ATHLETE SUMMARY CARD ================= */}
      <div
        className={`rounded-2xl p-5 sm:p-6 border ${
          darkMode
            ? "bg-[#0b1528] border-white/10 text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div className="flex flex-col lg:flex-row items-center lg:items-stretch justify-between gap-6">
          {/* Left: Avatar Upload + Identity Details */}
          <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-5 sm:gap-6 flex-1 min-w-0 w-full sm:w-auto">
            {/* Photo Uploader with preview - precisely aligned to bottom pill baseline */}
            <div className="flex flex-col items-center justify-between shrink-0 sm:pt-6">
              <input
                id="athlete_photo_input"
                type="file"
                onChange={handlePhotoChange}
                accept="image/*"
                className="hidden"
              />
              <div className="relative group">
                <label
                  htmlFor="athlete_photo_input"
                  className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-none ${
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

              {/* Status Badge - Aligned on exact baseline with URN / CRN */}
              <div className="flex flex-col items-center mt-2.5">
                <span
                  className={`px-2.5 py-0.5 rounded text-[11px] font-semibold border tracking-tight ${
                    athleteProfilePicDoc?.preview
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                      : photoError
                        ? "bg-rose-500/10 text-rose-500 border-rose-500/30"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
                  }`}
                >
                  {athleteProfilePicDoc?.preview
                    ? "Photo Added"
                    : photoError
                      ? "Photo Required"
                      : "Pending Photo"}
                </span>

                {photoError && (
                  <span className="text-[10px] text-rose-500 font-medium mt-1 leading-none text-center">
                    Photo is required
                  </span>
                )}
              </div>
            </div>

            {/* Profile Header Text */}
            <div className="space-y-2 text-center sm:text-left flex-1 min-w-0 flex flex-col justify-between">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                {user?.is_athlete_profile_completed ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    Profile Active
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                    Profile Setup Required
                  </span>
                )}
              </div>

              <div className="py-1">
                <h1 className="text-2xl sm:text-3xl font-black font-['Outfit'] tracking-tight">
                  {user?.username.charAt(0).toUpperCase() +
                    user.username.slice(1)}
                </h1>
                <p className="text-xs text-slate-400 font-medium">
                  @{user?.username}
                </p>
              </div>

              {/* Contact info: Email on top, Phone on bottom with crisp icons */}
              <div className="flex flex-col items-center sm:items-start gap-1.5 text-xs">
                {/* Email row */}
                <div className="flex items-center gap-1.5 font-medium">
                  <MailIcon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      user?.is_provisional
                        ? "text-rose-500"
                        : "text-emerald-500"
                    }`}
                  />
                  <span
                    className={
                      user?.is_provisional
                        ? "text-rose-600 dark:text-rose-400 font-semibold"
                        : "text-emerald-600 dark:text-emerald-400 font-semibold"
                    }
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

                {/* Phone row (on its own line below email) */}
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

              {/* URN / CRN Badges */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2">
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
                  <svg className="w-13 h-13 -rotate-90" viewBox="0 0 36 36">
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
                    className={`absolute font-black text-xs tracking-tight ${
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
                    {filledCount} of {totalRequiredFields} Required Fields Filled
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
          className={`rounded-2xl p-5 sm:p-6 border ${
            darkMode
              ? "bg-[#0b1528] border-white/10 text-white"
              : "bg-white border-slate-200 text-slate-900"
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

            {/* Father's Name */}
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

            {/* Date of Birth Custom Picker */}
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

            {/* Gender */}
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

            {/* Phone Number */}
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

            {/* Official Email */}
            <FormControl
              label="Email"
              id="email"
              autoComplete="email"
              type="email"
              disabled={
                !(
                  user?.is_provisional &&
                  new Date().getTime() >
                    new Date(user?.provisional_expires_at).getTime()
                )
              }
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
                  user?.provisional_expires_at &&
                  new Date().getTime() >=
                    new Date(user.provisional_expires_at).getTime() ? (
                    <button
                      type="button"
                      onClick={handleEmailUpdate}
                      className="text-[11px] font-bold text-sky-500 hover:text-sky-400 cursor-pointer transition-none select-none"
                    >
                      Send OTP / Verify
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-rose-500">
                      <XCircle className="w-3.5 h-3.5" />
                      Temporary Assigned
                    </span>
                  )
                ) : (
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified via College Auth
                  </span>
                )
              }
              errors={errors}
            />
          </div>
        </div>

        {/* ================= SECTION 2: ACADEMIC INFORMATION ================= */}
        <div
          className={`rounded-2xl p-5 sm:p-6 border ${
            darkMode
              ? "bg-[#0b1528] border-white/10 text-white"
              : "bg-white border-slate-200 text-slate-900"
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

            {/* Department / Branch */}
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

            {/* Academic Year */}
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

            {/* University Roll No (URN) */}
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

            {/* College Roll No (CRN) */}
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
          </div>
        </div>

        {/* ================= SUBMIT / ACTION FOOTER ================= */}
        <div
          className={`rounded-2xl p-4 sm:p-5 border flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5 ${
            darkMode
              ? "bg-[#0b1528] border-white/10 text-white"
              : "bg-white border-slate-200 text-slate-900"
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
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full sm:w-auto h-11 px-6 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-none cursor-pointer select-none active:scale-98 ${
                isSubmitting ? "opacity-70 cursor-not-allowed" : ""
              } ${
                darkMode
                  ? "bg-linear-to-r from-sky-500 to-blue-600 text-white hover:from-sky-400 hover:to-blue-500 shadow-sky-500/20"
                  : "bg-linear-to-b from-slate-900 via-slate-800 to-slate-900 text-white hover:from-slate-800 hover:to-black shadow-slate-900/20"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {user?.is_athlete_profile_completed
                      ? "Update Profile"
                      : "Save & Complete Profile"}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* OTP Verification Modal for Expired Provisional Email Update */}
      <EmailUpdateOtpModal
        isOpen={isOtpModalOpen}
        onClose={() => setIsOtpModalOpen(false)}
        newEmail={pendingOtpEmail}
        onOtpVerified={(verifiedEmail) => {
          setValue("email", verifiedEmail);
          clearErrors("email");
        }}
      />
    </div>
  );
}
