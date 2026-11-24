import { useState, useEffect } from "react";
import { generateQr } from "../../../../common/generateOR";
import { useAuth } from "../../../../context/AuthContext";
import { useTheme } from "../../../../context/ThemeContext";
import {
  QrCode,
  X,
  Users,
  Clock,
  ShieldAlert,
  Calendar,
  MapPin,
  RefreshCw,
} from "lucide-react";

export default function CaptainTeamQRPopup({ isOpen, onClose, event }) {
  const { user } = useAuth();
  const { darkMode } = useTheme();

  const [qrDataUrl, setQrDataUrl] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAt, setGeneratedAt] = useState(Date.now());
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds

  const eventId = event?.event_id;
  const eventName = event?.event_name || "Team Tournament";
  const maxMembers = event?.max_members || 2;

  // Generate QR code with payload containing captain_username
  const generateCaptainQR = () => {
    if (!eventId || !user?.username) return;

    setIsGenerating(true);
    const now = Date.now();
    setGeneratedAt(now);
    setTimeLeft(300);

    const payload = JSON.stringify({
      event_id: eventId,
      is_team_event: true,
      type: "team-member",
      captain_username: user.username,
      generated_at: now,
    });

    generateQr(payload, {
      darkMode,
      width: 240,
      margin: 2,
    })
      .then((url) => {
        setQrDataUrl(url);
        setIsGenerating(false);
      })
      .catch((err) => {
        console.error("Failed to generate team pass QR:", err);
        setIsGenerating(false);
      });
  };

  useEffect(() => {
    if (isOpen && eventId) {
      generateCaptainQR();
    } else {
      setQrDataUrl("");
    }
  }, [isOpen, eventId]);

  // Expiry countdown timer (5 minutes)
  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, generatedAt]);

  if (!isOpen || !event) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isExpired = timeLeft === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl border border-[#D8CCBD]/80 bg-white p-6 dark:border-[#C18A49]/20 dark:bg-[#1E1B18] shadow-2xl text-center">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-[#8E8271] hover:text-[#171717] hover:bg-[#FAF7F2] dark:hover:bg-white/5 dark:hover:text-white transition-all cursor-pointer"
        >
          <X className="size-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center justify-center gap-2 mb-1">
          <div className="p-2 rounded-xl bg-[#C18A49]/15 text-[#C18A49] dark:bg-[#C18A49]/25 dark:text-[#E9C99B]">
            <Users className="size-5" />
          </div>
          <h3 className="font-['Outfit'] font-black text-xl text-[#171717] dark:text-[#F9F6F0]">
            Team Member Pass
          </h3>
        </div>
        <p className="text-xs font-medium text-[#8E8271] max-w-xs mx-auto">
          Teammates can scan this QR pass to register under your squad for{" "}
          <strong className="text-[#825329] dark:text-[#E9C99B]">{eventName}</strong>.
        </p>

        {/* QR Display */}
        <div className="relative mt-5 size-60 mx-auto flex items-center justify-center rounded-2xl border-2 border-dashed border-[#D8CCBD] bg-[#FAF7F2] dark:border-[#C18A49]/30 dark:bg-[#171513] p-3 shadow-inner">
          {isGenerating ? (
            <div className="flex flex-col items-center gap-2">
              <div className="size-8 rounded-full border-3 border-[#C18A49] border-t-transparent animate-spin" />
              <span className="text-xs font-semibold text-[#8E8271]">
                Generating Squad QR...
              </span>
            </div>
          ) : isExpired ? (
            <div className="flex flex-col items-center gap-2 text-rose-500 p-4">
              <ShieldAlert className="size-10" />
              <span className="text-xs font-bold">QR Pass Expired</span>
              <p className="text-[11px] text-[#8E8271] text-center leading-tight">
                For security, team QR passes expire after 5 minutes. Tap refresh below to issue a new one.
              </p>
            </div>
          ) : qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Team Squad QR Pass"
              className="size-full object-contain rounded-xl"
            />
          ) : (
            <span className="text-xs text-[#8E8271]">Failed to load pass</span>
          )}
        </div>

        {/* Timer / Expiry Counter */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              isExpired
                ? "bg-rose-500/15 text-rose-600 dark:bg-rose-500/25 dark:text-rose-400 border border-rose-500/30"
                : "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-500/20"
            }`}
          >
            <Clock className="size-3.5" />
            <span>
              {isExpired
                ? "Expired"
                : `Valid for ${minutes}:${seconds < 10 ? "0" : ""}${seconds}`}
            </span>
          </div>

          <button
            type="button"
            onClick={generateCaptainQR}
            className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-[#FAF7F2] text-[#825329] border border-[#D8CCBD] hover:bg-[#ECE4D8] dark:bg-white/5 dark:text-[#E9C99B] dark:border-white/10 dark:hover:bg-white/10 transition-all cursor-pointer shadow-xs"
          >
            <RefreshCw className="size-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {/* Captain Meta */}
        <div className="mt-4 pt-3 border-t border-[#D8CCBD]/40 dark:border-white/5 text-[11px] text-[#8E8271] leading-relaxed">
          <p>
            Squad Captain: <strong className="text-[#171717] dark:text-[#F9F6F0]">@{user?.username}</strong>
            {" • "}
            Max Squad Size: <strong className="text-[#171717] dark:text-[#F9F6F0]">{maxMembers} Athletes</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
