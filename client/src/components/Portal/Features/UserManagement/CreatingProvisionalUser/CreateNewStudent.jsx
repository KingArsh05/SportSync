import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import axios from "axios";
import { useAuth } from "../../../../../context/AuthContext";
import { LoadingExperience } from "../../../../../common/loading";
import SuccessfulPopup from "./SuccessfulPopup";
import {
  UserPlus,
  Users,
  Search,
  RotateCw,
  User,
  Shield,
  Calendar,
  AlertCircle,
  Sparkles,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

function AccountStatusBadge({ status }) {
  const norm = String(status || "")
    .trim()
    .toLowerCase();

  if (norm === "active") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-[#E6F4EA] text-[#167344] dark:bg-[#193528] dark:text-[#65D69A] border border-[#167344]/20 dark:border-[#65D69A]/30">
        <span className="w-1.5 h-1.5 rounded-full bg-[#167344] dark:bg-[#65D69A]" />
        <span>ACTIVE</span>
      </span>
    );
  }

  if (norm === "inactive") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-[#FCE8E8] text-[#B42332] dark:bg-[#402426] dark:text-[#FF8585] border border-[#B42332]/20 dark:border-[#FF8585]/30">
        <span className="w-1.5 h-1.5 rounded-full bg-[#B42332] dark:bg-[#FF8585]" />
        <span>INACTIVE</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700">
      <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-500" />
      <span>UNKNOWN</span>
    </span>
  );
}

export default function CreateNewStudent() {
  const { user } = useAuth();
  const isManager = user?.role === "manager";

  // Creation State
  const [studentName, setStudentName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [oneTimeCredentials, setOneTimeCredentials] = useState(null);

  // Directory / Records State
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const requestIdRef = useRef(0);

  // Consolidated Single API Fetcher with Request Identity Check (Zero AbortController)
  const fetchStudents = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    try {
      setIsLoading(true);
      setFetchError("");

      const { data } = await axios.get(
        `${API_URL}/teacher/all-provisional-students`,
        {
          withCredentials: true,
        },
      );

      // Stale response guard: ensure this is still the latest initiated request
      if (requestId !== requestIdRef.current) return;

      setStudents(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setFetchError(
        err.response?.data?.message || "Failed to load provisional records.",
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    // Initial mount calls the single authoritative fetchStudents
    fetchStudents();

    return () => {
      // Invalidate in-flight responses on unmount without network cancellation
      requestIdRef.current += 1;
    };
  }, [fetchStudents]);

  // Handle Create Provisional Student
  const handleCreateStudent = async (e) => {
    e.preventDefault();
    const trimmed = studentName.trim();
    if (!trimmed) {
      setSubmitError("Please enter student's full name");
      return;
    }
    if (trimmed.length < 3) {
      setSubmitError("Student name must be at least 3 characters");
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError("");
      const { data } = await axios.post(
        `${API_URL}/teacher/create-new-provisional-student`,
        { studentName: trimmed },
        { withCredentials: true },
      );

      // Secure one-time credentials storage in memory
      setOneTimeCredentials(data?.data);
      setStudentName("");
      // Refresh the records table
      fetchStudents();
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Failed to generate student credentials.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter students by username, email, or creator
  const filteredStudents = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.username?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.created_by?.username?.toLowerCase().includes(q),
    );
  }, [students, searchQuery]);

  // 1. Initial Blocking Loading Gate: Full-screen coordinated loader
  if (isLoading && students.length === 0 && !fetchError) {
    return (
      <LoadingExperience
        phase="loading"
        title="Fetching provisional records"
        description="Retrieving temporary student credentials and directory status..."
        identity="Provisional Records"
        identityType="module"
        icon={Users}
        variant="fullscreen"
      />
    );
  }

  // 2. Initial Blocking Error Gate: Only if no usable records exist
  if (fetchError && students.length === 0) {
    return (
      <div className="w-full pb-20 space-y-10">
        <div className="pb-4 border-b border-[#E5D7C2]/60 dark:border-[#493A29]/60">
          <h1 className="text-2xl sm:text-3xl font-black font-['Outfit'] tracking-tight text-[#26231F] dark:text-[#F5F1E8]">
            Provisional Student Management
          </h1>
          <p className="text-xs sm:text-sm text-[#8C7C67] dark:text-[#A99A85] mt-1">
            {isManager
              ? "Generate credentials and oversee provisional student accounts across all departments."
              : "Generate temporary student credentials for 1st-year athletic onboarding."}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-6 text-rose-600 dark:text-rose-400 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <div>
              <h3 className="font-bold text-sm">
                Failed to Load Provisional Records
              </h3>
              <p className="text-xs text-rose-500/90 mt-0.5">{fetchError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fetchStudents(false)}
            className="h-10 px-5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 cursor-pointer transition-colors shrink-0"
          >
            Retry Fetch
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pb-20 space-y-10">
      {/* 1. Page Header (Clean, uncluttered, no segmented tabs) */}
      <div className="pb-4 border-b border-[#E5D7C2]/60 dark:border-[#493A29]/60">
        <h1 className="text-2xl sm:text-3xl font-black font-['Outfit'] tracking-tight text-[#26231F] dark:text-[#F5F1E8]">
          Provisional Student Management
        </h1>
        <p className="text-xs sm:text-sm text-[#8C7C67] dark:text-[#A99A85] mt-1">
          {isManager
            ? "Generate credentials and oversee provisional student accounts across all departments."
            : "Generate temporary student credentials for 1st-year athletic onboarding."}
        </p>
      </div>

      {/* 2. Centered Create Provisional Student Card (550px–650px wide on desktop) */}
      <div className="w-full flex justify-center">
        <div className="w-full max-w-[620px] rounded-3xl p-6 sm:p-7 border bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] shadow-sm">
          <div className="flex items-center gap-3.5 mb-5">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29] shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-['Outfit'] text-[#26231F] dark:text-[#F5F1E8]">
                Generate Temporary Credentials
              </h2>
              <p className="text-xs text-[#8C7C67] dark:text-[#A99A85]">
                Username, @gndec.ac.in handle, and secure password will be
                created automatically.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateStudent} className="space-y-4">
            <div>
              <label
                htmlFor="studentName"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#8C7C67] dark:text-[#A99A85] mb-2"
              >
                Student Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C7C67] dark:text-[#A99A85]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  id="studentName"
                  type="text"
                  value={studentName}
                  onChange={(e) => {
                    setStudentName(e.target.value);
                    if (submitError) setSubmitError("");
                  }}
                  placeholder="e.g. Arshdeep Anand"
                  disabled={isSubmitting}
                  className="w-full h-11 pl-10 pr-4 rounded-xl text-sm font-medium border bg-[#F7F5F0] dark:bg-[#292622] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] focus:border-[#C99A50] dark:focus:border-[#D6B477] focus:outline-none focus:ring-2 focus:ring-[#C99A50]/20 transition-all placeholder:text-[#8C7C67]/60"
                />
              </div>
              {submitError && (
                <p className="text-xs font-semibold text-rose-500 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{submitError}</span>
                </p>
              )}
              <p className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] mt-2 leading-relaxed">
                Temporary credentials will be generated automatically. Students
                must update their account details according to the existing
                onboarding policy.
              </p>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11.5 px-6 rounded-xl font-bold text-xs sm:text-sm tracking-wide bg-linear-to-r from-[#C99A50] to-[#D6B477] text-[#201F1D] hover:brightness-105 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>Generating Credentials...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Generate Credentials</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* 3. Provisional Student Records Section (Always visible directly below form) */}
      <div className="space-y-4 pt-2">
        {/* Section Heading & Dynamic Record Count */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg sm:text-xl font-bold font-['Outfit'] text-[#26231F] dark:text-[#F5F1E8]">
                Provisional Student Records
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
                {students.length}{" "}
                {students.length === 1 ? "Student" : "Students"}
              </span>
            </div>
            <p className="text-xs text-[#8C7C67] dark:text-[#A99A85] mt-0.5">
              {isManager
                ? "Oversee and audit all provisional student accounts created across GNDEC."
                : "Manage provisional student accounts created under your department."}
            </p>
          </div>
        </div>

        {/* Search & Refresh Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C7C67] dark:text-[#A99A85]">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by username, email, creator..."
              className="w-full h-10 pl-10 pr-4 rounded-xl text-xs font-medium border bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] focus:border-[#C99A50] dark:focus:border-[#D6B477] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={fetchStudents}
            disabled={isLoading}
            className="h-10 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] hover:bg-[#F2EBDD] dark:hover:bg-[#292622] cursor-pointer"
          >
            <RotateCw
              className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
            />
            <span>Refresh Records</span>
          </button>
        </div>

        {/* Background Refresh Error State (Preserves existing data) */}
        {fetchError && students.length > 0 && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{fetchError}</span>
          </div>
        )}

        {/* Polished Empty State (Always visible underneath when zero records exist) */}
        {filteredStudents.length === 0 && (
          <div className="text-center py-12 rounded-3xl border bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] p-6 shadow-xs">
            <div className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center mb-3 bg-[#F2EBDD] dark:bg-[#292622] text-[#8C7C67] dark:text-[#A99A85]">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#26231F] dark:text-[#F5F1E8]">
              No Provisional Students Yet
            </h3>
            <p className="text-xs text-[#8C7C67] dark:text-[#A99A85] mt-1 max-w-sm mx-auto">
              {searchQuery
                ? "No accounts match your search filter."
                : "Create a provisional account using the form above. Generated student accounts will appear here."}
            </p>
          </div>
        )}

        {/* Desktop Table View */}
        {filteredStudents.length > 0 && (
          <>
            <div className="hidden md:block overflow-hidden rounded-2xl border bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] shadow-xs">
              <table className="w-full table-fixed text-xs">
                {/* Specific Proportional Column Widths */}
                <colgroup>
                  {isManager ? (
                    <>
                      <col className="w-[6%]" />
                      <col className="w-[14%]" />
                      <col className="w-[26%]" />
                      <col className="w-[11%]" />
                      <col className="w-[16.5%]" />
                      <col className="w-[16.5%]" />
                      <col className="w-[10%]" />
                    </>
                  ) : (
                    <>
                      <col className="w-[7%]" />
                      <col className="w-[16%]" />
                      <col className="w-[30%]" />
                      <col className="w-[18.5%]" />
                      <col className="w-[18.5%]" />
                      <col className="w-[10%]" />
                    </>
                  )}
                </colgroup>
                <thead className="border-b border-[#E5D7C2] dark:border-[#493A29] bg-[#F7F5F0] dark:bg-[#292622] text-[10px] font-bold uppercase tracking-wider text-[#8C7C67] dark:text-[#A99A85]">
                  <tr>
                    <th className="py-3.5 px-3 text-center">S.No.</th>
                    <th className="py-3.5 px-4 text-center">Student</th>
                    <th className="py-3.5 px-4 text-center">Temporary Email</th>
                    {isManager && (
                      <th className="py-3.5 px-4 text-center">Created By</th>
                    )}
                    <th className="py-3.5 px-4 text-center">Created At</th>
                    <th className="py-3.5 px-4 text-center">Expires At</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5D7C2]/50 dark:divide-[#493A29]/50">
                  {filteredStudents.map((s, idx) => (
                    <tr
                      key={s._id || idx}
                      className="hover:bg-[#F7F5F0]/60 dark:hover:bg-[#292622]/50 transition-colors"
                    >
                      {/* 1. S.No. (Centered) */}
                      <td className="py-3.5 px-3 text-center font-bold text-[#8C7C67] dark:text-[#A99A85] tabular-nums">
                        {idx + 1}
                      </td>

                      {/* 2. Student (Header centered, value left-aligned) */}
                      <td className="py-3.5 px-4 text-left font-semibold text-[#26231F] dark:text-[#F5F1E8]">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] flex items-center justify-center font-bold text-[11px] shrink-0">
                            {s.username
                              ? s.username.charAt(0).toUpperCase()
                              : "S"}
                          </div>
                          <span className="truncate">{s.username}</span>
                        </div>
                      </td>

                      {/* 3. Temporary Email (Centered) */}
                      <td className="py-3.5 px-4 text-center text-[#8C7C67] dark:text-[#A99A85] font-mono text-[11px]">
                        <span className="truncate block" title={s.email}>
                          {s.email}
                        </span>
                      </td>

                      {/* 4. Created By (Manager only, Centered) */}
                      {isManager && (
                        <td className="py-3.5 px-4 text-center text-[#26231F] dark:text-[#F5F1E8]">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F2EBDD] dark:bg-[#292622] border border-[#E5D7C2] dark:border-[#493A29] text-[10px] font-medium max-w-full truncate">
                            <Shield className="w-3 h-3 text-[#825329] dark:text-[#D6B477] shrink-0" />
                            <span className="truncate">
                              {s.created_by?.username || "—"}
                            </span>
                          </span>
                        </td>
                      )}

                      {/* 5. Created At (Centered) */}
                      <td className="py-3.5 px-4 text-center text-[#8C7C67] dark:text-[#A99A85] tabular-nums whitespace-nowrap">
                        {s.created_at || "—"}
                      </td>

                      {/* 6. Expires At (Centered) */}
                      <td className="py-3.5 px-4 text-center text-[#8C7C67] dark:text-[#A99A85] tabular-nums whitespace-nowrap">
                        {s.provisional_expires_at || "3 Months"}
                      </td>

                      {/* 7. Status (Centered) */}
                      <td className="py-3.5 px-4 text-center">
                        <AccountStatusBadge status={s.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View (Zero horizontal scroll on 320px–430px) */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {filteredStudents.map((s, idx) => (
                <div
                  key={s._id || idx}
                  className="p-4 rounded-2xl border bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] space-y-2.5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] flex items-center justify-center font-bold text-xs shrink-0">
                        {s.username ? s.username.charAt(0).toUpperCase() : "S"}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-[#26231F] dark:text-[#F5F1E8] truncate">
                          {s.username}
                        </h4>
                        <p className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] font-mono truncate">
                          {s.email}
                        </p>
                      </div>
                    </div>
                    <AccountStatusBadge status={s.status} />
                  </div>

                  <div className="pt-2 border-t border-[#E5D7C2]/50 dark:border-[#493A29]/50 flex flex-wrap items-center justify-between text-[10px] text-[#8C7C67] dark:text-[#A99A85] gap-y-1">
                    <div className="flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3 h-3 shrink-0" />
                      <span>Created: {s.created_at || "—"}</span>
                    </div>
                    {isManager && s.created_by?.username && (
                      <div className="flex items-center gap-1 font-semibold text-[#825329] dark:text-[#D6B477]">
                        <Shield className="w-3 h-3 shrink-0" />
                        <span>By: {s.created_by.username}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* 4. Secure One-Time Credential Reveal Modal */}
      {oneTimeCredentials && (
        <SuccessfulPopup
          credentials={oneTimeCredentials}
          onClose={() => setOneTimeCredentials(null)}
        />
      )}
    </div>
  );
}
