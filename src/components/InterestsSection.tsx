import { CREATIVE_INTERESTS } from "../data";
import { LOCALIZATION } from "../localization";
import {
  Smartphone,
  Layers,
  Activity,
  Flame,
  BookOpen,
  HelpCircle,
  type LucideIcon
} from "lucide-react";

interface InterestsSectionProps {
  currentLang: "en" | "te";
}

const INTEREST_ICONS: Record<string, LucideIcon> = {
  Smartphone,
  Layers,
  Activity,
  Flame,
  BookOpen
};

export default function InterestsSection({ currentLang }: InterestsSectionProps) {
  const t = LOCALIZATION[currentLang];

  return (
    <section id="interests" className="relative w-full shrink-0 py-12 sm:py-16 pb-10 px-6 max-w-7xl mx-auto select-none">
      {/* Ambient backdrop */}
      <div
        data-depth="-0.4"
        className="absolute left-1/3 top-1/2 w-[460px] h-[460px] rounded-full pointer-events-none -z-10"
        style={{ background: "radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)" }}
      />

      {/* Chapter Headers */}
      <div data-depth="0.45" className="space-y-3 mb-12 text-center max-w-3xl mx-auto">
        <span className="text-[11px] font-mono tracking-widest text-blue-400 uppercase">
          03 . {t.navInterests}
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white tracking-tight">
          {t.interestsTitle}
        </h2>
        <p className="text-sm sm:text-base text-neutral-400 font-sans font-light leading-relaxed">
          {t.interestsSubtitle}
        </p>
      </div>

      {/* Grid */}
      <div data-depth="0.7" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CREATIVE_INTERESTS.map((interest, idx) => {
          const IconComp = INTEREST_ICONS[interest.icon] ?? HelpCircle;

          return (
            <div
              key={interest.title}
              className="bg-white/5 border border-white/10 p-5 relative flex flex-col justify-between overflow-hidden rounded-xl group hover:border-blue-500/30 transition-colors duration-200"
            >
              <div className="space-y-3.5">
                <div className="flex items-center gap-3.5 pb-3.5 border-b border-white/10">
                  <div
                    className="p-2.5 bg-white/5 border border-white/10 rounded-lg shrink-0"
                    style={{ color: interest.color }}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <span className="text-[8px] font-mono text-neutral-500 tracking-widest block uppercase">
                      0{idx + 1} / {interest.subtitle}
                    </span>
                    <h3 className="font-display font-medium text-xs sm:text-sm text-white tracking-wider uppercase group-hover:text-blue-400 transition-colors duration-200">
                      {interest.title}
                    </h3>
                  </div>
                </div>

                <p className="text-[11px] sm:text-xs text-neutral-400 leading-normal font-sans font-light text-left">
                  {interest.description}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-white/10 space-y-2 text-left">
                <span className="text-[8px] font-mono uppercase text-neutral-500 tracking-widest block">
                  {currentLang === "en" ? "FOCUS DETAILS:" : "ప్రధాన అంశాలు:"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {interest.details.map((detail, dIdx) => (
                    <span
                      key={dIdx}
                      className="text-[9px] font-mono px-2 py-1 rounded bg-white/5 border border-white/10 text-neutral-400 uppercase"
                    >
                      {detail}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
