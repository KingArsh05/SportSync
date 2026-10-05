import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";

export default function HeroVisual() {
  const { darkMode } = useTheme();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-135 aspect-square mx-auto flex items-center justify-center select-none perspective-1000"
    >
      {/* Outer Ambient Glow Mesh */}
      <div
        className={`absolute inset-0 rounded-full blur-[90px] transition-all duration-700 pointer-events-none ${
          darkMode
            ? "bg-linear-to-tr from-blue-600/35 via-cyan-500/25 to-indigo-600/30"
            : "bg-linear-to-tr from-blue-400/25 via-cyan-400/20 to-indigo-400/15"
        }`}
      />

      {/* Abstract Sports Arena Track Geometry (Animated Orbital Rings) */}
      <div className="absolute inset-4 rounded-full border border-dashed border-cyan-500/25 animate-orbit-slow pointer-events-none" />
      <div className="absolute inset-16 rounded-full border border-cyan-400/15 animate-orbit-reverse pointer-events-none" />
      <div className="absolute inset-28 rounded-full border-2 border-blue-500/20 pointer-events-none" />

      {/* Central 3D Interactive Platform with Mouse Parallax */}
      <div
        style={{
          transform: `rotateY(${mousePos.x * 22}deg) rotateX(${-mousePos.y * 22}deg)`,
          transition: "transform 0.15s ease-out",
        }}
        className="relative z-10 w-4/5 h-4/5 flex items-center justify-center transform-style-3d cursor-pointer"
      >
        {/* Glow Pedestal */}
        <div
          className={`absolute inset-8 rounded-3xl blur-2xl transition-all duration-500 ${
            darkMode
              ? "bg-cyan-500/20 ring-1 ring-cyan-400/30"
              : "bg-blue-400/20 ring-1 ring-blue-300"
          }`}
        />

        {/* Central Brand Emblem Container */}
        <div
          className={`relative z-20 w-64 h-64 sm:w-72 sm:h-72 rounded-3xl p-6 flex flex-col items-center justify-center transition-all duration-300 shadow-2xl backdrop-blur-xl ${
            darkMode
              ? "bg-[#09152B]/85 border border-cyan-400/30 shadow-cyan-500/20 hover:border-cyan-400/60"
              : "bg-white/90 border border-blue-100 shadow-blue-500/15 hover:border-blue-300"
          }`}
        >
          {/* Logo with gentle floating animation */}
          <div className="relative w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center animate-float-slow">
            <img
              src="/dark_mode_logo.png"
              alt="Guru Nanak Dev Engineering College Official Sports Logo"
              width={176}
              height={176}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-contain filter drop-shadow-[0_15px_25px_rgba(0,194,255,0.4)]"
            />
          </div>

          <div className="mt-3 text-center">
            <span
              className={`font-black text-xs uppercase tracking-[0.25em] font-['Space_Grotesk'] ${
                darkMode ? "text-cyan-300" : "text-blue-600"
              }`}
            >
              ARENOVA Sports Arena
            </span>
          </div>
        </div>

        {/* Floating Micro Card 1: Live Event Fixture with 3D Depth */}
        <div
          style={{
            transform: "translate3d(-20px, -45px, 60px)",
          }}
          className={`absolute -top-4 -left-6 z-30 rounded-2xl p-3 sm:p-4 shadow-xl backdrop-blur-md transition-all hidden sm:flex items-center gap-3 border ${
            darkMode
              ? "bg-[#0B1A35]/95 border-cyan-400/30 text-white shadow-black/60"
              : "bg-white/95 border-slate-200 text-slate-900 shadow-slate-300/40"
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center text-cyan-400 font-black text-sm">
            🏃
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Live Fixtures
              </span>
            </div>
            <p className="text-xs font-bold leading-tight mt-0.5">
              Annual Athletic Meet
            </p>
          </div>
        </div>

        {/* Floating Micro Card 2: Student Participation Stat with 3D Depth */}
        <div
          style={{
            transform: "translate3d(30px, 50px, 70px)",
          }}
          className={`absolute -bottom-4 -right-4 z-30 rounded-2xl p-3 sm:p-4 shadow-xl backdrop-blur-md transition-all hidden sm:flex items-center gap-3 border ${
            darkMode
              ? "bg-[#0B1A35]/95 border-blue-500/30 text-white shadow-black/60"
              : "bg-white/95 border-slate-200 text-slate-900 shadow-slate-300/40"
          }`}
        >
          <div className="w-10 h-10 rounded-xl bg-blue-600/15 flex items-center justify-center text-blue-500 font-black text-sm">
            🏆
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-500">
              Championships
            </div>
            <p className="text-xs font-bold leading-tight mt-0.5">
              48+ University Trophies
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
