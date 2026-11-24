import {
  CalendarIcon,
  ParticipationIcon,
  TeamIcon,
  LiveScoreIcon,
  CertificateIcon,
  ArchiveIcon,
} from "./svgs";

const FEATURES = [
  {
    step: "01",
    title: "Event & League Management",
    description:
      "Comprehensive scheduling tools for GNDEC athletic meets, inter-university cups, knockout brackets, and timetable fixtures.",
    icon: CalendarIcon,
  },
  {
    step: "02",
    title: "Student Participation Records",
    description:
      "Structured records capturing student athletic attendance, trials, varsity squad selections, and tournament participation history.",
    icon: ParticipationIcon,
  },
  {
    step: "03",
    title: "Team & Roster Organization",
    description:
      "Dedicated rosters for college varsity teams and department sports clubs, managed directly by faculty coaches and student captains.",
    icon: TeamIcon,
  },
  {
    step: "04",
    title: "Live Scores & Results",
    description:
      "Real-time collegiate match updates, point tallies, leaderboards, and championship results accessible campus-wide.",
    icon: LiveScoreIcon,
  },
  {
    step: "05",
    title: "Digital Certificates & Honors",
    description:
      "Verified digital merit awards and participation certificates for college athletes, preserving sports achievements digitally.",
    icon: CertificateIcon,
  },
  {
    step: "06",
    title: "Historical Records & Archives",
    description:
      "Preserve Guru Nanak Dev Engineering College's athletic heritage with structured records of trophies, medals, and university records.",
    icon: ArchiveIcon,
  },
];

export default function PlatformFeatures() {
  return (
    <section
      id="features"
      aria-label="GNDEC Sports Platform Ecosystem"
      className="py-16 sm:py-20 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#80520E] dark:text-[#E6C66B] mb-2">
            <span aria-hidden="true">●</span>
            <span>Digital Sports Platform</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Outfit'] tracking-tight text-[#201C16] dark:text-[#F5F1E8]">
            Everything. One Arena.
          </h2>
          <p className="mt-3 text-base sm:text-lg text-[#625C50] dark:text-[#BDB6A9]">
            Events → Participation → Competition → Achievement → Record. GNDEC
            Sports unifies college athletics into an accessible digital hub.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <article
                key={feat.step}
                className="relative rounded-3xl p-7 border border-[#E7E0D4] dark:border-[#353025] bg-white dark:bg-[#1B1915] shadow-sm hover:border-[#B48730] dark:hover:border-[#B48730] hover:shadow-md group hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F5ECD5] dark:bg-[#282115] border border-[#D8C9A9] dark:border-[#685126] text-[#80520E] dark:text-[#E6C66B]">
                    <Icon className="size-6 shrink-0" />
                  </div>
                  <span className="text-xs font-bold font-mono tracking-widest text-[#756A55] dark:text-[#A49B8B]">
                    {feat.step}
                  </span>
                </div>

                <h3 className="text-xl font-bold font-['Outfit'] mb-2.5 text-[#201C16] dark:text-[#F5F1E8] group-hover:text-[#80520E] dark:group-hover:text-[#E6C66B]">
                  {feat.title}
                </h3>

                <p className="text-sm leading-relaxed text-[#625C50] dark:text-[#BDB6A9]">
                  {feat.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
