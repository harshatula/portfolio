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
import { PROJECTS } from "./data";

interface HelicalSectionProps {
  key?: string;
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
      className="w-full h-screen min-h-screen overflow-hidden flex items-center justify-center relative pt-16 pb-14"
      style={{ contain: "layout style paint" }}
    >
      <div
        ref={innerRef}
        id={`scroll-inner-${id}`}
        className="w-full max-h-full overflow-y-auto overflow-x-hidden thin-scrollbar flex flex-col items-center justify-start select-text py-2 sm:py-3 px-4 sm:px-6 xl:pl-32 xl:pr-10 pb-10"
        style={{ willChange: "transform, opacity", transform: "translate3d(0,0,0)" }}
      >
        <div className="w-full shrink-0 flex flex-col items-center">
          {children}
        </div>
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

            const container = document.querySelector(".scroll-container") as HTMLDivElement | null;
            if (container) {
              const liveVh = container.clientHeight || window.innerHeight || 800;
              container.scrollTo({ top: (index + 1) * liveVh, behavior: "smooth" });
            }
          }}
          className="absolute bottom-2 sm:bottom-2.5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5 text-[8.5px] font-mono tracking-widest text-[#999999]/80 hover:text-blue-400 cursor-pointer group transition-colors duration-150 z-[120] pointer-events-auto select-none focus-visible:outline-2 focus-visible:outline-blue-500 rounded"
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

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollYRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const lastScrollPosRef = useRef(0);
  const lastScrollTimeRef = useRef(performance.now());
  const activeStepRef = useRef(0);
  const vhRef = useRef(800);

  // Depth-mapping camera refs shared with CanvasScene (zero React re-renders per frame)
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const cameraRef = useRef({ x: 0, y: 0, yaw: 0, pitch: 0 });
  const reducedMotionRef = useRef(false);

  const sectionOuterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sectionInnerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const depthNodesRefs = useRef<{ el: HTMLElement; depth: number; tilt: boolean; lastT: string }[][]>([]);
  const lastInnerTransformRef = useRef<string[]>([]);
  const lastInnerOpacityRef = useRef<string[]>([]);
  const scrollRafPendingRef = useRef(false);

  const registerRefs = React.useCallback(
    (index: number, outer: HTMLDivElement | null, inner: HTMLDivElement | null) => {
      sectionOuterRefs.current[index] = outer;
      sectionInnerRefs.current[index] = inner;
      lastInnerTransformRef.current[index] = "";
      lastInnerOpacityRef.current[index] = "";
      if (inner) {
        depthNodesRefs.current[index] = Array.from(inner.querySelectorAll<HTMLElement>("[data-depth]")).map((el) => ({
          el,
          depth: parseFloat(el.dataset.depth || "0"),
          tilt: el.dataset.tilt === "true",
          lastT: "",
        }));
      } else {
        depthNodesRefs.current[index] = [];
      }
    },
    []
  );

  // Smooth compositor-only depth & parallax (never destroys GPU layers, skips unchanged style writes)
  const applySectionTransforms = React.useCallback((scrollPos: number) => {
    const vh = vhRef.current || 800;
    const cam = cameraRef.current;
    const reduce = reducedMotionRef.current;

    for (let i = 0; i < sectionInnerRefs.current.length; i++) {
      const inner = sectionInnerRefs.current[i];
      if (!inner) continue;

      const progress = (scrollPos - i * vh) / vh;
      const absProgress = Math.abs(progress);

      if (absProgress > 1.15) {
        if (lastInnerOpacityRef.current[i] !== "0") {
          inner.style.opacity = "0";
          lastInnerOpacityRef.current[i] = "0";
        }
        continue;
      }

      let tStr: string;
      let oStr: string;

      if (reduce) {
        tStr = `translate3d(0px,${(-progress * 24).toFixed(1)}px,0px)`;
        oStr = Math.max(0, 1 - absProgress * 1.1).toFixed(2);
      } else {
        // GPU-composited cylindrical slide + depth scale (avoids software rotateY rasterization on overflow-y:auto)
        const tx = Math.sin(progress * 0.85) * -90;
        const ty = progress * -56;
        const scale = 1 - Math.min(0.1, absProgress * 0.1);
        tStr = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0px) scale(${scale.toFixed(3)})`;
        oStr = Math.max(0, 1 - Math.pow(absProgress, 1.35) * 1.05).toFixed(2);
      }

      if (lastInnerTransformRef.current[i] !== tStr) {
        inner.style.transform = tStr;
        lastInnerTransformRef.current[i] = tStr;
      }
      if (lastInnerOpacityRef.current[i] !== oStr) {
        inner.style.opacity = oStr;
        lastInnerOpacityRef.current[i] = oStr;
      }

      // Only apply per-layer depth parallax to the active section & immediate neighbor
      if (absProgress < 0.95 && !reduce) {
        const nodes = depthNodesRefs.current[i];
        if (nodes && nodes.length) {
          for (let n = 0; n < nodes.length; n++) {
            const node = nodes[n];
            const px = (-cam.x * 12 - progress * 34) * node.depth;
            const py = (-cam.y * 8 - progress * 10) * node.depth;
            const nt = node.tilt
              ? `perspective(1100px) translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0px) rotateY(${(cam.x * 4.5 - progress * 6).toFixed(1)}deg) rotateX(${(-cam.y * 3.5).toFixed(1)}deg)`
              : `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0px)`;
            if (node.lastT !== nt) {
              node.el.style.transform = nt;
              node.lastT = nt;
            }
          }
        }
      }
    }
  }, []);

  useEffect(() => {
    const updateVh = () => {
      vhRef.current = scrollContainerRef.current?.clientHeight || window.innerHeight || 800;
      applySectionTransforms(scrollYRef.current);
    };
    updateVh();
    window.addEventListener("resize", updateVh, { passive: true });
    return () => window.removeEventListener("resize", updateVh);
  }, [applySectionTransforms]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onMq = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      applySectionTransforms(scrollYRef.current);
    };
    mq.addEventListener("change", onMq);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reducedMotionRef.current) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointerTargetRef.current.x = Math.max(-1, Math.min(1, (e.clientX / w - 0.5) * 2));
      pointerTargetRef.current.y = Math.max(-1, Math.min(1, (e.clientY / h - 0.5) * 2));
    };
    const onPointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [applySectionTransforms]);

  // Keyboard section navigation (ArrowDown/ArrowUp/PageDown/PageUp)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) return;

      const delta =
        e.key === "ArrowDown" || e.key === "PageDown"
          ? 1
          : e.key === "ArrowUp" || e.key === "PageUp"
          ? -1
          : 0;
      if (!delta) return;

      const container = scrollContainerRef.current;
      if (!container) return;
      e.preventDefault();
      const vh = vhRef.current || container.clientHeight || window.innerHeight || 800;
      const nextStep = Math.max(0, Math.min(5 + PROJECTS.length, activeStepRef.current + delta));
      container.scrollTo({ top: nextStep * vh, behavior: "smooth" });
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Single lightweight pointer-orbit rAF loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      animId = requestAnimationFrame(tick);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      scrollVelocityRef.current *= Math.exp(-8 * dt);

      const cam = cameraRef.current;
      const pTarget = pointerTargetRef.current;
      const camLerp = 1 - Math.exp(-12 * dt);
      const dCamX = pTarget.x - cam.x;
      const dCamY = pTarget.y - cam.y;

      if (Math.abs(dCamX) > 0.004 || Math.abs(dCamY) > 0.004) {
        cam.x += dCamX * camLerp;
        cam.y += dCamY * camLerp;
        cam.yaw = cam.x * 0.08;
        cam.pitch = cam.y * 0.05;
        applySectionTransforms(scrollYRef.current);
      }
    };

    applySectionTransforms(scrollYRef.current);
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [applySectionTransforms]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const now = performance.now();
    const scrollPosition = e.currentTarget.scrollTop;
    const dt = Math.max(0.004, (now - lastScrollTimeRef.current) / 1000);
    scrollVelocityRef.current = Math.abs(scrollPosition - lastScrollPosRef.current) / dt;
    lastScrollPosRef.current = scrollPosition;
    lastScrollTimeRef.current = now;
    scrollYRef.current = scrollPosition;

    // Coalesce multiple scroll events per display refresh into a single rAF transform write
    if (!scrollRafPendingRef.current) {
      scrollRafPendingRef.current = true;
      requestAnimationFrame(() => {
        scrollRafPendingRef.current = false;
        applySectionTransforms(scrollYRef.current);
      });
    }

    const vh = vhRef.current || 800;
    const currentStep = Math.round(scrollPosition / vh);
    if (currentStep !== activeStepRef.current) {
      activeStepRef.current = currentStep;
      setActiveStepIndex(currentStep);
    }
  };

  useEffect(() => {
    const sectionIds = [
      "landing",
      "about",
      "skills",
      "interests",
      ...PROJECTS.map(() => "projects"),
      "workflow",
      "contact"
    ];
    const id = sectionIds[activeStepIndex] ?? "landing";
    setActiveSection(id === "landing" ? "" : id);
    if (activeStepIndex >= 4 && activeStepIndex < 4 + PROJECTS.length) {
      setActiveProjectIndex(activeStepIndex - 4);
    }
  }, [activeStepIndex]);

  const workflowStepIndex = 4 + PROJECTS.length;
  const contactStepIndex = 5 + PROJECTS.length;
  const helicalSteps = [
    { titleEn: "About", titleTe: "గురించి", id: "about", index: 1 },
    { titleEn: "Skills", titleTe: "నైపుణ్యాలు", id: "skills", index: 2 },
    { titleEn: "Interests", titleTe: "ఆసక్తులు", id: "interests", index: 3 },
    { titleEn: "Projects", titleTe: "ప్రాజెక్ట్‌లు", id: "projects", index: 4 },
    { titleEn: "Workflow", titleTe: "వర్క్‌ఫ్లో", id: "workflow", index: workflowStepIndex },
  ];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#040404] text-[#E0E0E0] selection:bg-blue-500/20 selection:text-blue-300">
      <CustomCursor />

      {/* Zero-cost CSS background (radial glow + subtle grid drawn once by GPU, NOT blitted via Canvas!) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 15%, rgba(30,58,138,0.18) 0%, transparent 50%), radial-gradient(circle at 82% 72%, rgba(59,130,246,0.10) 0%, transparent 52%), linear-gradient(to right, rgba(40,50,90,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(40,50,90,0.05) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 48px 48px, 48px 48px",
        }}
      >
        <div className="absolute left-1/2 top-0 w-px h-full bg-gradient-to-b from-transparent via-blue-500/15 to-transparent" />
      </div>

      {/* Lightweight transparent Canvas overlay */}
      <div className="fixed inset-0 w-full h-full z-0 pointer-events-none">
        <CanvasScene
          activeStepIndex={activeStepIndex}
          scrollYRef={scrollYRef}
          scrollVelocityRef={scrollVelocityRef}
          scrollContainerRef={scrollContainerRef}
          cameraRef={cameraRef}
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
            (step.id === "projects" &&
              activeStepIndex >= 4 &&
              activeStepIndex < 4 + PROJECTS.length);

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
              className="group relative w-full h-11 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500 rounded"
            >
              <div
                className={`py-1.5 px-2.5 border text-[9px] text-center shadow-lg shadow-black/60 transition-colors duration-150 select-none rounded whitespace-nowrap ${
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

      {/* Smooth native compositor scroll container (CSS scroll-snap removed after CDP proved 1s stalls) */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="scroll-container w-full h-full overflow-y-auto relative z-10 select-none pb-0"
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

        {PROJECTS.map((project, idx) => (
          <HelicalSection
            key={project.id}
            id={idx === 0 ? "projects" : `projects-${idx + 1}`}
            index={4 + idx}
            registerRefs={registerRefs}
          >
            <ProjectShowcase
              currentLang={currentLang}
              activeProjectIndex={idx}
              setActiveProjectIndex={setActiveProjectIndex}
            />
          </HelicalSection>
        ))}

        <HelicalSection id="workflow" index={workflowStepIndex} registerRefs={registerRefs}>
          <WorkflowSection currentLang={currentLang} />
        </HelicalSection>

        <HelicalSection id="contact" index={contactStepIndex} registerRefs={registerRefs}>
          <ContactSection currentLang={currentLang} />
        </HelicalSection>

        <footer className="w-full border-t border-white/[0.04] bg-[#020202]/95 py-12 px-6 text-center text-xs text-neutral-500 font-mono select-text">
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
