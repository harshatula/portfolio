import { useState, useEffect } from "react";
import { LOCALIZATION } from "../localization";
import { motion, AnimatePresence } from "motion/react";
import { Smartphone, Menu, X } from "lucide-react";

interface NavigationProps {
  currentLang: "en" | "te";
  setCurrentLang: (lang: "en" | "te") => void;
  activeSection: string;
  onNavigate?: (index: number) => void;
}

export default function Navigation({ currentLang, setCurrentLang, activeSection, onNavigate }: NavigationProps) {
  const t = LOCALIZATION[currentLang];
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const scrollIntoView = (id: string) => {
    setMobileOpen(false);
    const stepIndices: Record<string, number> = {
      landing: 0,
      about: 1,
      skills: 2,
      interests: 3,
      projects: 4,
      workflow: 7,
      contact: 8
    };
    const targetIndex = stepIndices[id] ?? 0;
    if (onNavigate) {
      onNavigate(targetIndex);
      return;
    }
    const container = document.querySelector(".scroll-container");
    if (container) {
      const vh = container.clientHeight || window.innerHeight || 800;
      container.scrollTo({ top: targetIndex * vh, behavior: "smooth" });
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navItems = [
    { id: "about", label: t.navAbout },
    { id: "skills", label: t.navSkills },
    { id: "interests", label: t.navInterests },
    { id: "projects", label: t.navProjects },
    { id: "workflow", label: t.navWorkflow },
    { id: "contact", label: t.navContact },
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 border-b border-white/[0.05] bg-[#040404]/75 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Logo / Branding */}
        <button
          type="button"
          onClick={() => scrollIntoView("landing")}
          className="flex items-center gap-3 group cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 rounded-lg"
        >
          <div className="relative w-9 h-9 flex items-center justify-center rounded-lg bg-white/[0.03] border border-white/10 overflow-hidden transition-colors duration-200 group-hover:border-blue-500/50">
            <Smartphone className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-display font-medium text-xs md:text-sm tracking-widest text-[#E0E0E0] group-hover:text-blue-400 transition-colors duration-200 whitespace-nowrap uppercase">
              HARSHA PRANAY
            </span>
            <span className="text-[9px] font-mono tracking-wider text-neutral-400 uppercase whitespace-nowrap">
              {t.role}
            </span>
          </div>
        </button>

        {/* Desktop Section Navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 bg-white/[0.03] border border-white/10 rounded-full p-1">
          {navItems.map((item, idx) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollIntoView(item.id)}
                className={`relative px-4 py-1.5 rounded-full text-[10px] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 ${
                  currentLang === "te" ? "font-sans tracking-normal text-[11px]" : "font-mono tracking-widest uppercase"
                } ${
                  isActive ? "text-blue-400 font-bold text-glow" : "text-neutral-400 hover:text-neutral-200"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavTab"
                    className="absolute inset-0 bg-white/5 border border-white/10 rounded-full z-0"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1">
                  <span className="opacity-40 text-[8px]">0{idx + 1}/</span>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: EN / తె toggle + mobile menu trigger */}
        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Language switch"
            className="flex items-center gap-0.5 p-0.5 rounded-full bg-white/[0.03] border border-white/10"
          >
            {(["en", "te"] as const).map((lang) => {
              const isActive = currentLang === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setCurrentLang(lang)}
                  aria-pressed={isActive}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 ${
                    isActive
                      ? "bg-blue-500/20 text-blue-300 border border-blue-500/40 font-semibold"
                      : "text-neutral-400 hover:text-neutral-200 border border-transparent"
                  }`}
                >
                  {lang === "en" ? "EN" : "తె"}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg bg-white/[0.03] border border-white/10 text-neutral-300 hover:text-white hover:border-blue-500/40 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="md:hidden border-t border-white/[0.06] bg-[#08090c]/95 backdrop-blur-xl px-4 py-3"
          >
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item, idx) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollIntoView(item.id)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                      currentLang === "te" ? "font-sans tracking-normal" : "font-mono uppercase tracking-wider"
                    } ${
                      isActive
                        ? "bg-blue-500/15 border-blue-500/40 text-blue-300 font-semibold"
                        : "bg-white/[0.03] border-white/10 text-neutral-300 hover:text-white"
                    }`}
                  >
                    <span className="text-[9px] font-mono text-neutral-500">0{idx + 1}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
