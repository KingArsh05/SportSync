import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useTheme } from "../../../../context/ThemeContext";
import { LoadingExperience } from "../../../../common/loading";
import {
  Users,
  Calendar,
  CheckCircle2,
  Trophy,
  ArrowRight,
  RefreshCw,
  Award,
  FileSpreadsheet,
  Medal,
  Sparkles,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

// Helper component for crisp SVG Donut Rings with SportSync theme styling
function DonutChart({ segments, total, size = 180, strokeWidth = 24 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPercent = 0;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[#E5D7C2]/40 dark:text-[#493A29]/40"
        />
        {segments.map((seg, idx) => {
          const percent = total > 0 ? seg.value / total : 0;
          const strokeDasharray = `${percent * circumference} ${circumference}`;
          const strokeDashoffset = -(accumulatedPercent * circumference);
          accumulatedPercent += percent;

          if (percent === 0) return null;

          return (
            <circle
              key={idx}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
          );
        })}
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="font-['Outfit'] font-black text-2xl text-[#26231F] dark:text-[#F5F1E8]">
          {total.toLocaleString()}
        </span>
        <span className="text-[10px] uppercase font-bold tracking-wider text-[#8C7C67] dark:text-[#A99A85]">
          Total
        </span>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const { data: response } = await axios.get(
        `${API_URL}/teacher/analytics`,
        {
          withCredentials: true,
        }
      );

      if (response?.data) {
        setAnalytics(response.data);
      }
    } catch (err) {
      console.error("Failed to load analytics data:", err);
      setError(
        err.response?.data?.message || "Failed to load real-time analytics."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (isLoading) {
    return (
      <LoadingExperience
        phase="loading"
        title="Compiling Analytics"
        description="Aggregating ground registrations, attendance figures, and category metrics..."
        identity="Analytics"
        identityType="module"
      />
    );
  }

  const overview = analytics?.overview || {
    totalUsers: 0,
    totalEvents: 0,
    activeEvents: 0,
    totalEnrollments: 0,
  };

  // Gender Distribution Data
  const genderList = analytics?.genderDistribution || [];
  const maleCount =
    genderList.find((g) => g._id?.toLowerCase() === "male")?.count || 0;
  const femaleCount =
    genderList.find((g) => g._id?.toLowerCase() === "female")?.count || 0;
  const totalGender = maleCount + femaleCount;
  const femalePercent =
    totalGender > 0 ? ((femaleCount / totalGender) * 100).toFixed(1) : "0";
  const malePercent =
    totalGender > 0 ? ((maleCount / totalGender) * 100).toFixed(1) : "0";

  // Attendance Status Data
  const attendanceList = analytics?.attendanceStatus || [];
  const presentCount =
    attendanceList.find((a) => a._id === "present")?.count || 0;
  const notMarkedCount =
    (attendanceList.find((a) => a._id === "not-marked")?.count || 0) +
    (attendanceList.find((a) => a._id === "absent")?.count || 0);
  const totalAttendance = presentCount + notMarkedCount;
  const presentPercent =
    totalAttendance > 0
      ? ((presentCount / totalAttendance) * 100).toFixed(1)
      : "0";
  const notMarkedPercent =
    totalAttendance > 0
      ? ((notMarkedCount / totalAttendance) * 100).toFixed(1)
      : "0";

  // Course Breakdown Data
  const courseList = analytics?.participantsByCourse || [];
  const maxCourseCount = Math.max(...courseList.map((c) => c.count), 1);

  // Year Breakdown Data
  const yearList = analytics?.participantsByYear || [];
  const totalYearParticipants = yearList.reduce((acc, y) => acc + y.count, 0);

  // Events by Type
  const eventTypes = analytics?.eventsByType || [];
  const soloCount = eventTypes.find((e) => e._id === "individual")?.count || 0;
  const teamCount = eventTypes.find((e) => e._id === "team")?.count || 0;
  const maxTypeCount = Math.max(soloCount, teamCount, 1);

  // Winners & Positions
  const winnersList = analytics?.winners || [];
  const firstPlace = winnersList.find((w) => w._id === 1)?.count || 0;
  const secondPlace = winnersList.find((w) => w._id === 2)?.count || 0;
  const thirdPlace = winnersList.find((w) => w._id === 3)?.count || 0;
  const totalPodiums = firstPlace + secondPlace + thirdPlace;

  // Profile Completion
  const profileCompletion = analytics?.profileCompletion || {
    complete: 0,
    partial: 0,
    incomplete: 0,
    totalStudents: 0,
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in font-sans">
      {/* ── 1. Header Banner (Arenova Warm Editorial Theme) ── */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-[#F7F4EE] dark:bg-[#1E1B18] border border-[#E5D7C2] dark:border-[#493A29] shadow-sm transition-all duration-200">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-['Outfit'] font-black text-2xl sm:text-3xl tracking-tight text-[#26231F] dark:text-[#F5F1E8]">
                Analytics Dashboard
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
                Live Insights
              </span>
            </div>
            <p className="mt-1 text-sm text-[#8C7C67] dark:text-[#A99A85] max-w-2xl">
              Real-time statistics, athlete participation breakdown, and on-ground attendance analytics.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchAnalytics(true)}
            disabled={isRefreshing}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-[#E5D7C2] bg-white text-[#26231F] hover:bg-[#F2EBDD] dark:border-[#493A29] dark:bg-[#201F1D] dark:text-[#F5F1E8] dark:hover:bg-[#292622] transition-all cursor-pointer disabled:opacity-50 shadow-sm"
          >
            <RefreshCw
              className={`size-4 text-[#825329] dark:text-[#D6B477] ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
            <span>{isRefreshing ? "Refreshing..." : "Refresh Data"}</span>
          </button>
        </div>

        {/* Ambient subtle glow */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-[#C99A50]/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-50/80 p-4 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* ── 2. Top Metric KPI Row (4 Key Stats) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="relative overflow-hidden rounded-3xl border border-[#E5D7C2] bg-white p-5 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C7C67] dark:text-[#A99A85]">
              Total Users
            </span>
            <div className="size-9 rounded-xl bg-[#F2EBDD] text-[#825329] dark:bg-[#292622] dark:text-[#D6B477] flex items-center justify-center">
              <Users className="size-4" />
            </div>
          </div>
          <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#26231F] dark:text-[#F5F1E8]">
            {overview.totalUsers.toLocaleString()}
          </div>
          <span className="text-[11px] font-medium text-[#8C7C67] dark:text-[#A99A85] block mt-0.5">
            Registered accounts
          </span>
          <div className="absolute top-0 inset-x-0 h-1 bg-[#C99A50]" />
        </div>

        {/* Total Events */}
        <div className="relative overflow-hidden rounded-3xl border border-[#E5D7C2] bg-white p-5 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C7C67] dark:text-[#A99A85]">
              Total Events
            </span>
            <div className="size-9 rounded-xl bg-[#F2EBDD] text-[#825329] dark:bg-[#292622] dark:text-[#D6B477] flex items-center justify-center">
              <Calendar className="size-4" />
            </div>
          </div>
          <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#26231F] dark:text-[#F5F1E8]">
            {overview.totalEvents.toLocaleString()}
          </div>
          <span className="text-[11px] font-medium text-[#8C7C67] dark:text-[#A99A85] block mt-0.5">
            All event types
          </span>
          <div className="absolute top-0 inset-x-0 h-1 bg-[#825329]" />
        </div>

        {/* Active Events */}
        <div className="relative overflow-hidden rounded-3xl border border-[#E5D7C2] bg-white p-5 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C7C67] dark:text-[#A99A85]">
              Active Events
            </span>
            <div className="size-9 rounded-xl bg-[#F2EBDD] text-[#825329] dark:bg-[#292622] dark:text-[#D6B477] flex items-center justify-center">
              <CheckCircle2 className="size-4" />
            </div>
          </div>
          <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#26231F] dark:text-[#F5F1E8]">
            {overview.activeEvents.toLocaleString()}
          </div>
          <span className="text-[11px] font-semibold text-[#825329] dark:text-[#D6B477] block mt-0.5">
            Currently enabled
          </span>
          <div className="absolute top-0 inset-x-0 h-1 bg-[#D6B477]" />
        </div>

        {/* Total Enrollments */}
        <div className="relative overflow-hidden rounded-3xl border border-[#E5D7C2] bg-white p-5 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8C7C67] dark:text-[#A99A85]">
              Total Enrollments
            </span>
            <div className="size-9 rounded-xl bg-[#F2EBDD] text-[#825329] dark:bg-[#292622] dark:text-[#D6B477] flex items-center justify-center">
              <Trophy className="size-4" />
            </div>
          </div>
          <div className="mt-2 font-['Outfit'] font-black text-2xl sm:text-3xl text-[#26231F] dark:text-[#F5F1E8]">
            {overview.totalEnrollments.toLocaleString()}
          </div>
          <span className="text-[11px] font-medium text-[#8C7C67] dark:text-[#A99A85] block mt-0.5">
            Event participations
          </span>
          <div className="absolute top-0 inset-x-0 h-1 bg-[#C99A50]" />
        </div>
      </div>

      {/* ── 3. Quick Manager Actions ── */}
      <div className="rounded-3xl border border-[#E5D7C2] bg-white p-6 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm flex flex-col gap-4">
        <h2 className="font-['Outfit'] font-bold text-sm uppercase tracking-wider text-[#8C7C67] dark:text-[#A99A85]">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Export Sheet - Navigates directly to /portal/data-export */}
          <button
            type="button"
            onClick={() => navigate("/portal/data-export")}
            className="flex items-center justify-between p-4 rounded-2xl border border-[#E5D7C2] bg-[#F7F4EE] hover:bg-[#F2EBDD] dark:border-[#493A29] dark:bg-[#171614] dark:hover:bg-[#292622] transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-[#F2EBDD] text-[#825329] dark:bg-[#292622] dark:text-[#D6B477] flex items-center justify-center shrink-0">
                <FileSpreadsheet className="size-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#26231F] dark:text-[#F5F1E8] block">
                  Export Sheet
                </span>
                <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] block">
                  Download Excel rosters
                </span>
              </div>
            </div>
            <ArrowRight className="size-4 text-[#8C7C67] group-hover:translate-x-1 transition-transform" />
          </button>

          {/* All Events - Navigates to /portal/events */}
          <button
            type="button"
            onClick={() => navigate("/portal/events")}
            className="flex items-center justify-between p-4 rounded-2xl border border-[#E5D7C2] bg-[#F7F4EE] hover:bg-[#F2EBDD] dark:border-[#493A29] dark:bg-[#171614] dark:hover:bg-[#292622] transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-[#F2EBDD] text-[#825329] dark:bg-[#292622] dark:text-[#D6B477] flex items-center justify-center shrink-0">
                <Award className="size-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#26231F] dark:text-[#F5F1E8] block">
                  All Events
                </span>
                <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] block">
                  View and manage events
                </span>
              </div>
            </div>
            <ArrowRight className="size-4 text-[#8C7C67] group-hover:translate-x-1 transition-transform" />
          </button>

          {/* See All Users - Navigates to /portal/users */}
          <button
            type="button"
            onClick={() => navigate("/portal/users")}
            className="flex items-center justify-between p-4 rounded-2xl border border-[#E5D7C2] bg-[#F7F4EE] hover:bg-[#F2EBDD] dark:border-[#493A29] dark:bg-[#171614] dark:hover:bg-[#292622] transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-[#F2EBDD] text-[#825329] dark:bg-[#292622] dark:text-[#D6B477] flex items-center justify-center shrink-0">
                <Users className="size-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#26231F] dark:text-[#F5F1E8] block">
                  See All Users
                </span>
                <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] block">
                  Browse athlete profiles
                </span>
              </div>
            </div>
            <ArrowRight className="size-4 text-[#8C7C67] group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* ── 4. Charts Row: Gender Distribution & Attendance Status ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gender Distribution Donut */}
        <div className="rounded-3xl border border-[#E5D7C2] bg-white p-6 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm flex flex-col items-center">
          <div className="w-full flex items-center justify-between pb-4 border-b border-[#E5D7C2]/70 dark:border-[#493A29]/70">
            <div>
              <h3 className="font-['Outfit'] font-bold text-base text-[#26231F] dark:text-[#F5F1E8]">
                Gender Distribution
              </h3>
              <span className="text-xs text-[#8C7C67] dark:text-[#A99A85]">
                {totalGender} total participants
              </span>
            </div>
          </div>

          <div className="my-6">
            <DonutChart
              total={totalGender}
              segments={[
                { value: femaleCount, color: "#D6B477" }, // Champagne gold
                { value: maleCount, color: "#825329" },   // Bronze
              ]}
            />
          </div>

          <div className="w-full grid grid-cols-2 gap-4 pt-4 border-t border-[#E5D7C2]/70 dark:border-[#493A29]/70 text-center">
            <div className="p-3.5 rounded-2xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29]">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#825329] dark:text-[#D6B477]">
                <span className="size-2 rounded-full bg-[#D6B477]" />
                Female
              </div>
              <div className="mt-1 font-['Outfit'] font-black text-xl text-[#26231F] dark:text-[#F5F1E8]">
                {femaleCount}
              </div>
              <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85]">
                {femalePercent}%
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29]">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#825329] dark:text-[#D6B477]">
                <span className="size-2 rounded-full bg-[#825329]" />
                Male
              </div>
              <div className="mt-1 font-['Outfit'] font-black text-xl text-[#26231F] dark:text-[#F5F1E8]">
                {maleCount}
              </div>
              <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85]">
                {malePercent}%
              </span>
            </div>
          </div>
        </div>

        {/* Attendance Status Donut */}
        <div className="rounded-3xl border border-[#E5D7C2] bg-white p-6 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm flex flex-col items-center">
          <div className="w-full flex items-center justify-between pb-4 border-b border-[#E5D7C2]/70 dark:border-[#493A29]/70">
            <div>
              <h3 className="font-['Outfit'] font-bold text-base text-[#26231F] dark:text-[#F5F1E8]">
                Attendance Status
              </h3>
              <span className="text-xs text-[#8C7C67] dark:text-[#A99A85]">
                {totalAttendance} total enrollments
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-[#F7F4EE] dark:bg-[#171614] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
              All Events
            </span>
          </div>

          <div className="my-6">
            <DonutChart
              total={totalAttendance}
              segments={[
                { value: presentCount, color: "#C99A50" },   // Gold
                { value: notMarkedCount, color: "#8C7C67" }, // Taupe
              ]}
            />
          </div>

          <div className="w-full grid grid-cols-2 gap-4 pt-4 border-t border-[#E5D7C2]/70 dark:border-[#493A29]/70 text-center">
            <div className="p-3.5 rounded-2xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29]">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#825329] dark:text-[#D6B477]">
                <span className="size-2 rounded-full bg-[#C99A50]" />
                Present
              </div>
              <div className="mt-1 font-['Outfit'] font-black text-xl text-[#26231F] dark:text-[#F5F1E8]">
                {presentCount}
              </div>
              <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85]">
                {presentPercent}%
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29]">
              <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#8C7C67] dark:text-[#A99A85]">
                <span className="size-2 rounded-full bg-[#8C7C67]" />
                Not Marked
              </div>
              <div className="mt-1 font-['Outfit'] font-black text-xl text-[#26231F] dark:text-[#F5F1E8]">
                {notMarkedCount}
              </div>
              <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85]">
                {notMarkedPercent}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── 5. Bar Charts: Participants by Course & Events by Type ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Participants by Course (Vertical Bars) */}
        <div className="rounded-3xl border border-[#E5D7C2] bg-white p-6 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm flex flex-col">
          <h3 className="font-['Outfit'] font-bold text-base text-[#26231F] dark:text-[#F5F1E8]">
            Participants by Course
          </h3>
          <span className="text-xs text-[#8C7C67] dark:text-[#A99A85] mb-6">
            {totalGender} registered users
          </span>

          <div className="h-48 flex items-end justify-between gap-2 pt-6 pb-2 border-b border-[#E5D7C2]/70 dark:border-[#493A29]/70 overflow-x-auto">
            {courseList.map((course) => {
              const heightPercent = Math.max(
                10,
                (course.count / maxCourseCount) * 100
              );
              return (
                <div
                  key={course._id}
                  className="flex-1 min-w-8 flex flex-col items-center gap-1.5 h-full justify-end group"
                >
                  <span className="text-[10px] font-bold text-[#8C7C67] dark:text-[#A99A85] opacity-0 group-hover:opacity-100 transition-opacity">
                    {course.count}
                  </span>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className="w-full max-w-8 rounded-t-xl bg-gradient-to-t from-[#825329] to-[#C99A50] hover:brightness-110 transition-all cursor-pointer shadow-xs"
                  />
                  <span className="text-[10px] font-semibold text-[#8C7C67] dark:text-[#A99A85] truncate max-w-10 text-center">
                    {course._id}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Events by Type (Horizontal Progress Bars) */}
        <div className="rounded-3xl border border-[#E5D7C2] bg-white p-6 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm flex flex-col">
          <h3 className="font-['Outfit'] font-bold text-base text-[#26231F] dark:text-[#F5F1E8]">
            Events by Type
          </h3>
          <span className="text-xs text-[#8C7C67] dark:text-[#A99A85] mb-6">
            Distribution of sports formats
          </span>

          <div className="flex flex-col gap-4 my-auto">
            {/* Solo Sports */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#26231F] dark:text-[#F5F1E8]">
                  Individual Sports
                </span>
                <span className="text-[#8C7C67] dark:text-[#A99A85]">
                  {soloCount} events
                </span>
              </div>
              <div className="h-4 w-full bg-[#F7F4EE] dark:bg-[#171614] rounded-full overflow-hidden p-0.5 border border-[#E5D7C2]/70 dark:border-[#493A29]/70">
                <div
                  style={{ width: `${(soloCount / maxTypeCount) * 100}%` }}
                  className="h-full rounded-full bg-[#C99A50] transition-all duration-500"
                />
              </div>
            </div>

            {/* Team Tournaments */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#26231F] dark:text-[#F5F1E8]">
                  Team Tournaments
                </span>
                <span className="text-[#8C7C67] dark:text-[#A99A85]">
                  {teamCount} events
                </span>
              </div>
              <div className="h-4 w-full bg-[#F7F4EE] dark:bg-[#171614] rounded-full overflow-hidden p-0.5 border border-[#E5D7C2]/70 dark:border-[#493A29]/70">
                <div
                  style={{ width: `${(teamCount / maxTypeCount) * 100}%` }}
                  className="h-full rounded-full bg-[#825329] transition-all duration-500"
                />
              </div>
            </div>

            {/* Total Competitions */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                <span className="text-[#26231F] dark:text-[#F5F1E8]">
                  All Scheduled Competitions
                </span>
                <span className="text-[#8C7C67] dark:text-[#A99A85]">
                  {overview.totalEvents} events
                </span>
              </div>
              <div className="h-4 w-full bg-[#F7F4EE] dark:bg-[#171614] rounded-full overflow-hidden p-0.5 border border-[#E5D7C2]/70 dark:border-[#493A29]/70">
                <div
                  style={{
                    width: `${(overview.totalEvents / maxTypeCount) * 100}%`,
                  }}
                  className="h-full rounded-full bg-[#D6B477] transition-all duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 6. Winners & Academic Year Breakdowns ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Winners & Positions */}
        <div className="rounded-3xl border border-[#E5D7C2] bg-white p-6 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-['Outfit'] font-bold text-base text-[#26231F] dark:text-[#F5F1E8]">
              Winners & Positions
            </h3>
            <span className="text-xs text-[#8C7C67] dark:text-[#A99A85]">
              {totalPodiums} total winners recorded
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 my-6">
            {/* 1st Place */}
            <div className="p-4 rounded-2xl border border-[#C99A50]/30 bg-[#F2EBDD] dark:bg-[#292622] text-center flex flex-col items-center">
              <Trophy className="size-6 text-[#C99A50] mb-1.5" />
              <div className="font-['Outfit'] font-black text-2xl text-[#26231F] dark:text-[#F5F1E8]">
                {firstPlace}
              </div>
              <span className="text-[11px] font-bold text-[#825329] dark:text-[#D6B477]">
                1st Place
              </span>
            </div>

            {/* 2nd Place */}
            <div className="p-4 rounded-2xl border border-[#E5D7C2] bg-[#F7F4EE] dark:bg-[#171614] dark:border-[#493A29] text-center flex flex-col items-center">
              <Medal className="size-6 text-[#8C7C67] mb-1.5" />
              <div className="font-['Outfit'] font-black text-2xl text-[#26231F] dark:text-[#F5F1E8]">
                {secondPlace}
              </div>
              <span className="text-[11px] font-bold text-[#8C7C67] dark:text-[#A99A85]">
                2nd Place
              </span>
            </div>

            {/* 3rd Place */}
            <div className="p-4 rounded-2xl border border-[#825329]/30 bg-[#F2EBDD]/60 dark:bg-[#292622]/60 text-center flex flex-col items-center">
              <Medal className="size-6 text-[#825329] dark:text-[#D6B477] mb-1.5" />
              <div className="font-['Outfit'] font-black text-2xl text-[#26231F] dark:text-[#F5F1E8]">
                {thirdPlace}
              </div>
              <span className="text-[11px] font-bold text-[#825329] dark:text-[#D6B477]">
                3rd Place
              </span>
            </div>
          </div>

          <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] text-center">
            Podium positions are officially recognized on institutional certificates.
          </span>
        </div>

        {/* Participants by Year */}
        <div className="rounded-3xl border border-[#E5D7C2] bg-white p-6 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm flex flex-col">
          <h3 className="font-['Outfit'] font-bold text-base text-[#26231F] dark:text-[#F5F1E8]">
            Participants by Year
          </h3>
          <span className="text-xs text-[#8C7C67] dark:text-[#A99A85] mb-4">
            {totalYearParticipants} registered students
          </span>

          <div className="flex flex-col gap-3.5 my-auto">
            {yearList.map((y, index) => {
              const colors = [
                "bg-[#C99A50]",
                "bg-[#825329]",
                "bg-[#D6B477]",
                "bg-[#8C7C67]",
              ];
              const color = colors[index % colors.length];
              const pct =
                totalYearParticipants > 0
                  ? ((y.count / totalYearParticipants) * 100).toFixed(1)
                  : 0;

              return (
                <div key={y._id}>
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className="text-[#26231F] dark:text-[#F5F1E8]">
                      {y._id}
                    </span>
                    <span className="text-[#8C7C67] dark:text-[#A99A85]">
                      {y.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-[#F7F4EE] dark:bg-[#171614] rounded-full overflow-hidden border border-[#E5D7C2]/70 dark:border-[#493A29]/70">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full ${color} rounded-full transition-all duration-500`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── 7. Bottom Row: User Roles, Events by Category, Profile Completion ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Roles Breakdown */}
        <div className="rounded-3xl border border-[#E5D7C2] bg-white p-5 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm">
          <h3 className="font-['Outfit'] font-bold text-sm text-[#26231F] dark:text-[#F5F1E8] mb-3">
            User Roles
          </h3>
          <div className="space-y-2.5">
            {analytics?.userRoles?.map((r) => (
              <div
                key={r._id}
                className="flex items-center justify-between text-xs"
              >
                <span className="font-medium text-[#8C7C67] dark:text-[#A99A85] capitalize">
                  {r._id}
                </span>
                <span className="font-bold text-[#26231F] dark:text-[#F5F1E8]">
                  {r.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Events by Category */}
        <div className="rounded-3xl border border-[#E5D7C2] bg-white p-5 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm">
          <h3 className="font-['Outfit'] font-bold text-sm text-[#26231F] dark:text-[#F5F1E8] mb-3">
            Events by Category
          </h3>
          <div className="space-y-2.5">
            {analytics?.eventsByCategory?.map((c) => (
              <div
                key={c._id}
                className="flex items-center justify-between text-xs"
              >
                <span className="font-medium text-[#8C7C67] dark:text-[#A99A85]">
                  {c._id}
                </span>
                <span className="font-bold text-[#26231F] dark:text-[#F5F1E8]">
                  {c.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Completion */}
        <div className="rounded-3xl border border-[#E5D7C2] bg-white p-5 dark:border-[#493A29] dark:bg-[#201F1D] shadow-sm flex flex-col justify-between">
          <h3 className="font-['Outfit'] font-bold text-sm text-[#26231F] dark:text-[#F5F1E8] mb-2">
            Profile Completion
          </h3>
          <div className="grid grid-cols-2 gap-2 text-center my-auto">
            <div className="p-3 rounded-2xl bg-[#F2EBDD] dark:bg-[#292622] border border-[#E5D7C2] dark:border-[#493A29]">
              <span className="font-['Outfit'] font-black text-xl text-[#825329] dark:text-[#D6B477] block">
                {profileCompletion.complete}
              </span>
              <span className="text-[10px] font-bold text-[#825329] dark:text-[#D6B477]">
                Complete
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29]">
              <span className="font-['Outfit'] font-black text-xl text-[#8C7C67] dark:text-[#A99A85] block">
                {profileCompletion.incomplete}
              </span>
              <span className="text-[10px] font-bold text-[#8C7C67] dark:text-[#A99A85]">
                Incomplete
              </span>
            </div>
          </div>
          <span className="text-[10px] text-[#8C7C67] dark:text-[#A99A85] text-center mt-2">
            Out of {profileCompletion.totalStudents} total student accounts
          </span>
        </div>
      </div>
    </div>
  );
}
