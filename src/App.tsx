import React, { useState, useEffect, useRef } from "react";
import Navigation from "./components/Navigation";
import LandingSection from "./components/LandingSection";
import AboutSection from "./components/AboutSection";
import TechnicalSection from "./components/TechnicalSection";
import InterestsSection from "./components/InterestsSection";
import ProjectShowcase from "./components/ProjectShowcase";
import WorkflowSection from "./components/WorkflowSection";
import ContactSection from "./components/ContactSection";
import CanvasScene from "./components/CanvasScene";
import CustomCursor from "./components/CustomCursor";
import { Copyright } from "lucide-react";

interface HelicalSectionProps {
  children: React.ReactNode;
  id: string;
  index: number;
  registerRefs: (index: number, outer: HTMLDivElement | null, inner: HTMLDivElement | null) => void;
}

function HelicalSection({ children, id, index, registerRefs }: HelicalSectionProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerRefs(index, outerRef.current, innerRef.current);
    return () => registerRefs(index, null, null);
  }, [index, registerRefs]);

  return (
    <div
      ref={outerRef}
      id={id}
      className="w-full h-screen min-h-screen overflow-hidden flex items-center justify-center snap-start relative pt-16 pb-20"
      style={{
        transformStyle: "preserve-3d",
      }}
    >
      <div
        ref={innerRef}
        id={`scroll-inner-${id}`}
        className="w-full max-h-full overflow-y-auto thin-scrollbar flex flex-col items-center justify-start transform-gpu select-text py-2 sm:py-4 px-4 sm:px-6 xl:pl-32 xl:pr-10 pb-8"
        style={{
          transformStyle: "preserve-3d",
          willChange: "transform, opacity",
        }}
      >
        {children}
      </div>

      {id !== "contact" && (
        <button
          onClick={() => {
            const innerSection = innerRef.current;
            if (innerSection) {
              const currentInnerScroll = innerSection.scrollTop;
              const maxInnerScroll = innerSection.scrollHeight - innerSection.clientHeight;
              if (currentInnerScroll < maxInnerScroll - 20) {
                innerSection.scrollBy({ top: innerSection.clientHeight * 0.65, behavior: "smooth" });
                return;
              }
            }

            const container = document.querySelector(".scroll-container");
            if (container) {
              const liveVh = container.clientHeight || window.innerHeight || 800;
              container.scrollTo({ top: (index + 1) * liveVh, behavior: "smooth" });
            }
          }}
          className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-[9px] font-mono tracking-widest text-[#999999]/85 hover:text-blue-400 cursor-pointer group transition-colors duration-200 z-[120] pointer-events-auto select-none"
        >
          <span className="opacity-60 group-hover:opacity-100 transition-opacity">SCROLL DOWN</span>
          <svg className="w-3.5 h-3.5 animate-bounce text-blue-500/80 group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default function App() {
  const [currentLang, setCurrentLang] = useState<"en" | "te">("en");
  const [activeCategory, setActiveCategory] = useState<string>("mobile");
  const [activeProjectIndex, setActiveProjectIndex] = useState<number>(0);
  const [activeSection, setActiveSection] = useState<string>("");
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const targetScrollYRef = useRef(0);
  const currentScrollYRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const activeStepRef = useRef(0);
  const vhRef = useRef(800);

  const sectionOuterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sectionInnerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const registerRefs = React.useCallback(
    (index: number, outer: HTMLDivElement | null, inner: HTMLDivElement | null) => {
      sectionOuterRefs.current[index] = outer;
      sectionInnerRefs.current[index] = inner;
    },
    []
  );

  // Apply 3D helical transform directly on DOM nodes (zero React re-renders per frame)
  const applySectionTransforms = React.useCallback((scrollPos: number) => {
    const vh = vhRef.current || 800;
    const activeIdx = Math.round(scrollPos / vh);

    for (let i = 0; i < sectionInnerRefs.current.length; i++) {
      const inner = sectionInnerRefs.current[i];
      const outer = sectionOuterRefs.current[i];
      if (!inner || !outer) continue;

      const progress = (scrollPos - i * vh) / vh;
      const absProgress = Math.abs(progress);

      if (absProgress > 1.05) {
        if (inner.style.opacity !== "0") {
          inner.style.opacity = "0";
        }
        if (outer.style.pointerEvents !== "none") {
          outer.style.pointerEvents = "none";
        }
        continue;
      }

      const rotateY = progress * -52;
      const translateZ = -absProgress * 460;
      const translateX = Math.sin(progress * Math.PI) * -120;
      const translateY = progress * -120;
      const scale = 1 - Math.min(0.18, absProgress * 0.18);
      const opacity = Math.max(0, 1 - absProgress * 1.15);

      inner.style.transform = `perspective(1600px) rotateY(${rotateY.toFixed(2)}deg) translate3d(${translateX.toFixed(1)}px, ${translateY.toFixed(1)}px, ${translateZ.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      inner.style.opacity = opacity.toFixed(3);
      outer.style.pointerEvents = activeIdx === i || absProgress < 0.7 ? "auto" : "none";
    }
  }, []);

  // Keep viewport height cached on resize
  useEffect(() => {
    const updateVh = () => {
      vhRef.current = scrollContainerRef.current?.clientHeight || window.innerHeight || 800;
      applySectionTransforms(currentScrollYRef.current);
    };
    updateVh();
    window.addEventListener("resize", updateVh, { passive: true });
    return () => window.removeEventListener("resize", updateVh);
  }, [applySectionTransforms]);

  // Snap stop detection
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let isScrollingActive = false;

    const checkAndTriggerSnap = () => {
      if (!isScrollingActive) return;
      isScrollingActive = false;
      const vh = vhRef.current || 800;
      const scrollPos = container.scrollTop;
      const stepIndex = Math.round(scrollPos / vh);
      if (Math.abs(scrollPos - stepIndex * vh) < 15) {
        setSnapCount((prev) => prev + 1);
      }
    };

    const handleScrollEvent = () => {
      isScrollingActive = true;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(checkAndTriggerSnap, 110);
    };

    const handleScrollEnd = () => {
      isScrollingActive = true;
      if (timeoutId) clearTimeout(timeoutId);
      checkAndTriggerSnap();
    };

    container.addEventListener("scroll", handleScrollEvent, { passive: true });
    container.addEventListener("scrollend", handleScrollEnd, { passive: true });

    return () => {
      container.removeEventListener("scroll", handleScrollEvent);
      container.removeEventListener("scrollend", handleScrollEnd);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  // Single frame-rate-independent interpolation loop driving DOM transforms directly (works smoothly at 60/120/144Hz)
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      animId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = targetScrollYRef.current;
      const current = currentScrollYRef.current;
      const diff = target - current;

      if (Math.abs(diff) > 0.1) {
        // Snappy exponential damping (~16s^-1): responsive without floaty lag
        const factor = 1 - Math.exp(-16 * dt);
        const next = current + diff * factor;
        scrollVelocityRef.current = Math.abs(next - current) / dt;
        currentScrollYRef.current = next;
        applySectionTransforms(next);
      } else {
        scrollVelocityRef.current = 0;
        if (current !== target) {
          currentScrollYRef.current = target;
          applySectionTransforms(target);
        }
      }
    };

    applySectionTransforms(currentScrollYRef.current);
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [applySectionTransforms]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollPosition = e.currentTarget.scrollTop;
    targetScrollYRef.current = scrollPosition;

    const vh = vhRef.current || 800;
    const currentStep = Math.round(scrollPosition / vh);
    if (currentStep !== activeStepRef.current) {
      activeStepRef.current = currentStep;
      setActiveStepIndex(currentStep);
    }
  };

  useEffect(() => {
    const sectionIds = ["landing", "about", "skills", "interests", "projects", "projects", "workflow", "contact"];
    const id = sectionIds[activeStepIndex] ?? "landing";
    setActiveSection(id === "landing" ? "" : id);
    if (activeStepIndex === 4) {
      setActiveProjectIndex(0);
    } else if (activeStepIndex === 5) {
      setActiveProjectIndex(1);
    }
  }, [activeStepIndex]);

  const helicalSteps = [
    { titleEn: "About", titleTe: "గురించి", id: "about", index: 1 },
    { titleEn: "Skills", titleTe: "నైపుణ్యాలు", id: "skills", index: 2 },
    { titleEn: "Interests", titleTe: "ఆసక్తులు", id: "interests", index: 3 },
    { titleEn: "Projects", titleTe: "ప్రాజెక్ట్‌లు", id: "projects", index: 4 },
    { titleEn: "Workflow", titleTe: "వర్క్‌ఫ్లో", id: "workflow", index: 6 },
  ];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#040404] text-[#E0E0E0] selection:bg-blue-500/20 selection:text-blue-300">
      <CustomCursor />

      {/* Background Lighting & Atmosphere */}
      <div className="absolute inset-x-0 top-0 bottom-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[40%] rounded-full bg-blue-900/10 blur-[120px]" />
        <div className="absolute bottom-[20%] right-[-10%] w-[60%] h-[50%] rounded-full bg-blue-500/5 blur-[120px]" />
        <div className="absolute left-1/2 top-0 w-px h-full bg-gradient-to-b from-transparent via-blue-500/15 to-transparent" />
      </div>

      {/* Fixed 3D Projection & Wave canvas backdrop (reads scroll refs directly, never restarts on scroll) */}
      <div className="fixed inset-0 w-full h-full z-0 pointer-events-none">
        <CanvasScene
          activeStepIndex={activeStepIndex}
          scrollYRef={currentScrollYRef}
          scrollVelocityRef={scrollVelocityRef}
          scrollContainerRef={scrollContainerRef}
          snapCount={snapCount}
        />
      </div>

      <Navigation
        currentLang={currentLang}
        setCurrentLang={setCurrentLang}
        activeSection={activeSection}
      />

      {/* Side section rail (Desktop) */}
      <div className="hidden xl:flex fixed left-4 top-1/2 -translate-y-1/2 w-24 h-[340px] z-30 flex-col items-center justify-between pointer-events-auto">
        <div className="absolute top-0 bottom-0 w-px bg-gradient-to-b from-blue-500/0 via-blue-500/25 to-blue-500/0" />
        {helicalSteps.map((step) => {
          const isActive =
            activeStepIndex === step.index ||
            (step.id === "projects" && (activeStepIndex === 4 || activeStepIndex === 5));

          return (
            <button
              key={step.id}
              onClick={() => {
                const container = scrollContainerRef.current;
                if (container) {
                  const vh = vhRef.current || window.innerHeight || 800;
                  container.scrollTo({ top: step.index * vh, behavior: "smooth" });
                }
              }}
              className="group relative w-full h-11 flex items-center justify-center cursor-pointer"
            >
              <div
                className={`py-1.5 px-2.5 border text-[9px] text-center shadow-lg shadow-black/60 transition-colors duration-200 select-none rounded whitespace-nowrap ${
                  currentLang === "te" ? "font-sans tracking-normal" : "font-mono uppercase tracking-wider"
                } ${
                  isActive
                    ? "bg-blue-600/20 border-blue-500/80 text-blue-300 font-semibold scale-105 shadow-blue-500/10"
                    : "bg-[#0b0c10]/90 border-white/10 text-neutral-400 group-hover:border-blue-500/40 group-hover:text-blue-300"
                }`}
              >
                {currentLang === "en" ? step.titleEn : step.titleTe}
              </div>
            </button>
          );
        })}
      </div>

      {/* Master snap scrolling container (no CSS scroll-smooth fighting trackpad/wheel) */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="scroll-container w-full h-full overflow-y-auto snap-y snap-mandatory relative z-10 select-none pb-0"
        style={{
          perspective: "1600px",
          transformStyle: "preserve-3d",
        }}
      >
        <HelicalSection id="landing" index={0} registerRefs={registerRefs}>
          <LandingSection currentLang={currentLang} />
        </HelicalSection>

        <HelicalSection id="about" index={1} registerRefs={registerRefs}>
          <AboutSection currentLang={currentLang} />
        </HelicalSection>

        <HelicalSection id="skills" index={2} registerRefs={registerRefs}>
          <TechnicalSection
            currentLang={currentLang}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
          />
        </HelicalSection>

        <HelicalSection id="interests" index={3} registerRefs={registerRefs}>
          <InterestsSection currentLang={currentLang} />
        </HelicalSection>

        <HelicalSection id="projects" index={4} registerRefs={registerRefs}>
          <ProjectShowcase
            currentLang={currentLang}
            activeProjectIndex={0}
            setActiveProjectIndex={setActiveProjectIndex}
          />
        </HelicalSection>

        <HelicalSection id="projects-2" index={5} registerRefs={registerRefs}>
          <ProjectShowcase
            currentLang={currentLang}
            activeProjectIndex={1}
            setActiveProjectIndex={setActiveProjectIndex}
          />
        </HelicalSection>

        <HelicalSection id="workflow" index={6} registerRefs={registerRefs}>
          <WorkflowSection currentLang={currentLang} />
        </HelicalSection>

        <HelicalSection id="contact" index={7} registerRefs={registerRefs}>
          <ContactSection currentLang={currentLang} />
        </HelicalSection>

        <footer className="w-full border-t border-white/[0.04] bg-[#020202]/95 py-12 px-6 text-center text-xs text-neutral-500 font-mono snap-start select-text">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Copyright className="w-4 h-4 text-blue-500/50" />
              <span>HARSHA PRANAY © {new Date().getFullYear()}</span>
            </div>
            <span className="text-[10px] text-neutral-600 uppercase tracking-widest">
              {currentLang === "en"
                ? "All rights reserved. Built with React, TypeScript, Vite & Tailwind CSS."
                : "అన్ని హక్కులూ ప్రత్యేకించబడినవి. React, TypeScript, Vite & Tailwind CSS తో నిర్మించబడింది."}
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
