import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { useTheme } from "../../../../../context/ThemeContext";
import FormControl from "../../../../../common/FormControl";
import SuccessfulPopup from "./SuccessfulPopup";

import {
  UsersRound,
  Search,
  UserRound,
  Mail,
  CalendarDays,
  Clock3,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  GraduationCap,
  ShieldCheck,
  Plus,
  LoaderCircle,
  X,
  Copy,
  Check,
  RotateCw,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;
const ITEMS_PER_PAGE = 10;

function formatDisplayDate(dateValue) {
  if (!dateValue) return "Not available";
  const date = new Date(dateValue);
  if (isNaN(date.getTime())) {
    return String(dateValue);
  }
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export default function CreateNewStudent() {
  const { darkMode } = useTheme();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      studentName: "",
    },
  });

  const [allProvisionalStudents, setAllProvisionalStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [copiedFieldId, setCopiedFieldId] = useState(null);
  const [referenceTimestamp, setReferenceTimestamp] = useState(() =>
    new Date("2026-10-29T12:00:00Z").getTime(),
  );

  // Credentials popup state
  const [showCredentialsPopup, setShowCredentialsPopup] = useState(false);
  const [newStudentCredentials, setNewStudentCredentials] = useState({});

  // Initial load
  useEffect(() => {
    let ignore = false;
    async function fetchStudents() {
      try {
        const { data: response } = await axios.get(
          `${API_URL}/teacher/all-provisional-students`,
        );
        if (!ignore) {
          const list = Array.isArray(response?.data) ? response.data : [];
          setAllProvisionalStudents(list);
          setReferenceTimestamp(new Date().getTime());
        }
      } catch (error) {
        if (!ignore) {
          console.error("Failed to fetch provisional students:", error);
          setFetchError(
            "Unable to retrieve provisional student records. Please check your network and try again.",
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    fetchStudents();
    return () => {
      ignore = true;
    };
  }, []);

  // Manual refresh handler
  const handleRefresh = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const { data: response } = await axios.get(
        `${API_URL}/teacher/all-provisional-students`,
      );
      const list = Array.isArray(response?.data) ? response.data : [];
      setAllProvisionalStudents(list);
      setReferenceTimestamp(new Date().getTime());
    } catch (error) {
      console.error("Failed to refresh provisional students:", error);
      setFetchError(
        "Unable to retrieve provisional student records. Please check your network and try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Normalize and process records with status
  const processedStudents = useMemo(() => {
    return allProvisionalStudents.map((student) => {
      const rawExpiry = student?.provisional_expires_at;
      const expiryTime = rawExpiry ? new Date(rawExpiry).getTime() : NaN;
      const hasValidExpiry = Number.isFinite(expiryTime);
      const isExpired = hasValidExpiry && expiryTime <= referenceTimestamp;
      const status = !hasValidExpiry
        ? "Unknown"
        : isExpired
          ? "Expired"
          : "Active";

      return {
        ...student,
        hasValidExpiry,
        isExpired,
        status,
      };
    });
  }, [allProvisionalStudents, referenceTimestamp]);

  // Real-time calculated summary derived purely from active student records
  const summary = useMemo(() => {
    let active = 0;
    let expired = 0;
    let unknown = 0;

    for (const student of processedStudents) {
      if (student.status === "Active") active++;
      else if (student.status === "Expired") expired++;
      else unknown++;
    }

    return {
      total: processedStudents.length,
      active,
      expired,
      unknown,
    };
  }, [processedStudents]);

  // Filtered records by search query
  const filteredStudents = useMemo(() => {
    const query = studentSearch.trim().toLowerCase();
    if (!query) return processedStudents;

    return processedStudents.filter(
      (student) =>
        student.username?.toLowerCase().includes(query) ||
        student.email?.toLowerCase().includes(query),
    );
  }, [processedStudents, studentSearch]);

  // Pagination slicing
  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / ITEMS_PER_PAGE),
  );

  const paginatedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredStudents.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredStudents, currentPage]);

  // Copy email to clipboard helper
  const handleCopyEmail = async (studentId, email) => {
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
      setCopiedFieldId(studentId);
      setTimeout(() => setCopiedFieldId(null), 1800);
    } catch (err) {
      console.error("Failed to copy email:", err);
    }
  };

  // Form submission to create new provisional student
  const onSubmit = async (formData) => {
    try {
      const { data: response } = await axios.post(
        `${API_URL}/teacher/create-new-provisional-student`,
        { studentName: formData.studentName },
        { withCredentials: true },
      );

      const generatedData = response?.data;

      // Extract credentials for popup (includes password)
      const credentialDetails = {
        _id:
          generatedData?._id ||
          generatedData?.username ||
          `student-${allProvisionalStudents.length + 1}`,
        username: generatedData?.username,
        email: generatedData?.email,
        password: generatedData?.password,
        created_at: generatedData?.created_at || generatedData?.createdAt,
        provisional_expires_at: generatedData?.provisional_expires_at,
      };

      setNewStudentCredentials(credentialDetails);
      setShowCredentialsPopup(true);

      // Add to directory list without password to protect security
      const studentForList = {
        _id: credentialDetails._id,
        username: credentialDetails.username,
        email: credentialDetails.email,
        created_at: credentialDetails.created_at,
        provisional_expires_at: credentialDetails.provisional_expires_at,
      };

      setAllProvisionalStudents((prev) => [studentForList, ...prev]);
      reset({ studentName: "" });
    } catch (error) {
      console.error("Error creating provisional student:", error);
    }
  };

  return (
    <div className="w-full space-y-5">
      {/* ================= A. PAGE INTRODUCTION ================= */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                darkMode
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              Sports In-Charge
            </span>
            <span
              className={`text-xs ${
                darkMode ? "text-slate-500" : "text-slate-400"
              }`}
            >
              •
            </span>
            <span
              className={`text-xs font-medium ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Provisional Accounts
            </span>
          </div>

          <h1
            className={`text-2xl sm:text-3xl font-black tracking-tight font-['Outfit'] ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            Student Management
          </h1>

          <p
            className={`text-xs sm:text-sm mt-0.5 max-w-3xl leading-relaxed ${
              darkMode ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Provision temporary institutional sports accounts for first-year
            athletes prior to permanent university roll number allotment.
          </p>
        </div>
      </div>

      {/* ================= B. ACCOUNT SUMMARY ================= */}
      <div
        className={`grid gap-3 ${
          summary.unknown > 0
            ? "grid-cols-2 lg:grid-cols-4"
            : "grid-cols-1 sm:grid-cols-3"
        }`}
      >
        {/* Total Accounts */}
        <div
          className={`rounded-xl border p-4 shadow-xs ${
            darkMode
              ? "border-slate-800 bg-[#0b1224]"
              : "border-slate-200/80 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Total Provisional
            </span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                darkMode
                  ? "bg-blue-500/10 text-cyan-400"
                  : "bg-blue-50 text-blue-600"
              }`}
            >
              <UsersRound size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-2xl font-black font-['Outfit'] ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              {summary.total}
            </span>
            <span
              className={`text-xs ${
                darkMode ? "text-slate-500" : "text-slate-400"
              }`}
            >
              registered
            </span>
          </div>
        </div>

        {/* Active Accounts */}
        <div
          className={`rounded-xl border p-4 shadow-xs ${
            darkMode
              ? "border-slate-800 bg-[#0b1224]"
              : "border-slate-200/80 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Active Accounts
            </span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                darkMode
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "bg-emerald-50 text-emerald-600"
              }`}
            >
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-2xl font-black font-['Outfit'] ${
                darkMode ? "text-emerald-400" : "text-emerald-600"
              }`}
            >
              {summary.active}
            </span>
            <span
              className={`text-xs ${
                darkMode ? "text-slate-500" : "text-slate-400"
              }`}
            >
              valid trials
            </span>
          </div>
        </div>

        {/* Expired Accounts */}
        <div
          className={`rounded-xl border p-4 shadow-xs ${
            darkMode
              ? "border-slate-800 bg-[#0b1224]"
              : "border-slate-200/80 bg-white"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wider ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Expired Accounts
            </span>
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                darkMode
                  ? "bg-rose-500/10 text-rose-400"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              <Clock3 size={16} />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-2xl font-black font-['Outfit'] ${
                darkMode ? "text-rose-400" : "text-rose-600"
              }`}
            >
              {summary.expired}
            </span>
            <span
              className={`text-xs ${
                darkMode ? "text-slate-500" : "text-slate-400"
              }`}
            >
              need permanent IDs
            </span>
          </div>
        </div>

        {/* Unknown Expiry (Rendered only if unparseable/missing dates exist) */}
        {summary.unknown > 0 && (
          <div
            className={`rounded-xl border p-4 shadow-xs ${
              darkMode
                ? "border-slate-800 bg-[#0b1224]"
                : "border-slate-200/80 bg-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-semibold uppercase tracking-wider ${
                  darkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Unknown Status
              </span>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  darkMode
                    ? "bg-slate-700 text-slate-300"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <HelpCircle size={16} />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span
                className={`text-2xl font-black font-['Outfit'] ${
                  darkMode ? "text-slate-300" : "text-slate-700"
                }`}
              >
                {summary.unknown}
              </span>
              <span
                className={`text-xs ${
                  darkMode ? "text-slate-500" : "text-slate-400"
                }`}
              >
                unspecified expiry
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ================= C. STUDENT CREATION FORM ================= */}
      <section
        className={`rounded-xl border p-4 sm:p-5 shadow-xs ${
          darkMode
            ? "border-slate-800 bg-[#0b1224]"
            : "border-slate-200/80 bg-white"
        }`}
      >
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                darkMode
                  ? "bg-cyan-500/10 text-cyan-400"
                  : "bg-blue-50 text-blue-600"
              }`}
            >
              <Plus size={16} strokeWidth={2.5} />
            </span>
            <h2
              className={`text-sm sm:text-base font-bold font-['Outfit'] tracking-tight ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              Generate New Provisional Account
            </h2>
          </div>
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 text-xs ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            <ShieldCheck size={14} className="text-cyan-500" />
            Temporary 3-month trial credentials
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-start sm:gap-3">
            <div className="flex-1">
              <FormControl
                label="Student Name"
                id="studentName"
                type="text"
                placeholder="e.g. Arjun Sharma"
                rules={{
                  required: {
                    value: true,
                    message: "Student name is required",
                  },
                  minLength: {
                    value: 3,
                    message: "Student name must be at least 3 characters long",
                  },
                  maxLength: {
                    value: 50,
                    message: "Student name must be at most 50 characters long",
                  },
                  pattern: {
                    value: /^[a-zA-Z ]+$/,
                    message: "Student name can only contain letters and spaces",
                  },
                }}
                register={register}
                errors={errors}
                className="mb-0"
              />
            </div>

            <div className="mt-1 sm:mt-7">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto h-11 px-5 rounded-xl bg-linear-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Plus size={16} strokeWidth={2.5} />
                    <span>Create Student</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p
            className={`mt-1 text-[11px] sm:text-xs leading-4 flex items-center gap-1.5 ${
              darkMode ? "text-slate-400" : "text-slate-500"
            }`}
          >
            <ShieldCheck size={13} className="shrink-0 text-cyan-500" />
            Credentials will be generated securely. Temporary passwords are
            displayed once.
          </p>
        </form>
      </section>

      {/* ================= D. PROVISIONAL STUDENT RECORDS ================= */}
      <section
        className={`rounded-xl border shadow-xs overflow-hidden ${
          darkMode
            ? "border-slate-800 bg-[#0b1224]"
            : "border-slate-200/80 bg-white"
        }`}
      >
        {/* Records Header & Search Toolbar */}
        <div
          className={`p-4 border-b flex flex-col md:flex-row md:items-center md:justify-between gap-3 ${
            darkMode
              ? "border-slate-800 bg-slate-900/30"
              : "border-slate-100 bg-slate-50/50"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <h2
              className={`text-sm sm:text-base font-bold font-['Outfit'] tracking-tight ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              Provisional Accounts Directory
            </h2>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                darkMode
                  ? "bg-slate-800 text-slate-300 border border-slate-700"
                  : "bg-slate-100 text-slate-700 border border-slate-200"
              }`}
            >
              {filteredStudents.length}{" "}
              {filteredStudents.length === 1 ? "account" : "accounts"}
            </span>
          </div>

          {/* Search Box */}
          <div className="flex items-center gap-2">
            <div className="relative w-full md:w-80">
              <Search
                size={16}
                className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${
                  darkMode ? "text-slate-500" : "text-slate-400"
                }`}
              />
              <input
                id="student-search"
                type="search"
                value={studentSearch}
                onChange={(e) => {
                  setStudentSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search username or email..."
                className={`h-9 w-full rounded-lg border pl-9 pr-8 text-xs outline-none focus:ring-2 ${
                  darkMode
                    ? "border-slate-700/80 bg-[#080f20] text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:ring-cyan-500/20"
                    : "border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500/15"
                }`}
              />
              {studentSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setStudentSearch("");
                    setCurrentPage(1);
                  }}
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer p-0.5 rounded ${
                    darkMode
                      ? "text-slate-400 hover:text-white"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh student list"
              className={`h-9 w-9 shrink-0 rounded-lg border flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 ${
                darkMode
                  ? "border-slate-700/80 bg-[#080f20] text-slate-300 hover:bg-slate-800 focus:ring-slate-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 focus:ring-slate-200"
              }`}
            >
              <RotateCw size={14} className={isLoading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* ================= E. STATES & DATA RENDERING ================= */}

        {/* 1. Loading State */}
        {isLoading && (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <LoaderCircle
              size={28}
              className={`animate-spin mb-3 ${
                darkMode ? "text-cyan-400" : "text-blue-600"
              }`}
            />
            <p
              className={`text-xs font-medium ${
                darkMode ? "text-slate-300" : "text-slate-700"
              }`}
            >
              Loading provisional records...
            </p>
          </div>
        )}

        {/* 2. Error State */}
        {!isLoading && fetchError && (
          <div className="p-6">
            <div
              className={`rounded-xl border p-4 flex flex-col sm:flex-row items-center sm:items-start gap-3.5 text-center sm:text-left ${
                darkMode
                  ? "border-rose-500/20 bg-rose-500/5 text-rose-200"
                  : "border-rose-200 bg-rose-50 text-rose-900"
              }`}
            >
              <AlertTriangle
                size={22}
                className={`shrink-0 ${
                  darkMode ? "text-rose-400" : "text-rose-600"
                }`}
              />
              <div className="flex-1">
                <p className="text-sm font-bold">Failed to load directory</p>
                <p
                  className={`text-xs mt-1 ${
                    darkMode ? "text-rose-300/80" : "text-rose-700"
                  }`}
                >
                  {fetchError}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRefresh}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                  darkMode
                    ? "border-rose-400/40 bg-rose-400/10 text-rose-200 hover:bg-rose-400/20"
                    : "border-rose-300 bg-white text-rose-700 hover:bg-rose-50"
                }`}
              >
                Retry Request
              </button>
            </div>
          </div>
        )}

        {/* 3. Empty Directory State (No students exist at all) */}
        {!isLoading && !fetchError && allProvisionalStudents.length === 0 && (
          <div className="py-12 px-4 flex flex-col items-center justify-center text-center">
            <div
              className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${
                darkMode
                  ? "bg-slate-800 text-slate-400"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              <GraduationCap size={24} />
            </div>
            <h3
              className={`text-sm font-bold font-['Outfit'] ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              No Provisional Accounts Registered
            </h3>
            <p
              className={`mt-1 max-w-sm text-xs leading-relaxed ${
                darkMode ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Enter a student&apos;s full name in the form above to generate
              their initial provisional sports access credentials.
            </p>
          </div>
        )}

        {/* 4. No Search Results State */}
        {!isLoading &&
          !fetchError &&
          allProvisionalStudents.length > 0 &&
          filteredStudents.length === 0 && (
            <div className="py-12 px-4 flex flex-col items-center justify-center text-center">
              <div
                className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl ${
                  darkMode
                    ? "bg-slate-800 text-slate-400"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                <Search size={22} />
              </div>
              <h3
                className={`text-sm font-bold font-['Outfit'] ${
                  darkMode ? "text-white" : "text-slate-900"
                }`}
              >
                No Matching Records
              </h3>
              <p
                className={`mt-1 max-w-sm text-xs ${
                  darkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                No students match query &ldquo;{studentSearch}&rdquo;. Try
                another username or email handle.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStudentSearch("");
                  setCurrentPage(1);
                }}
                className={`mt-3.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  darkMode
                    ? "bg-slate-800 text-cyan-400 hover:bg-slate-700"
                    : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                }`}
              >
                Clear Search Filter
              </button>
            </div>
          )}

        {/* 5. Desktop Table Presentation */}
        {!isLoading && !fetchError && filteredStudents.length > 0 && (
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr
                  className={`border-b text-[11px] font-semibold uppercase tracking-wider ${
                    darkMode
                      ? "border-slate-800 bg-slate-900/40 text-slate-400"
                      : "border-slate-200/80 bg-slate-50/80 text-slate-500"
                  }`}
                >
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Student / Username
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Temporary Email
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Created At
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Expires At
                  </th>
                  <th
                    scope="col"
                    className="py-3 px-4 font-semibold text-right"
                  >
                    Account Status
                  </th>
                </tr>
              </thead>
              <tbody
                className={`divide-y text-xs ${
                  darkMode ? "divide-slate-800/80" : "divide-slate-100"
                }`}
              >
                {paginatedStudents.map((student) => {
                  const studentId =
                    student._id || student.username || student.email;
                  const isCopied = copiedFieldId === studentId;

                  return (
                    <tr
                      key={studentId}
                      className={`${
                        darkMode
                          ? "hover:bg-slate-800/40"
                          : "hover:bg-slate-50/70"
                      }`}
                    >
                      {/* Username */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              darkMode
                                ? "bg-cyan-500/10 text-cyan-400"
                                : "bg-blue-50 text-blue-600"
                            }`}
                          >
                            <UserRound size={15} />
                          </div>
                          <span
                            className={`font-semibold truncate max-w-45 lg:max-w-xs ${
                              darkMode ? "text-slate-100" : "text-slate-900"
                            }`}
                          >
                            {student.username || "Unavailable"}
                          </span>
                        </div>
                      </td>

                      {/* Temporary Email */}
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyEmail(studentId, student.email)
                          }
                          title="Click to copy email"
                          className={`group inline-flex items-center gap-1.5 font-mono text-[11px] truncate max-w-60 cursor-pointer rounded px-1.5 py-0.5 ${
                            darkMode
                              ? "text-slate-300 hover:bg-slate-800 hover:text-cyan-300"
                              : "text-slate-700 hover:bg-slate-100 hover:text-blue-600"
                          }`}
                        >
                          <Mail size={13} className="shrink-0 text-slate-400" />
                          <span className="truncate">
                            {student.email || "No email"}
                          </span>
                          {isCopied ? (
                            <Check
                              size={12}
                              className="shrink-0 text-emerald-500"
                            />
                          ) : (
                            <Copy
                              size={12}
                              className="shrink-0 opacity-0 group-hover:opacity-100 text-slate-400"
                            />
                          )}
                        </button>
                      </td>

                      {/* Created At */}
                      <td
                        className={`py-3 px-4 whitespace-nowrap ${
                          darkMode ? "text-slate-400" : "text-slate-500"
                        }`}
                      >
                        {formatDisplayDate(
                          student.created_at || student.createdAt,
                        )}
                      </td>

                      {/* Expires At */}
                      <td
                        className={`py-3 px-4 whitespace-nowrap ${
                          student.isExpired
                            ? "text-rose-500 font-medium"
                            : darkMode
                              ? "text-slate-300"
                              : "text-slate-700"
                        }`}
                      >
                        {formatDisplayDate(student.provisional_expires_at)}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            student.status === "Active"
                              ? darkMode
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : student.status === "Expired"
                                ? darkMode
                                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                  : "bg-rose-50 text-rose-700 border border-rose-200"
                                : darkMode
                                  ? "bg-slate-700/50 text-slate-400 border border-slate-700"
                                  : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          {student.status === "Active" ? (
                            <CheckCircle2 size={12} />
                          ) : student.status === "Expired" ? (
                            <AlertCircle size={12} />
                          ) : (
                            <HelpCircle size={12} />
                          )}
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 6. Mobile Cards Presentation */}
        {!isLoading && !fetchError && filteredStudents.length > 0 && (
          <div
            className={`md:hidden divide-y ${
              darkMode ? "divide-slate-800" : "divide-slate-100"
            }`}
          >
            {paginatedStudents.map((student) => {
              const studentId =
                student._id || student.username || student.email;
              const isCopied = copiedFieldId === studentId;

              return (
                <article key={studentId} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          darkMode
                            ? "bg-cyan-500/10 text-cyan-400"
                            : "bg-blue-50 text-blue-600"
                        }`}
                      >
                        <UserRound size={14} />
                      </div>
                      <span
                        className={`font-semibold text-xs truncate ${
                          darkMode ? "text-slate-100" : "text-slate-900"
                        }`}
                      >
                        {student.username || "Unavailable"}
                      </span>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        student.status === "Active"
                          ? darkMode
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : student.status === "Expired"
                            ? darkMode
                              ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                            : darkMode
                              ? "bg-slate-700/50 text-slate-400 border border-slate-700"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {student.status === "Active" ? (
                        <CheckCircle2 size={11} />
                      ) : student.status === "Expired" ? (
                        <AlertCircle size={11} />
                      ) : (
                        <HelpCircle size={11} />
                      )}
                      {student.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyEmail(studentId, student.email)}
                    className={`flex items-center gap-1.5 font-mono text-[11px] truncate w-full text-left py-1 cursor-pointer ${
                      darkMode ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    <Mail size={12} className="shrink-0 text-slate-400" />
                    <span className="truncate flex-1">
                      {student.email || "No email"}
                    </span>
                    {isCopied ? (
                      <span className="text-[10px] text-emerald-500 flex items-center gap-0.5">
                        <Check size={11} /> Copied
                      </span>
                    ) : (
                      <Copy size={11} className="text-slate-400" />
                    )}
                  </button>

                  <div
                    className={`grid grid-cols-2 gap-2 pt-2 border-t text-[11px] ${
                      darkMode ? "border-slate-800/80" : "border-slate-100"
                    }`}
                  >
                    <div>
                      <span
                        className={`flex items-center gap-1 text-[10px] uppercase tracking-wider ${
                          darkMode ? "text-slate-500" : "text-slate-400"
                        }`}
                      >
                        <CalendarDays size={11} /> Created
                      </span>
                      <p
                        className={`mt-0.5 truncate font-medium ${
                          darkMode ? "text-slate-300" : "text-slate-700"
                        }`}
                      >
                        {formatDisplayDate(
                          student.created_at || student.createdAt,
                        )}
                      </p>
                    </div>

                    <div>
                      <span
                        className={`flex items-center gap-1 text-[10px] uppercase tracking-wider ${
                          darkMode ? "text-slate-500" : "text-slate-400"
                        }`}
                      >
                        <Clock3 size={11} /> Expires
                      </span>
                      <p
                        className={`mt-0.5 truncate font-medium ${
                          student.isExpired
                            ? "text-rose-500"
                            : darkMode
                              ? "text-slate-300"
                              : "text-slate-700"
                        }`}
                      >
                        {formatDisplayDate(student.provisional_expires_at)}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* 7. Pagination Controls */}
        {!isLoading &&
          !fetchError &&
          filteredStudents.length > ITEMS_PER_PAGE && (
            <div
              className={`px-4 py-3 border-t flex items-center justify-between text-xs ${
                darkMode
                  ? "border-slate-800 bg-slate-900/30 text-slate-400"
                  : "border-slate-100 bg-slate-50/50 text-slate-500"
              }`}
            >
              <div>
                Showing{" "}
                <span className="font-semibold">
                  {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold">
                  {Math.min(
                    currentPage * ITEMS_PER_PAGE,
                    filteredStudents.length,
                  )}
                </span>{" "}
                of{" "}
                <span className="font-semibold">{filteredStudents.length}</span>{" "}
                students
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={`p-1.5 rounded-lg border flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    darkMode
                      ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={14} />
                </button>

                <span className="px-2 font-medium">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className={`p-1.5 rounded-lg border flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    darkMode
                      ? "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                  aria-label="Next page"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
      </section>

      {/* ================= SUCCESSFUL CREDENTIALS MODAL ================= */}
      {showCredentialsPopup && (
        <SuccessfulPopup
          newStudentCredentials={newStudentCredentials}
          setShowCredentialsPopup={setShowCredentialsPopup}
        />
      )}
    </div>
  );
}
