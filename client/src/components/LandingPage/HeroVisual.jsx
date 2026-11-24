import { useState } from "react";
import { AthleticsIcon, TrophyIcon } from "./svgs";

export default function HeroVisual() {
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
      <div className="absolute inset-0 rounded-full blur-[90px] pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.22),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.15),transparent_70%)]" />

      <div className="absolute inset-4 rounded-full border border-dashed border-[#D4AF37]/30 dark:border-[#D4AF37]/25 animate-orbit-slow pointer-events-none" />
      <div className="absolute inset-16 rounded-full border border-[#D4AF37]/20 dark:border-[#D4AF37]/15 animate-orbit-reverse pointer-events-none" />
      <div className="absolute inset-28 rounded-full border-2 border-[#D8C9A9]/25 dark:border-[#685126]/30 pointer-events-none" />

      <div
        style={{
          transform: `rotateY(${mousePos.x * 22}deg) rotateX(${-mousePos.y * 22}deg)`,
          transition: "transform 0.15s ease-out",
        }}
        className="relative z-10 w-4/5 h-4/5 flex items-center justify-center transform-style-3d cursor-pointer"
      >
        <div className="absolute inset-8 rounded-3xl blur-2xl bg-[#F5ECD5]/40 dark:bg-[#D4AF37]/10 ring-1 ring-[#D8C9A9]/50 dark:ring-[#685126]/40" />

        <div className="relative z-20 w-64 h-64 sm:w-72 sm:h-72 rounded-3xl p-6 flex flex-col items-center justify-center shadow-[0_20px_60px_rgba(180,135,48,0.12)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.4)] backdrop-blur-xl bg-white dark:bg-[#1B1915] border border-[#E7E0D4] dark:border-[#685126] hover:border-[#B48730] dark:hover:border-[#D4AF37]">
          <div className="relative w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center animate-float-slow">
            <img
              src="/SportSyncLogo.png"
              alt="SportSync Official Sports Logo"
              width={176}
              height={176}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-contain filter drop-shadow-[0_12px_20px_rgba(212,175,55,0.35)]"
            />
          </div>

          <div className="mt-3 text-center">
            <span className="font-bold text-xs uppercase tracking-[0.25em] font-['Space_Grotesk'] text-[#80520E] dark:text-[#E6C66B]">
              SportSync Arena
            </span>
          </div>
        </div>

        <div
          style={{ transform: "translate3d(-20px, -45px, 60px)" }}
          className="absolute -top-4 -left-6 z-30 rounded-2xl p-3 sm:p-4 shadow-lg backdrop-blur-md hidden sm:flex items-center gap-3 border border-[#E7E0D4] dark:border-[#353025] bg-white dark:bg-[#1B1915] text-[#201C16] dark:text-[#F5F1E8]"
        >
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#F5ECD5] dark:bg-[#282115] text-[#80520E] dark:text-[#E6C66B] shrink-0">
            <AthleticsIcon className="size-5.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Live Fixtures
              </span>
            </div>
            <p className="text-xs font-bold leading-tight mt-0.5 text-[#201C16] dark:text-[#F5F1E8]">
              Annual Athletic Meet
            </p>
          </div>
        </div>

        <div
          style={{ transform: "translate3d(30px, 50px, 70px)" }}
          className="absolute -bottom-4 -right-4 z-30 rounded-2xl p-3 sm:p-4 shadow-lg backdrop-blur-md hidden sm:flex items-center gap-3 border border-[#E7E0D4] dark:border-[#353025] bg-white dark:bg-[#1B1915] text-[#201C16] dark:text-[#F5F1E8]"
        >
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#F5ECD5] dark:bg-[#282115] text-[#80520E] dark:text-[#E6C66B] shrink-0">
            <TrophyIcon className="size-5.5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#80520E] dark:text-[#E6C66B]">
              Championships
            </div>
            <p className="text-xs font-bold leading-tight mt-0.5 text-[#201C16] dark:text-[#F5F1E8]">
              48+ University Trophies
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
