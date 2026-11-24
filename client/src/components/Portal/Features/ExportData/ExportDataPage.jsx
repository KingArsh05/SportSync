import { useState, useEffect, useMemo, useRef, useId } from "react";
import axios from "axios";
import { useTheme } from "../../../../context/ThemeContext";
import { useAuth } from "../../../../context/AuthContext";
import { LoadingExperience } from "../../../../common/loading";
import {
  FileSpreadsheet,
  Download,
  Calendar,
  Users,
  RotateCcw,
  Search,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import {
  ChevronDownIcon,
  CheckIcon,
} from "../../../../icons/common/FormControlIcons";

const API_URL = import.meta.env.VITE_API_URL;

/**
 * Custom Animated Select Dropdown matching SportSync design language
 */
function CustomEventSelect({
  label,
  value,
  onChange,
  options = [],
  placeholder = "Select an event...",
}) {
  const { darkMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const listboxId = useId();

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

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className="relative w-full" ref={containerRef}>
      {label && (
        <label className="block mb-2 text-xs font-semibold text-[#8C7C67] dark:text-[#A99A85] uppercase tracking-wider">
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
        className={`w-full h-12 px-4 rounded-2xl text-sm font-semibold flex items-center justify-between gap-2 border transition-all duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#C99A50]/35 ${
          darkMode
            ? "bg-[#171614] border-[#493A29] text-[#F5F1E8] hover:border-[#C99A50]/60 shadow-sm"
            : "bg-[#F7F4EE] border-[#E5D7C2] text-[#26231F] hover:border-[#C99A50]/60 shadow-sm"
        }`}
      >
        <span className="truncate flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#825329] dark:text-[#D6B477] shrink-0" />
          <span className="font-medium">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDownIcon
          className={`w-4 h-4 text-[#8C7C67] shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#C99A50]" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          tabIndex={-1}
          className={`absolute left-0 right-0 z-50 mt-2 p-1.5 rounded-2xl border shadow-2xl max-h-64 overflow-y-auto animate-fade-in ${
            darkMode
              ? "bg-[#201F1D] border-[#493A29] text-[#F5F1E8] shadow-black/80"
              : "bg-[#FFFFFF] border-[#E5D7C2] text-[#26231F] shadow-stone-900/15"
          }`}
        >
          {options.map((opt) => {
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
                }}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium flex items-center justify-between gap-3 text-left transition-colors duration-100 cursor-pointer ${
                  isSelected
                    ? darkMode
                      ? "bg-[#292622] text-[#D6B477] font-semibold"
                      : "bg-[#F2EBDD] text-[#825329] font-semibold"
                    : darkMode
                    ? "hover:bg-[#292622]/60 text-[#F5F1E8]"
                    : "hover:bg-[#F7F4EE] text-[#26231F]"
                }`}
              >
                <div className="flex flex-col truncate">
                  <span className="truncate">{opt.label}</span>
                  {opt.sublabel && (
                    <span className="text-[11px] text-[#8C7C67] dark:text-[#A99A85]">
                      {opt.sublabel}
                    </span>
                  )}
                </div>
                {isSelected && (
                  <CheckIcon className="w-4 h-4 text-[#C99A50] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ExportDataPage() {
  const { darkMode } = useTheme();
  const { user } = useAuth();

  // Export endpoints live under teacher routes (accessible to both Teacher and Manager)
  const endpointBase = `${API_URL}/teacher/export`;

  // Data states
  const [events, setEvents] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  // Fetch initial preview data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [previewRes, eventsRes] = await Promise.allSettled([
        axios.get(`${endpointBase}/preview`, {
          withCredentials: true,
        }),
        axios.get(`${API_URL}/user/events`, {
          withCredentials: true,
        }),
      ]);

      let loadedEvents = [];
      let loadedStudents = [];

      if (previewRes.status === "fulfilled" && previewRes.value.data?.success) {
        const pData = previewRes.value.data.data;
        loadedEvents = pData.events || [];
        loadedStudents = pData.students || [];
      }

      if (eventsRes.status === "fulfilled" && eventsRes.value.data?.success) {
        const directEvents = eventsRes.value.data.data || [];
        if (directEvents.length > loadedEvents.length) {
          loadedEvents = directEvents.map((ev) => ({
            ...ev,
            _id: ev._id || ev.event_id || ev.id,
          }));
        }
      }

      setEvents(loadedEvents);
      setAllStudents(loadedStudents);
    } catch (err) {
      console.error("Failed to fetch export preview data:", err);
      setError("Failed to load events and registered students data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Current selected event object
  const currentEvent = useMemo(() => {
    return (
      events.find(
        (e) =>
          (e._id || e.id || e.event_id)?.toString() ===
          selectedEventId?.toString()
      ) || null
    );
  }, [events, selectedEventId]);

  // Determine if current event is field event (jump/throw/put)
  const isFieldEvent = useMemo(() => {
    if (!currentEvent) return false;
    const name = currentEvent.event_name?.toLowerCase() || "";
    return name.includes("jump") || name.includes("throw") || name.includes("put");
  }, [currentEvent]);

  // Normalized options for CustomEventSelect
  const eventSelectOptions = useMemo(() => {
    const list = [
      {
        value: "",
        label: "All Events (Master Workbook)",
        sublabel: "Generate all event sheets in one file",
      },
    ];

    events.forEach((ev) => {
      const id = (ev._id || ev.id || ev.event_id)?.toString();
      const level = ev.event_level || "Institute";
      const cat = ev.category || "General";
      list.push({
        value: id,
        label: ev.event_name,
        sublabel: `${cat} • ${level} • ${ev.venue || "Campus"}`,
      });
    });

    return list;
  }, [events]);

  // Filter students by selected event & search query
  const filteredStudents = useMemo(() => {
    let list = allStudents;

    if (selectedEventId) {
      list = list.filter((student) =>
        student.registeredEvents?.some(
          (reg) =>
            (reg.eventId || reg.event_id)?.toString() ===
            selectedEventId?.toString()
        )
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (s) =>
          s.fullName?.toLowerCase().includes(q) ||
          s.urn?.toLowerCase().includes(q) ||
          s.crn?.toLowerCase().includes(q) ||
          s.branch?.toLowerCase().includes(q) ||
          s.course?.toLowerCase().includes(q)
      );
    }

    return list;
  }, [allStudents, selectedEventId, searchQuery]);

  // Reset filters
  const resetFilters = () => {
    setSelectedEventId("");
    setSearchQuery("");
  };

  // Download Excel
  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const endpoint = selectedEventId
        ? `${endpointBase}/excel/event/${selectedEventId}`
        : `${endpointBase}/excel/all`;

      const response = await axios.get(endpoint, {
        withCredentials: true,
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      let fileName = selectedEventId
        ? `${currentEvent?.event_name?.replace(/\s+/g, "_") || "Event"}_Registered_Students_${new Date().toISOString().split("T")[0]}.xlsx`
        : `Athletics_Registered_Students_${new Date().toISOString().split("T")[0]}.xlsx`;

      const contentDisposition = response.headers["content-disposition"];
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^";]+)"?/);
        if (match && match[1]) fileName = match[1];
      }

      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export download failed:", err);
      alert(
        "Failed to download Excel file: " +
          (err.response?.data?.message || err.message || "Network Error")
      );
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6">
        <LoadingExperience message="Loading events roster & export center..." />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in font-sans">
      {/* ===== HEADER BANNER (Arenova Warm Editorial Theme) ===== */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-[#F7F4EE] dark:bg-[#1E1B18] border border-[#E5D7C2] dark:border-[#493A29] shadow-sm transition-all duration-200">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#F2EBDD] dark:bg-[#292622] border border-[#E5D7C2] dark:border-[#493A29] flex items-center justify-center shrink-0 text-[#825329] dark:text-[#D6B477] shadow-sm">
              <FileSpreadsheet className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#26231F] dark:text-[#F5F1E8]">
                  Export Data
                </h1>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
                  Excel Sheets
                </span>
              </div>
              <p className="mt-1 text-sm text-[#8C7C67] dark:text-[#A99A85] max-w-2xl">
                Generate and download official event-wise Excel sheets with registered athletes, college CRN, URN, branches, and attendance status.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFFFF] dark:bg-[#201F1D] hover:bg-[#F2EBDD] dark:hover:bg-[#292622] border border-[#E5D7C2] dark:border-[#493A29] text-xs sm:text-sm font-semibold text-[#26231F] dark:text-[#F5F1E8] transition-all shadow-sm cursor-pointer"
              title="Refresh Roster"
            >
              <RotateCcw className="w-4 h-4 text-[#825329] dark:text-[#D6B477]" />
              <span>Refresh Roster</span>
            </button>
          </div>
        </div>

        {/* Ambient subtle glow */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-[#C99A50]/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* ===== EXPORT CENTER CONTROLS ===== */}
      <div className="rounded-3xl p-6 sm:p-7 bg-[#FFFFFF] dark:bg-[#201F1D] border border-[#E5D7C2] dark:border-[#493A29] shadow-sm transition-all duration-200">
        <div className="flex items-center gap-2 mb-6 text-[#825329] dark:text-[#D6B477] font-semibold text-xs tracking-wider uppercase">
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export Center</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: Custom Event Selector & Filter Badges */}
          <div className="lg:col-span-8 space-y-4">
            <CustomEventSelect
              label="Filter by Event"
              value={selectedEventId}
              onChange={setSelectedEventId}
              options={eventSelectOptions}
              placeholder="Select an event to filter..."
            />

            {/* Badges Bar */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-2xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29] text-center">
                <span className="block text-xs text-[#8C7C67] dark:text-[#A99A85] font-medium">Events</span>
                <span className="text-lg font-bold text-[#26231F] dark:text-[#F5F1E8]">
                  {events.length}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29] text-center">
                <span className="block text-xs text-[#8C7C67] dark:text-[#A99A85] font-medium">Enrolled Athletes</span>
                <span className="text-lg font-bold text-[#825329] dark:text-[#D6B477]">
                  {filteredStudents.length}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29] text-center">
                <span className="block text-xs text-[#8C7C67] dark:text-[#A99A85] font-medium">Event Type</span>
                <span className="text-sm font-bold text-[#26231F] dark:text-[#F5F1E8] truncate block">
                  {selectedEventId ? (isFieldEvent ? "Field Event" : "Track / Race") : "All Types"}
                </span>
              </div>
            </div>

            {selectedEventId && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs text-[#825329] dark:text-[#D6B477] hover:underline font-medium pt-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to All Events</span>
              </button>
            )}
          </div>

          {/* Right Column: Single High-Fidelity Export Button Card */}
          <div className="lg:col-span-4">
            <button
              onClick={handleExportExcel}
              disabled={exporting}
              className="w-full flex flex-col items-center justify-center p-6 sm:p-7 rounded-2xl bg-[#F2EBDD] hover:bg-[#ECE4D8] dark:bg-[#292622] dark:hover:bg-[#322e29] border border-[#E5D7C2] dark:border-[#493A29] transition-all duration-200 text-center cursor-pointer disabled:opacity-60 shadow-sm hover:shadow group"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#C99A50] text-[#171614] flex items-center justify-center mb-4 shadow-md group-hover:scale-105 transition-transform">
                {exporting ? (
                  <div className="w-6 h-6 border-2 border-[#171614] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Download className="w-6 h-6" />
                )}
              </div>
              <h4 className="text-base font-bold text-[#26231F] dark:text-[#F5F1E8]">
                {selectedEventId ? "Export Event Sheet" : "Export All Events"}
              </h4>
              <p className="mt-1 text-xs text-[#8C7C67] dark:text-[#A99A85]">
                {selectedEventId
                  ? `Download .xlsx for ${currentEvent?.event_name || "selected event"}`
                  : "Download master workbook with all events"}
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* ===== GLOBAL STUDENT ROSTER PREVIEW TABLE ===== */}
      <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#201F1D] border border-[#E5D7C2] dark:border-[#493A29] shadow-sm overflow-hidden transition-all duration-200">
        {/* Table Toolbar */}
        <div className="p-5 sm:p-6 border-b border-[#E5D7C2] dark:border-[#493A29] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#26231F] dark:text-[#F5F1E8] flex items-center gap-2">
                <span>
                  {selectedEventId
                    ? `${currentEvent?.event_name || "Event"} Roster`
                    : "Registered Athletes Roster"}
                </span>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#F7F4EE] dark:bg-[#171614] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
                  {filteredStudents.length}
                </span>
              </h3>
              <p className="text-xs text-[#8C7C67] dark:text-[#A99A85]">
                {selectedEventId
                  ? `Athletes enrolled in this specific event`
                  : "All student athletes registered in the system"}
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7C67] pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, CRN, URN, branch..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] placeholder-[#8C7C67] focus:outline-none focus:ring-2 focus:ring-[#C99A50]/30 focus:border-[#C99A50] transition-all"
            />
          </div>
        </div>

        {/* Table Scroll Container */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#F7F4EE] dark:bg-[#171614] text-[#8C7C67] dark:text-[#A99A85] font-semibold border-b border-[#E5D7C2] dark:border-[#493A29]">
                <th className="py-3.5 px-4 w-16 text-center">S.No</th>
                <th className="py-3.5 px-4 w-28 text-center">CRN</th>
                <th className="py-3.5 px-4">Full Name</th>
                <th className="py-3.5 px-4">Course & Branch</th>
                <th className="py-3.5 px-4">URN</th>
                <th className="py-3.5 px-4 text-center">Attendance</th>
                {isFieldEvent && (
                  <>
                    <th className="py-3.5 px-3 text-center">Att. 1</th>
                    <th className="py-3.5 px-3 text-center">Att. 2</th>
                    <th className="py-3.5 px-3 text-center">Att. 3</th>
                    <th className="py-3.5 px-3 text-center">Best</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5D7C2]/60 dark:divide-[#493A29]/60">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={isFieldEvent ? 10 : 6}
                    className="py-12 text-center text-[#8C7C67] dark:text-[#A99A85]"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <AlertCircle className="w-8 h-8 text-[#8C7C67]" />
                      <p className="text-sm font-medium">No athletes found</p>
                      <p className="text-xs text-[#8C7C67]">
                        {searchQuery
                          ? "Try searching with a different keyword"
                          : "No athletes registered for this event yet"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, idx) => {
                  let eventReg = null;
                  if (selectedEventId) {
                    eventReg = student.registeredEvents?.find(
                      (r) =>
                        (r.eventId || r.event_id)?.toString() ===
                        selectedEventId?.toString()
                    );
                  }

                  const isPresent = eventReg
                    ? eventReg.status === "present"
                    : false;

                  return (
                    <tr
                      key={student._id || idx}
                      className="hover:bg-[#F7F4EE]/50 dark:hover:bg-[#292622]/40 transition-colors duration-150"
                    >
                      {/* S.No */}
                      <td className="py-3 px-4 text-center font-medium text-[#8C7C67] dark:text-[#A99A85]">
                        {idx + 1}
                      </td>

                      {/* CRN */}
                      <td className="py-3 px-4 text-center font-bold text-[#825329] dark:text-[#D6B477]">
                        {student.crn || "—"}
                      </td>

                      {/* Full Name */}
                      <td className="py-3 px-4 font-semibold text-[#26231F] dark:text-[#F5F1E8]">
                        <div className="flex items-center gap-2">
                          <span>{student.fullName}</span>
                          {student.gender && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
                              {student.gender[0]}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Course & Branch */}
                      <td className="py-3 px-4 text-[#8C7C67] dark:text-[#A99A85]">
                        {student.course && student.branch
                          ? `${student.course} - ${student.branch}`
                          : student.course || student.branch || "—"}
                      </td>

                      {/* URN */}
                      <td className="py-3 px-4 font-mono text-[#8C7C67] dark:text-[#A99A85]">
                        {student.urn || "—"}
                      </td>

                      {/* Attendance */}
                      <td className="py-3 px-4 text-center">
                        {selectedEventId ? (
                          isPresent ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
                              <CheckCircle2 className="w-3 h-3 text-[#C99A50]" />
                              Present
                            </span>
                          ) : (
                            <span className="text-[#8C7C67] text-xs">Not Marked</span>
                          )
                        ) : (
                          <span className="text-[#8C7C67] text-sm">—</span>
                        )}
                      </td>

                      {/* Field Attempts Columns */}
                      {isFieldEvent && (
                        <>
                          <td className="py-3 px-3 text-center text-[#8C7C67] font-mono text-xs">
                            —
                          </td>
                          <td className="py-3 px-3 text-center text-[#8C7C67] font-mono text-xs">
                            —
                          </td>
                          <td className="py-3 px-3 text-center text-[#8C7C67] font-mono text-xs">
                            —
                          </td>
                          <td className="py-3 px-3 text-center text-[#8C7C67] font-mono text-xs">
                            —
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-4 bg-[#F7F4EE] dark:bg-[#171614] border-t border-[#E5D7C2] dark:border-[#493A29] flex items-center justify-between text-xs text-[#8C7C67] dark:text-[#A99A85]">
          <span>
            Showing <strong className="text-[#26231F] dark:text-[#F5F1E8]">{filteredStudents.length}</strong> of{" "}
            <strong className="text-[#26231F] dark:text-[#F5F1E8]">{allStudents.length}</strong> athletes
          </span>
          <span className="flex items-center gap-1 text-[#825329] dark:text-[#D6B477] font-medium">
            <Sparkles className="w-3.5 h-3.5" /> Ready for Excel Export
          </span>
        </div>
      </div>
    </div>
  );
}
