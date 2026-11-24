/**
 * @fileoverview ProfilePhotoManager Component
 *
 * Manages mutually exclusive profile photo UI states:
 * - State A (View Mode): Display existing photo or clean "No Photo" avatar + corner verified badge + pencil edit button.
 * - State B (Existing Photo in Edit Mode): Display existing photo + hover/touch "Change" overlay + top-right remove (X) button.
 * - State C (No Photo in Edit Mode): Clean, centered upload placeholder button with camera icon, "Upload Photo" title, and format specs.
 *
 * Prevents any overlapping text/icons between empty state and upload controls.
 * Maintains stable dimensions and zero layout shifts across all viewports.
 */

import {
  CameraIcon,
  CheckIcon,
  CloseIcon,
  PencilIcon,
} from "../../../../icons/common/ActionIcons";
import { CheckCircleIcon } from "../../../../icons/common/ActionIcons";

export default function ProfilePhotoManager({
  isEditing,
  previewUrl,
  photoError,
  darkMode,
  hasExistingProfile,
  onPhotoChange,
  onRemovePhoto,
  onEnterEdit,
}) {
  return (
    <div className="flex flex-col items-center justify-center shrink-0 self-center">
      {/* Hidden File Input for Image Selection */}
      <input
        id="athlete_photo_input"
        type="file"
        onChange={onPhotoChange}
        accept=".png, .jpg, .jpeg"
        className="hidden"
      />

      {/* Stable 1:1 Image Frame across all viewports and modes */}
      <div className="relative w-28 h-28 xs:w-32 xs:h-32 sm:w-32 sm:h-32 lg:w-32 lg:h-32 shrink-0">
        {/* ================= STATE C: NO PHOTO IN EDIT MODE ================= */}
        {isEditing && !previewUrl ? (
          <label
            htmlFor="athlete_photo_input"
            aria-label="Upload athlete profile photo"
            className={`w-full h-full rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-none select-none text-center p-2 group shadow-sm ${
              photoError
                ? "border-rose-500 bg-rose-500/10 text-rose-500"
                : darkMode
                  ? "border-[#C18A49]/40 bg-[#1E1B18] hover:border-[#E9C99B] text-[#E9C99B]"
                  : "border-[#C18A49]/50 bg-white/70 hover:border-[#C18A49] text-[#292522]"
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#C18A49]/15 flex items-center justify-center mb-1.5 group-hover:scale-105 transition-transform">
              <CameraIcon
                className={`w-4.5 h-4.5 ${
                  photoError
                    ? "text-rose-500"
                    : "text-[#C18A49] dark:text-[#E9C99B]"
                }`}
              />
            </div>
            <span
              className={`text-xs font-black tracking-tight ${
                photoError
                  ? "text-rose-500"
                  : "text-[#171717] dark:text-[#F9F6F0]"
              }`}
            >
              Upload Photo
            </span>
            <span className="text-[9px] font-medium text-[#8E8271] mt-0.5 leading-none">
              JPG or PNG (max 1MB)
            </span>
          </label>
        ) : (
          /* ================= STATE A & B: PHOTO EXISTS OR VIEW MODE ================= */
          <div className="w-full h-full rounded-2xl overflow-hidden border-2 border-[#C18A49]/40 ring-4 ring-[#C18A49]/15 shadow-md flex items-center justify-center bg-[#292522]/30 relative">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Athlete Profile"
                className="w-full h-full object-cover object-center"
              />
            ) : (
              /* State A Fallback: No Photo in View Mode */
              <div className="flex flex-col items-center justify-center text-[#8E8271] select-none">
                <CameraIcon className="w-8 h-8 opacity-40 mb-1" />
                <span className="text-[10px] font-bold tracking-wider">
                  NO PHOTO
                </span>
              </div>
            )}

            {/* STATE B (Edit Mode with Photo): Change Photo Overlay on Hover/Touch */}
            {isEditing && previewUrl && (
              <label
                htmlFor="athlete_photo_input"
                aria-label="Change athlete profile photo"
                className="absolute inset-0 bg-black/60 hover:bg-black/75 flex flex-col items-center justify-center cursor-pointer transition-opacity text-white opacity-80 hover:opacity-100 z-10 select-none"
              >
                <CameraIcon className="w-6 h-6 text-white mb-1 drop-shadow-sm" />
                <span className="text-[10px] font-extrabold tracking-wider text-white">
                  CHANGE
                </span>
              </label>
            )}
          </div>
        )}

        {/* View Mode: Edit Profile Pencil Overlay (Top-Right) */}
        {!isEditing && hasExistingProfile && (
          <button
            type="button"
            onClick={onEnterEdit}
            aria-label="Edit Profile"
            title="Edit Profile"
            className={`absolute -top-2 -right-2 w-10.5 h-10.5 rounded-xl border flex items-center justify-center cursor-pointer transition-none active:scale-95 z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C18A49] shadow-md ${
              darkMode
                ? "bg-[#292522] border-[#C18A49]/40 text-[#E9C99B] hover:bg-[#332B25] hover:border-[#C18A49]/70"
                : "bg-[#F9F6F0] border-[#D8CCBD] text-[#292522] hover:bg-white hover:border-[#C18A49]"
            }`}
          >
            <PencilIcon className="w-4 h-4 text-[#C18A49] dark:text-[#E9C99B]" />
          </button>
        )}

        {/* Edit Mode: Remove Photo Overlay Button (Top-Right) */}
        {isEditing && previewUrl && (
          <button
            type="button"
            onClick={onRemovePhoto}
            title="Remove Photo"
            aria-label="Remove Photo"
            className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg shadow-rose-950/40 border-2 border-white dark:border-[#201F1D] cursor-pointer z-20 transition-transform active:scale-95"
          >
            <CloseIcon className="w-4 h-4 text-white" />
          </button>
        )}

        {/* Bottom-Right Verified Indicator Badge Overlay (When Photo is Present) */}
        {previewUrl && (
          <div
            className="absolute -bottom-1 -right-1 w-6.5 h-6.5 rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 border-2 border-white dark:border-[#201F1D] flex items-center justify-center shadow-[0_0_12px_rgba(16,185,129,0.4)] z-20"
            title="Verified Photo"
          >
            <CheckIcon className="w-3.5 h-3.5 text-white" />
          </div>
        )}
      </div>

      {/* Status Badge & Helper/Error Container (Fixed minimum height to prevent any layout shift) */}
      <div className="flex flex-col items-center mt-2.5 min-h-11 justify-start relative">
        {isEditing ? (
          <>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold border ${
                previewUrl
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.15)]"
                  : photoError
                    ? "bg-rose-500/10 text-rose-500 border-rose-500/30"
                    : "bg-[#825329]/15 text-[#825329] dark:text-[#D6B477] border-[#825329]/30"
              }`}
            >
              {previewUrl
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
          </>
        ) : (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold border bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 select-none flex items-center gap-1 shadow-[0_0_12px_rgba(16,185,129,0.15)]">
            <CheckCircleIcon className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
            <span>Verified Photo</span>
          </span>
        )}
      </div>
    </div>
  );
}
