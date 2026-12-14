import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import axios from "axios";
import { useAuth } from "../../../../context/AuthContext";
import { appToast } from "../../../../common/AppToast";
import {
  PlusCircleIcon,
  SpinnerIcon,
  SparklesIcon,
} from "../../../../icons/Portal/EventsIcons";
import EventFormSections from "./EventFormSections";
import EventAnnouncementPreview from "./EventAnnouncementPreview";

const API_URL = import.meta.env.VITE_API_URL;

export default function CreateEvent() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    // defaultValues: {
    //   event_name: "Open Badminton Doubles Championship",
    //   description:
    //     "Team-based badminton doubles competition open to both male and female students. Maximum 4 teams with 2 members per team. Same-gender and mixed-gender teams are permitted. Matches will follow a knockout format, with positions awarded to the top 3 teams.",

    //   event_type: "team",
    //   max_teams: 2,
    //   max_members: 3,
    //   event_level: "Institute Level",
    //   event_date: "2026-12-21",
    //   event_time: "11:30",
    //   venue: "GNDEC Badminton Court",
    //   category: "Both",
    // },
  });

  const selectedEventType = useWatch({ control, name: "event_type" });

  // 2. Separate State for AI Announcement Workspace
  const [announcement, setAnnouncement] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [announcementError, setAnnouncementError] = useState("");
  const [hasGenerated, setHasGenerated] = useState(false);
  const [isFormDirtySinceGen, setIsFormDirtySinceGen] = useState(false);

  // Auto-dismiss announcement errors after 10 seconds to restore preview workspace
  useEffect(() => {
    if (!announcementError) return;

    const timer = setTimeout(() => {
      setAnnouncementError("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [announcementError]);

  // Track snapshot of form values used when generating announcement
  const generatedSnapshotRef = useRef(null);

  // Helper to format payload consistently
  const buildPayloadFromData = (data) => {
    return {
      event_name: data.event_name?.trim(),
      description: data.description?.trim(),
      event_level: data.event_level,
      event_date: data.event_date,
      event_time: data.event_time,
      venue: data.venue?.trim(),
      category: data.category,
      event_type:
        data.event_type === "team"
          ? {
              type: "team",
              max_teams: Number(data.max_teams),
              max_members: Number(data.max_members),
            }
          : {
              type: "individual",
              max_participants:
                data.max_participants !== "" &&
                data.max_participants !== undefined &&
                data.max_participants !== null &&
                Number(data.max_participants) > 0
                  ? Number(data.max_participants)
                  : null,
            },
    };
  };

  // 3. Step 1: AI Announcement Preview Generation
  const handleGenerateAnnouncement = async () => {
    // Collect and validate current form state
    const currentValues = getValues();
    if (
      !currentValues.event_name?.trim() ||
      !currentValues.event_date ||
      !currentValues.event_time ||
      !currentValues.venue?.trim()
    ) {
      setAnnouncementError(
        "Please enter the event name, date, time, and venue to generate an announcement.",
      );
      return;
    }

    try {
      setIsGenerating(true);
      setAnnouncementError("");

      const payload = buildPayloadFromData(currentValues);

      const response = await axios.post(
        `${API_URL}/teacher/generate-event-announcement`,
        payload,
        { withCredentials: true },
      );

      const generatedText = response.data?.data?.announcement;
      setAnnouncement(generatedText || "");
      setHasGenerated(true);
      setIsFormDirtySinceGen(false);
      generatedSnapshotRef.current = JSON.stringify(payload);
    } catch (err) {
      console.error("Failed to generate announcement preview:", err);
      setAnnouncementError(
        err.response?.data?.message ||
          "Failed to generate AI announcement preview. Please retry.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // 4. Step 2: Final Event Creation with Teacher-Approved Announcement
  const onSubmit = async (data) => {
    // Rule: Require teacher to generate/approve announcement first
    if (!hasGenerated || !announcement?.trim()) {
      appToast.warning(
        "Please generate and review the AI event announcement preview before creating the event.",
      );
      return;
    }

    try {
      const payload = {
        ...buildPayloadFromData(data),
        announcement: announcement.trim(), // Approved teacher-edited text
      };

      await axios.post(`${API_URL}/teacher/create-event`, payload, {
        withCredentials: true,
      });

      appToast.success(`Event "${data.event_name}" successfully published!`);

      // Navigate to /portal/events
      setTimeout(() => {
        navigate("/portal/events");
      }, 1200);
    } catch (err) {
      console.error("Event creation failed:", err);
      appToast.error(
        err.response?.data?.message ||
          "Failed to publish event. Please check inputs and try again.",
      );
    }
  };

  return (
    <div className="w-full pb-6 space-y-4 max-w-7xl mx-auto">
      {/* 1. Compact Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#E5D7C2]/60 dark:border-[#493A29]/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black font-['Outfit'] tracking-tight text-[#26231F] dark:text-[#F5F1E8]">
              Create New Event
            </h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F2EBDD] dark:bg-[#292622] text-[#825329] dark:text-[#D6B477] border border-[#E5D7C2] dark:border-[#493A29]">
              <SparklesIcon className="w-3 h-3" />
              <span>AI Assisted</span>
            </span>
          </div>
          <p className="text-xs text-[#8C7C67] dark:text-[#A99A85] mt-0.5">
            {user?.role === "manager"
              ? "Configure athletic event parameters and generate official broadcast notices."
              : "Set up your event and prepare a ready-to-share announcement for participants."}
          </p>
        </div>
      </div>

      {/* 2. Responsive Two-Column Workspace Layout (Fits within 100vh) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Event Details Form */}
        <div className="lg:col-span-7 xl:col-span-7 flex flex-col">
          <div className="w-full rounded-2xl p-5 border bg-white dark:bg-[#201F1D] border-[#E5D7C2] dark:border-[#493A29] shadow-xs flex-1 flex flex-col justify-between">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4 flex-1 flex flex-col justify-between"
            >
              <EventFormSections
                register={register}
                control={control}
                setValue={setValue}
                errors={errors}
                selectedEventType={selectedEventType}
              />

              {/* Submit Action */}
              <div className="pt-2 border-t border-[#E5D7C2]/60 dark:border-[#493A29]/60">
                <button
                  type="submit"
                  disabled={isSubmitting || !hasGenerated}
                  className="w-full h-10 px-5 rounded-xl font-bold text-xs tracking-wide bg-linear-to-r from-[#C99A50] to-[#D6B477] text-[#201F1D] hover:brightness-105 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <SpinnerIcon className="w-3.5 h-3.5 animate-spin" />
                      <span>Publishing Event...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircleIcon className="w-3.5 h-3.5" />
                      <span>Publish Event & Broadcast</span>
                    </>
                  )}
                </button>
                {!hasGenerated && (
                  <p className="text-[10px] text-center text-[#8C7C67] dark:text-[#A99A85] mt-1">
                    Generate the AI announcement preview on the right before
                    publishing.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: AI Announcement Preview */}
        <div className="lg:col-span-5 xl:col-span-5 flex flex-col">
          <EventAnnouncementPreview
            announcement={announcement}
            setAnnouncement={setAnnouncement}
            isGenerating={isGenerating}
            error={announcementError}
            onGenerate={handleGenerateAnnouncement}
            onRegenerate={handleGenerateAnnouncement}
            hasGenerated={hasGenerated}
            isFormDirtySinceGen={isFormDirtySinceGen}
          />
        </div>
      </div>
    </div>
  );
}
