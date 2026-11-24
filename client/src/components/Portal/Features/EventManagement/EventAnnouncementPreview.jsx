import { useState } from "react";
import {
  SparklesIcon,
  SpinnerIcon,
  RotateIcon,
  CopyIcon,
  CheckMiniIcon,
  EditIcon,
  AlertCircleIcon,
} from "../../../../icons/Portal/EventsIcons";

export default function EventAnnouncementPreview({
  announcement,
  setAnnouncement,
  isGenerating,
  error,
  onGenerate,
  onRegenerate,
  hasGenerated,
  isFormDirtySinceGen,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Distinguish missing-details validation error from genuine API/network failure
  const isValidationMissingDetails =
    Boolean(error) &&
    (error.toLowerCase().includes("please enter the event name") ||
      error.toLowerCase().includes("please fill in event name") ||
      error.toLowerCase().includes("missing event details") ||
      error.toLowerCase().includes("required"));

  const handleCopy = async () => {
    if (!announcement) return;
    try {
      await navigator.clipboard.writeText(announcement);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy announcement:", err);
    }
  };

  return (
    <div className="w-full h-full min-h-125 sm:min-h-0 rounded-2xl p-4 sm:p-5 border bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] shadow-xs flex flex-col justify-between">
      {/* 1. Header with Badge & Actions */}
      <div className="flex items-center justify-between pb-2.5 border-b border-[#E5D7C2]/60 dark:border-[#493A29]/60 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg flex items-center justify-center bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
            <SparklesIcon className="w-3 h-3" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold font-['Outfit'] text-[#26231F] dark:text-[#F5F1E8]">
              Announcement Preview
            </h3>
            <span className="text-[9px] font-semibold tracking-wide uppercase text-[#8C7C67] dark:text-[#A99A85]">
              AI-Powered Broadcast
            </span>
          </div>
        </div>

        {hasGenerated && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isGenerating}
              title="Regenerate announcement with current form details"
              className="h-7 px-2.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1 bg-[#F7F5F0] dark:bg-[#292622] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] hover:bg-[#F2EBDD] dark:hover:bg-[#332E27] cursor-pointer disabled:opacity-50 transition-colors"
            >
              <RotateIcon
                className={`w-3 h-3 ${isGenerating ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Regenerate</span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Sync Warning Notice */}
      {isFormDirtySinceGen && hasGenerated && !isGenerating && (
        <div className="mt-2.5 p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] flex items-center gap-1.5 shrink-0">
          <AlertCircleIcon className="w-3.5 h-3.5 shrink-0 text-amber-500" />
          <span>Event details changed. Regenerate to sync.</span>
        </div>
      )}

      {/* 3. Main Content Area */}
      <div className="flex-1 flex flex-col justify-center py-3 min-h-0">
        {/* STATE A: Initial */}
        {!hasGenerated && !isGenerating && !error && (
          <div className="text-center py-4 px-2 flex flex-col items-center justify-center my-auto">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-2.5 bg-linear-to-br from-[#F2EBDD] to-[#E5D7C2]/40 dark:from-[#292622] dark:to-[#1E1B18] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29] shadow-xs">
              <SparklesIcon className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold font-['Outfit'] text-[#26231F] dark:text-[#F5F1E8]">
              Ready-to-Share Announcement
            </h4>
            <p className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] mt-1 max-w-xs leading-relaxed">
              Configure event details on the left, then click below to generate
              an AI circular.
            </p>
            <button
              type="button"
              onClick={onGenerate}
              className="mt-4 h-9 px-4 rounded-xl font-bold text-xs bg-linear-to-r from-[#C99A50] to-[#D6B477] text-[#201F1D] hover:brightness-105 active:scale-98 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <SparklesIcon className="w-3.5 h-3.5" />
              <span>Generate Announcement</span>
            </button>
          </div>
        )}

        {/* STATE B: Generating */}
        {isGenerating && (
          <div className="py-4 space-y-3 my-auto">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#825329] dark:text-[#D6B477] mb-1">
              <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />
              <span>Crafting your event announcement...</span>
            </div>
            <div className="space-y-2 animate-pulse max-w-sm mx-auto">
              <div className="h-3.5 bg-[#E5D7C2]/60 dark:bg-[#493A29]/60 rounded-md w-3/4 mx-auto" />
              <div className="h-3 bg-[#E5D7C2]/40 dark:bg-[#493A29]/40 rounded-md w-5/6 mx-auto" />
              <div className="h-3 bg-[#E5D7C2]/40 dark:bg-[#493A29]/40 rounded-md w-4/5 mx-auto" />
              <div className="h-16 bg-[#E5D7C2]/30 dark:bg-[#493A29]/30 rounded-xl mt-3" />
            </div>
          </div>
        )}

        {/* STATE C: Error */}
        {error && !isGenerating && (
          <div
            role="alert"
            className="w-full max-w-sm mx-auto px-4 py-5 text-center flex flex-col items-center justify-center gap-2.5 my-auto"
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-rose-500/10 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20 dark:border-rose-500/30 shadow-xs">
              <AlertCircleIcon className="w-5 h-5" />
            </div>

            <div>
              <h4 className="text-sm font-bold font-['Outfit'] text-rose-600 dark:text-rose-400">
                {isValidationMissingDetails
                  ? "Missing Event Details"
                  : "Generation Failed"}
              </h4>
              <p className="text-[11px] text-[#8C7C67] dark:text-[#A99A85] mt-1 max-w-xs leading-relaxed">
                {error}
              </p>
            </div>

            {!isValidationMissingDetails && (
              <button
                type="button"
                onClick={onGenerate}
                className="mt-1 h-7.5 px-3.5 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 active:scale-98 cursor-pointer transition-all shadow-xs"
              >
                Retry Generation
              </button>
            )}
          </div>
        )}

        {/* STATE D: Generated Announcement Card */}
        {hasGenerated && !isGenerating && !error && (
          <div className="flex-1 min-h-0 flex flex-col my-1">
            <div className="h-95 sm:h-auto sm:flex-1 min-h-0 rounded-xl border bg-[#F7F5F0]/80 dark:bg-[#1A1917]/80 border-[#E5D7C2]/70 dark:border-[#493A29]/70 p-4 overflow-y-auto flex flex-col justify-center">
              {isEditing ? (
                <textarea
                  id="announcement_preview_edit"
                  name="announcement_preview_edit"
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  className="w-full h-full text-xs sm:text-sm font-sans leading-relaxed text-[#26231F] dark:text-[#F5F1E8] bg-transparent outline-none resize-none border-b border-[#C99A50]/40 pb-2 focus:border-[#C99A50]"
                  placeholder="Edit announcement content..."
                />
              ) : (
                <div className="text-xs sm:text-sm font-sans leading-relaxed text-[#26231F] dark:text-[#F5F1E8] whitespace-pre-line select-text my-auto">
                  {announcement}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. Footer Actions */}
      {hasGenerated && !isGenerating && !error && (
        <div className="pt-2.5 border-t border-[#E5D7C2]/60 dark:border-[#493A29]/60 flex items-center justify-end gap-2 text-xs shrink-0">
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="w-24 h-8 px-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 bg-[#F7F5F0] dark:bg-[#292622] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] hover:bg-[#F2EBDD] dark:hover:bg-[#332E27] cursor-pointer transition-colors"
          >
            <EditIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{isEditing ? "Save" : "Edit"}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="w-24 h-8 px-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 bg-[#F7F5F0] dark:bg-[#292622] border-[#E5D7C2] dark:border-[#493A29] text-[#26231F] dark:text-[#F5F1E8] hover:bg-[#F2EBDD] dark:hover:bg-[#332E27] cursor-pointer transition-colors"
          >
            {copied ? (
              <>
                <CheckMiniIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  Copied!
                </span>
              </>
            ) : (
              <>
                <CopyIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
