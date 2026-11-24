import { useState, useEffect } from "react";
import axios from "axios";
import { useTheme } from "../../../../context/ThemeContext";
import { useAuth } from "../../../../context/AuthContext";
import { LoadingExperience } from "../../../../common/loading";
import {
  Trophy,
  Award,
  Download,
  Eye,
  X,
  FileCheck2,
  Calendar,
  Sparkles,
  ShieldAlert,
  RotateCcw,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;

export default function Certificates() {
  const { darkMode } = useTheme();
  const { user } = useAuth();
  const isManager = user?.role === "manager";

  const [loading, setLoading] = useState(true);
  const [certificates, setCertificates] = useState([]);
  const [downloading, setDownloading] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [activeCert, setActiveCert] = useState(null);

  const fetchCertificates = async () => {
    setLoading(true);
    try {
      const { data: response } = await axios.get(
        `${API_URL}/user/certificates`,
        { withCredentials: true }
      );
      if (response?.data) {
        setCertificates(response.data.certificates || []);
      }
    } catch (err) {
      console.error("Failed to fetch certificates:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, []);

  const handleDownload = async (cert, type) => {
    const downloadId = `${cert.eventId}-${type}`;
    setDownloading(downloadId);

    try {
      const response = await axios.get(
        `${API_URL}/user/certificate/download/${cert.eventId}/${type}`,
        {
          withCredentials: true,
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Certificate_${cert.eventName?.replace(/\s+/g, "_")}_${type}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download certificate:", err);
      alert(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to download certificate"
      );
    } finally {
      setDownloading(null);
    }
  };

  const handlePreview = async (cert, type) => {
    const previewId = `${cert.eventId}-${type}`;
    setPreviewLoading(previewId);
    setActiveCert({ ...cert, type });

    try {
      const response = await axios.get(
        `${API_URL}/manager/certificate/preview/${cert.eventId}/${type}`,
        {
          withCredentials: true,
          responseType: "blob",
        }
      );

      const url = URL.createObjectURL(response.data);
      setPreviewUrl(url);
    } catch (err) {
      console.error("Failed to generate preview:", err);
      alert(
        err?.response?.data?.message ||
          "Failed to generate certificate preview"
      );
    } finally {
      setPreviewLoading(null);
    }
  };

  const closePreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setActiveCert(null);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <LoadingExperience message="Fetching your earned certificates & verifying attendance..." />
      </div>
    );
  }

  // Filter into winner and participation certificates
  const winnerCerts = certificates.filter((c) => c.type === "winner");
  const participationCerts = certificates.filter(
    (c) => c.type === "participation"
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in font-sans">
      {/* ── 1. Page Header (SportSync Warm Editorial Theme) ── */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-[#F7F4EE] dark:bg-[#1E1B18] border border-[#E5D7C2] dark:border-[#493A29] shadow-sm transition-all duration-200">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#F2EBDD] dark:bg-[#292622] border border-[#E5D7C2] dark:border-[#493A29] flex items-center justify-center shrink-0 text-[#825329] dark:text-[#D6B477] shadow-sm">
              <FileCheck2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#26231F] dark:text-[#F5F1E8]">
                  Official Certificates
                </h1>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
                  Institutional Record
                </span>
              </div>
              <p className="mt-1 text-sm text-[#8C7C67] dark:text-[#A99A85] max-w-2xl">
                Dynamic participation and merit certificates generated automatically for events where attendance is marked present.
              </p>
            </div>
          </div>

          {/* Stats Badges */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-4 px-4 py-2.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#201F1D] border border-[#E5D7C2] dark:border-[#493A29] shadow-xs text-center">
              <div>
                <span className="block text-lg font-bold text-[#825329] dark:text-[#D6B477]">
                  {winnerCerts.length}
                </span>
                <span className="text-[10px] uppercase font-semibold text-[#8C7C67] dark:text-[#A99A85]">
                  Podiums
                </span>
              </div>
              <div className="w-px h-7 bg-[#E5D7C2] dark:bg-[#493A29]" />
              <div>
                <span className="block text-lg font-bold text-[#26231F] dark:text-[#F5F1E8]">
                  {certificates.length}
                </span>
                <span className="text-[10px] uppercase font-semibold text-[#8C7C67] dark:text-[#A99A85]">
                  Total
                </span>
              </div>
            </div>

            <button
              onClick={fetchCertificates}
              className="p-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#201F1D] hover:bg-[#F2EBDD] dark:hover:bg-[#292622] border border-[#E5D7C2] dark:border-[#493A29] text-[#825329] dark:text-[#D6B477] transition-all cursor-pointer shadow-sm"
              title="Refresh Certificates"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Subtle ambient glow */}
        <div className="absolute -top-16 -right-16 w-44 h-44 bg-[#C99A50]/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* ── 2. Empty State ── */}
      {certificates.length === 0 ? (
        <div className="rounded-3xl p-12 bg-[#FFFFFF] dark:bg-[#201F1D] border border-[#E5D7C2] dark:border-[#493A29] text-center max-w-xl mx-auto shadow-sm">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-[#F7F4EE] dark:bg-[#171614] border border-[#E5D7C2] dark:border-[#493A29] flex items-center justify-center text-[#8C7C67]">
            <Award className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-[#26231F] dark:text-[#F5F1E8] mb-2">
            No Certificates Available Yet
          </h3>
          <p className="text-sm text-[#8C7C67] dark:text-[#A99A85] mb-6">
            Certificates appear here automatically once your attendance is scanned and marked present at the athletic ground.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
            <Sparkles className="w-4 h-4" />
            <span>Participate in scheduled events to earn certificates</span>
          </div>
        </div>
      ) : (
        <>
          {/* ── 3. Winner / Merit Certificates ── */}
          {winnerCerts.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5D7C2] dark:border-[#493A29]">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#C99A50] text-[#171614] flex items-center justify-center shadow-xs">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <h2 className="font-['Outfit'] font-bold text-lg text-[#26231F] dark:text-[#F5F1E8]">
                    Merit & Winner Certificates
                  </h2>
                </div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477]">
                  {winnerCerts.length} Awards
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {winnerCerts.map((cert) => {
                  const posText =
                    cert.position === 1
                      ? "1st Place"
                      : cert.position === 2
                      ? "2nd Place"
                      : "3rd Place";

                  return (
                    <div
                      key={`winner-${cert.eventId}`}
                      className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-[#F7F4EE] to-[#ECE4D8] dark:from-[#292622] dark:to-[#1E1B18] border-2 border-[#C99A50]/60 shadow-md flex flex-col justify-between group hover:shadow-lg transition-all"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#C99A50] text-[#171614] flex items-center justify-center shadow-sm">
                          <Trophy className="w-6 h-6" />
                        </div>
                        <span className="px-3 py-1 rounded-xl text-xs font-bold bg-[#C99A50] text-[#171614] shadow-xs">
                          {posText}
                        </span>
                      </div>

                      <div className="space-y-2 mb-6">
                        <h3 className="font-['Outfit'] font-bold text-lg text-[#26231F] dark:text-[#F5F1E8]">
                          {cert.eventName}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-[#8C7C67] dark:text-[#A99A85]">
                          <span>{cert.eventType}</span>
                          <span>•</span>
                          <span>{cert.category}</span>
                          <span>•</span>
                          <span>{cert.eventLevel}</span>
                        </div>
                        <div className="text-[11px] font-mono text-[#825329] dark:text-[#D6B477] pt-1">
                          Serial: SS-{new Date().getFullYear()}-{String(cert.certificateSerialNumber || 1).padStart(5, "0")}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-3 pt-4 border-t border-[#E5D7C2] dark:border-[#493A29]">
                        {isManager && (
                          <button
                            onClick={() => handlePreview(cert, "winner")}
                            disabled={previewLoading === `${cert.eventId}-winner`}
                            className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold border border-[#E5D7C2] bg-white text-[#26231F] hover:bg-[#F2EBDD] dark:border-[#493A29] dark:bg-[#171614] dark:text-[#F5F1E8] dark:hover:bg-[#201F1D] flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleDownload(cert, "winner")}
                          disabled={downloading === `${cert.eventId}-winner`}
                          className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold bg-[#C99A50] text-[#171614] hover:bg-[#D6B477] flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{downloading === `${cert.eventId}-winner` ? "Downloading..." : "Download PDF"}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── 4. Participation Certificates ── */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E5D7C2] dark:border-[#493A29]">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#825329] text-white flex items-center justify-center shadow-xs">
                  <Award className="w-4 h-4" />
                </div>
                <h2 className="font-['Outfit'] font-bold text-lg text-[#26231F] dark:text-[#F5F1E8]">
                  Participation Certificates
                </h2>
              </div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477]">
                {participationCerts.length} Certificates
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {participationCerts.map((cert) => (
                <div
                  key={`part-${cert.eventId}`}
                  className="rounded-3xl p-6 bg-white dark:bg-[#201F1D] border border-[#E5D7C2] dark:border-[#493A29] shadow-sm flex flex-col justify-between hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] flex items-center justify-center">
                      <Award className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-xl text-xs font-semibold bg-[#F7F4EE] dark:bg-[#171614] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
                      Participation
                    </span>
                  </div>

                  <div className="space-y-2 mb-6">
                    <h3 className="font-['Outfit'] font-bold text-base text-[#26231F] dark:text-[#F5F1E8]">
                      {cert.eventName}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#8C7C67] dark:text-[#A99A85]">
                      <span>{cert.eventType}</span>
                      <span>•</span>
                      <span>{cert.category}</span>
                      <span>•</span>
                      <span>{cert.eventLevel}</span>
                    </div>
                    <div className="text-[11px] font-mono text-[#8C7C67] dark:text-[#A99A85] pt-1">
                      Serial: SS-{new Date().getFullYear()}-{String(cert.certificateSerialNumber || 1).padStart(5, "0")}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 pt-4 border-t border-[#E5D7C2]/70 dark:border-[#493A29]/70">
                    {isManager && (
                      <button
                        onClick={() => handlePreview(cert, "participation")}
                        disabled={previewLoading === `${cert.eventId}-participation`}
                        className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold border border-[#E5D7C2] bg-[#F7F4EE] text-[#26231F] hover:bg-[#F2EBDD] dark:border-[#493A29] dark:bg-[#171614] dark:text-[#F5F1E8] dark:hover:bg-[#292622] flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleDownload(cert, "participation")}
                      disabled={downloading === `${cert.eventId}-participation`}
                      className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold bg-[#825329] text-white hover:bg-[#6e4420] dark:bg-[#C99A50] dark:text-[#171614] dark:hover:bg-[#D6B477] flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{downloading === `${cert.eventId}-participation` ? "Downloading..." : "Download PDF"}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── 5. High-Fidelity PDF Preview Modal (Manager Only) ── */}
      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closePreview}
          />

          <div className="relative w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl bg-white dark:bg-[#201F1D] border border-[#E5D7C2] dark:border-[#493A29] z-10 flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5D7C2] dark:border-[#493A29] bg-[#F7F4EE] dark:bg-[#1E1B18]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#C99A50] text-[#171614] flex items-center justify-center shadow-xs">
                  {activeCert?.type === "winner" ? (
                    <Trophy className="w-5 h-5" />
                  ) : (
                    <Award className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#26231F] dark:text-[#F5F1E8]">
                    {activeCert?.eventName}
                  </h3>
                  <p className="text-xs text-[#8C7C67] dark:text-[#A99A85]">
                    {activeCert?.type === "winner" ? "Merit Certificate" : "Participation Certificate"} • High-Fidelity PDF Preview
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleDownload(activeCert, activeCert?.type)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#C99A50] text-[#171614] hover:bg-[#D6B477] transition-all cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>

                <button
                  onClick={closePreview}
                  className="w-9 h-9 rounded-xl flex items-center justify-center bg-[#FFFFFF] dark:bg-[#201F1D] border border-[#E5D7C2] dark:border-[#493A29] text-[#8C7C67] hover:text-[#26231F] dark:hover:text-white transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Preview Embed Area */}
            <div className="p-4 sm:p-6 bg-[#F2EBDD]/40 dark:bg-[#171614] overflow-y-auto max-h-[75vh]">
              <div className="w-full max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-xl border border-[#E5D7C2] dark:border-[#493A29] bg-white">
                <embed
                  src={`${previewUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                  type="application/pdf"
                  className="w-full aspect-[1.414/1] min-h-[450px]"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
