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
      className="w-full h-screen min-h-screen overflow-hidden flex items-center justify-center snap-start relative pt-16 pb-14"
      style={{ contain: "layout style" }}
    >
      <div
        ref={innerRef}
        id={`scroll-inner-${id}`}
        className="w-full max-h-full overflow-y-auto overflow-x-hidden thin-scrollbar flex flex-col items-center justify-start select-text py-2 sm:py-3 px-4 sm:px-6 xl:pl-32 xl:pr-10 pb-10"
        style={{ willChange: "transform, opacity" }}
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
  const depthNodesRefs = useRef<{ el: HTMLElement; depth: number; tilt: boolean }[][]>([]);

  const registerRefs = React.useCallback(
    (index: number, outer: HTMLDivElement | null, inner: HTMLDivElement | null) => {
      sectionOuterRefs.current[index] = outer;
      sectionInnerRefs.current[index] = inner;
      if (inner) {
        depthNodesRefs.current[index] = Array.from(inner.querySelectorAll<HTMLElement>("[data-depth]")).map((el) => ({
          el,
          depth: parseFloat(el.dataset.depth || "0"),
          tilt: el.dataset.tilt === "true",
        }));
      } else {
        depthNodesRefs.current[index] = [];
      }
    },
    []
  );

  // Apply 1:1 cylindrical 3D depth-mapped turns directly from live scrollTop (zero double-easing lag)
  const applySectionTransforms = React.useCallback((scrollPos: number) => {
    const vh = vhRef.current || 800;
    const activeIdx = Math.round(scrollPos / vh);
    const cam = cameraRef.current;
    const reduce = reducedMotionRef.current;
    const cylinderRadius = Math.max(760, vh * 0.95);

    for (let i = 0; i < sectionInnerRefs.current.length; i++) {
      const inner = sectionInnerRefs.current[i];
      const outer = sectionOuterRefs.current[i];
      if (!inner || !outer) continue;

      const progress = (scrollPos - i * vh) / vh;
      const absProgress = Math.abs(progress);

      if (absProgress > 1.08) {
        if (inner.style.opacity !== "0") inner.style.opacity = "0";
        if (inner.style.visibility !== "hidden") inner.style.visibility = "hidden";
        if (outer.style.pointerEvents !== "none") outer.style.pointerEvents = "none";
        continue;
      }

      if (inner.style.visibility !== "visible") inner.style.visibility = "visible";

      if (reduce) {
        const opacity = Math.max(0, 1 - absProgress * 1.1);
        inner.style.transform = absProgress < 0.002 ? "none" : `translate3d(0, ${(-progress * 32).toFixed(1)}px, 0)`;
        inner.style.opacity = opacity.toFixed(3);
        outer.style.pointerEvents = activeIdx === i || absProgress < 0.7 ? "auto" : "none";
        continue;
      }

      const isIdleAtCenter =
        absProgress < 0.0015 && Math.abs(cam.x) < 0.003 && Math.abs(cam.y) < 0.003;

      if (isIdleAtCenter) {
        inner.style.transform = "none";
        inner.style.opacity = "1";
      } else {
        const arcAngle = progress * 0.68;
        const cylX = Math.sin(arcAngle) * cylinderRadius * -0.18;
        const cylZ = -(1 - Math.cos(arcAngle)) * cylinderRadius * 0.66;
        const cylY = progress * -84;
        const rotY = -arcAngle * (180 / Math.PI) * 0.58 + (absProgress < 0.45 ? cam.x * 1.25 : 0);
        const rotX = -progress * 3.8 + (absProgress < 0.45 ? -cam.y * 0.95 : 0);
        const scale = 1 - Math.min(0.14, absProgress * 0.14);
        const opacity = Math.max(0, 1 - Math.pow(absProgress, 1.35) * 1.05);

        inner.style.transform = `perspective(1600px) translate3d(${cylX.toFixed(1)}px, ${cylY.toFixed(1)}px, ${cylZ.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        inner.style.opacity = opacity.toFixed(3);
      }

      outer.style.pointerEvents = activeIdx === i || absProgress < 0.7 ? "auto" : "none";

      // Update depth-mapped layers only for the visible/transitioning sections
      const nodes = depthNodesRefs.current[i];
      if (nodes && nodes.length) {
        for (let n = 0; n < nodes.length; n++) {
          const { el, depth, tilt } = nodes[n];
          if (isIdleAtCenter) {
            el.style.transform = "none";
            continue;
          }
          const px = (-cam.x * 12 - progress * 46) * depth;
          const py = (-cam.y * 8 - progress * 14) * depth;
          const pz = depth * 14 * (1 - Math.min(1, absProgress));
          if (tilt) {
            const tiltY = cam.x * 4.8 - progress * 8;
            const tiltX = -cam.y * 3.6;
            el.style.transform = `perspective(1200px) translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, ${pz.toFixed(1)}px) rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`;
          } else {
            el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, ${pz.toFixed(1)}px)`;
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

  // Lightweight pointer-orbit rAF loop (scroll transforms already fire 1:1 on native scroll event)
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

      // Decay scroll velocity smoothly
      scrollVelocityRef.current *= Math.exp(-8 * dt);

      const cam = cameraRef.current;
      const pTarget = pointerTargetRef.current;
      const camLerp = 1 - Math.exp(-12 * dt);
      const dCamX = pTarget.x - cam.x;
      const dCamY = pTarget.y - cam.y;

      if (Math.abs(dCamX) > 0.001 || Math.abs(dCamY) > 0.001) {
        cam.x += dCamX * camLerp;
        cam.y += dCamY * camLerp;
        cam.yaw = cam.x * 0.08;
        cam.pitch = cam.y * 0.05;
        applySectionTransforms(scrollYRef.current);
      } else if (cam.x !== pTarget.x || cam.y !== pTarget.y) {
        cam.x = pTarget.x;
        cam.y = pTarget.y;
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

    // Immediate 1:1 transform update — locked directly to wheel/trackpad/120Hz compositor
    applySectionTransforms(scrollPosition);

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

      {/* Background atmosphere using zero-cost radial gradients (no full-screen blur filters) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div
          className="absolute top-[-15%] left-[-12%] w-[60%] h-[55%] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(30,58,138,0.16) 0%, transparent 65%)" }}
        />
        <div
          className="absolute bottom-[10%] right-[-12%] w-[65%] h-[60%] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.09) 0%, transparent 65%)" }}
        />
        <div className="absolute left-1/2 top-0 w-px h-full bg-gradient-to-b from-transparent via-blue-500/15 to-transparent" />
      </div>

      {/* Fixed 3D Projection & Wave canvas backdrop */}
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

      {/* Master snap scrolling container (no preserve-3d flattening trap) */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="scroll-container w-full h-full overflow-y-auto snap-y snap-mandatory relative z-10 select-none pb-0"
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
