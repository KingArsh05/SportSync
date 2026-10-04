import { useTheme } from "../../context/ThemeContext";
import { useInView, useCountUp } from "./animations/landingAnimations";

function StatItem({ label, value, suffix = "", icon, trigger }) {
  const { darkMode } = useTheme();
  const count = useCountUp(value, 2200, trigger);

  return (
    <div className="flex flex-col items-center text-center p-4 sm:p-6">
      <div className="text-3xl mb-3">{icon}</div>
      <div
        className={`text-3xl sm:text-4xl lg:text-5xl font-black font-['Space_Grotesk'] tracking-tight ${
          darkMode ? "text-white" : "text-slate-900"
        }`}
      >
        <span className="bg-linear-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          {count}
        </span>
        <span className="text-cyan-400">{suffix}</span>
      </div>
      <p
        className={`text-xs sm:text-sm font-bold uppercase tracking-wider mt-2 ${
          darkMode ? "text-slate-400" : "text-slate-600"
        }`}
      >
        {label}
      </p>
    </div>
  );
}

export default function StatsSection({ stats }) {
  const { darkMode } = useTheme();
  const [ref, inView] = useInView({ threshold: 0.2, triggerOnce: true });

  const metrics = stats || [
    { label: "Active Sports", value: 24, suffix: "+", icon: "🏅" },
    { label: "Annual Matches", value: 140, suffix: "+", icon: "⚔️" },
    { label: "Student Athletes", value: 3500, suffix: "+", icon: "🏃" },
    { label: "Championship Titles", value: 48, suffix: "+", icon: "🏆" },
  ];

  return (
    <section ref={ref} className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`rounded-3xl p-8 sm:p-12 border backdrop-blur-xl relative overflow-hidden transition-all duration-300 ${
            darkMode
              ? "bg-[#09152C]/80 border-cyan-500/20 shadow-2xl shadow-black/60"
              : "bg-white/90 border-slate-200 shadow-xl shadow-slate-200/50"
          }`}
        >
          {/* Subtle Ambient Mesh Glow */}
          <div
            className={`absolute top-0 right-1/4 w-96 h-48 rounded-full blur-[100px] pointer-events-none ${
              darkMode ? "bg-cyan-500/15" : "bg-blue-300/20"
            }`}
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y lg:divide-y-0 lg:divide-x divide-slate-700/20 dark:divide-slate-800">
            {metrics.map((m, idx) => (
              <StatItem
                key={idx}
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
