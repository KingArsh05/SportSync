import { useInView, useCountUp } from "./animations/landingAnimations";
import { MedalIcon, MatchIcon, AthleticsIcon, TrophyIcon } from "./svgs";

const STATS = [
  {
    id: "sports",
    label: "Active Sports",
    value: 24,
    suffix: "+",
    icon: MedalIcon,
  },
  {
    id: "matches",
    label: "Annual Matches",
    value: 140,
    suffix: "+",
    icon: MatchIcon,
  },
  {
    id: "athletes",
    label: "Student Athletes",
    value: 3500,
    suffix: "+",
    icon: AthleticsIcon,
  },
  {
    id: "championships",
    label: "Championship Titles",
    value: 48,
    suffix: "+",
    icon: TrophyIcon,
  },
];

function StatItem({ label, value, suffix = "", icon: Icon, trigger }) {
  const count = useCountUp(value, 2200, trigger);

  return (
    <div className="flex flex-col items-center text-center p-4 sm:p-6">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F5ECD5] dark:bg-[#282115] text-[#80520E] dark:text-[#E6C66B] mb-3 shadow-xs">
        <Icon className="size-6 shrink-0" />
      </div>
      <div className="text-3xl sm:text-4xl lg:text-5xl font-black font-['Space_Grotesk'] tracking-tight text-[#201C16] dark:text-[#F5F1E8]">
        <span className="bg-linear-to-r from-[#80520E] via-[#A47724] to-[#D4AF37] dark:from-[#E6C66B] dark:via-[#F5D984] dark:to-[#D4AF37] bg-clip-text text-transparent">
          {count}
        </span>
        <span className="text-[#80520E] dark:text-[#E6C66B]">{suffix}</span>
      </div>
      <p className="text-xs sm:text-sm font-bold uppercase tracking-wider mt-2 text-[#756A55] dark:text-[#A49B8B]">
        {label}
      </p>
    </div>
  );
}

export default function StatsSection() {
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true });

  return (
    <section ref={ref} className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-8 sm:p-12 border border-[#E7E0D4] dark:border-[#353025] bg-white dark:bg-[#1B1915] shadow-sm backdrop-blur-xl relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-1/4 w-96 h-48 rounded-full blur-[90px] bg-[#D4AF37]/10 dark:bg-[#D4AF37]/5"
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y lg:divide-y-0 lg:divide-x divide-[#E7E0D4] dark:divide-[#353025]">
            {STATS.map((m) => (
              <StatItem
                key={m.id}
                label={m.label}
                value={m.value}
                suffix={m.suffix}
                icon={m.icon}
                trigger={inView}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
