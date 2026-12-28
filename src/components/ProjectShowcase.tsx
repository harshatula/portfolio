import { PROJECTS } from "../data";
import { LOCALIZATION } from "../localization";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import {
  Check,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Train,
  Search,
  Lock,
  RefreshCw,
  ExternalLink,
  Github,
  RotateCcw,
  PhoneCall,
  Wrench
} from "lucide-react";

interface ProjectShowcaseProps {
  currentLang: "en" | "te";
  activeProjectIndex: number;
  setActiveProjectIndex: (index: number) => void;
}

interface TechDetail {
  role: string;
  scope: string;
  substack: string[];
}

const TECH_DETAILS: Record<string, TechDetail> = {
  "Gemini Live": {
    role: "Native bidirectional audio streaming in Telugu & English (gemini-3.8-live in v16-g38 and gemini-2.5-flash-native-audio in v15).",
    scope: "Voice Engine",
    substack: ["WebSocket Audio", "te-IN / en-IN", "Zero STT→TTS Hop"]
  },
  "Python / ADB": {
    role: "Controls an Android phone over USB ADB and routes 16 kHz Bluetooth HFP/SCO call audio through Windows WDM-KS / PortAudio.",
    scope: "GSM Bridge",
    substack: ["adb_auto_call_v16_g38.py", "BT HFP/SCO", "Call Auto-Answer"]
  },
  "FastAPI": {
    role: "Serves REST APIs, health checks, dashboard endpoints, and the zero-hardware /phone browser call simulator.",
    scope: "Backend API",
    substack: ["/api/health", "/phone UI", "Tool Orchestrator"]
  },
  "SQLite": {
    role: "Primary persistent database storing caller profiles, transcripts, notes, reminders, and high-priority escalation alerts.",
    scope: "Call Memory",
    substack: ["Caller Onboarding", "Notes & Reminders", "Escalation Log"]
  },
  "Open-Meteo": {
    role: "Live weather and India city geocoding tool invoked deterministically mid-call with no API key required.",
    scope: "Live Tool",
    substack: ["get_weather", "City Geocoding", "Zero-Key API"]
  },
  "React & TS": {
    role: "Real-time operations dashboard displaying live calls, callers, reminders, notes, escalation alerts, and bridge status.",
    scope: "Dashboard",
    substack: ["Vite", "TypeScript", "Live Alerts"]
  },
  "Expo": {
    role: "Managed toolchain powering dev server, font loading, web export, and EAS mobile build configuration.",
    scope: "App Runtime",
    substack: ["expo-font", "expo-blur", "EAS Build"]
  },
  "React Native": {
    role: "Shared mobile UI layer across Home, Timetable, Analytics, History, Bunked Details, and Settings screens.",
    scope: "UI Layer",
    substack: ["SafeAreaView", "Animated", "DeviceEventEmitter"]
  },
  "React Native Web": {
    role: "Compiles the same Expo app to a responsive web build hosted on GitHub Pages under a dynamic base URL.",
    scope: "Web Target",
    substack: ["app.config.js", "SPA 404 fallback", "GitHub Pages"]
  },
  "React Navigation": {
    role: "Coordinates native stack screens and a custom floating bottom pill tab bar with deep-link tab handling.",
    scope: "Navigation",
    substack: ["native-stack", "bottom-tabs", "Custom Tab Bar"]
  },
  "Firebase Auth": {
    role: "Email/password and User ID sign-in with platform-appropriate session persistence across web and native.",
    scope: "Authentication",
    substack: ["AsyncStorage", "Password Update", "User-ID Mapping"]
  },
  "Cloud Firestore": {
    role: "Stores per-user attendance marks, subject swaps, notes, holiday overrides, and semester metadata.",
    scope: "Cloud Sync",
    substack: ["users/{uid}", "YYYY-MM-DD Keys", "Map Replacement"]
  },
  "Graph Routing": {
    role: "Exploring shortest-path route evaluation across station nodes and weighted edges.",
    scope: "Concept Area",
    substack: ["Station Nodes", "Edge Weights", "Multi-Stop Paths"]
  },
  "Rail Connectivity": {
    role: "Focus on keeping route data grounded in verified station connections instead of fabricated schedules.",
    scope: "Data Principle",
    substack: ["Verified Links", "Intermediate Stops", "Journey Timelines"]
  },
  "UI Prototyping": {
    role: "Interactive front-end walkthroughs for route selection, seat lock states, and passenger tracking flows.",
    scope: "Interface Design",
    substack: ["Corridor Preview", "Seat Grid States", "Status Feedback"]
  }
};

const SAMPLE_SLOTS = [
  { id: "spa", time: "09:15 AM", subject: "SPA", type: "Class" as const, weight: 1 },
  { id: "esba_lab", time: "10:15 AM", subject: "ES/BA LAB", type: "Lab" as const, weight: 2 },
  { id: "wt", time: "01:00 PM", subject: "WT", type: "Class" as const, weight: 1 }
];

type AllyModeId = "home" | "elder" | "agri" | "shop";

const ALLY_MODES: Record<
  AllyModeId,
  {
    label: string;
    callerEn: string;
    callerTe: string;
    replyEn: string;
    replyTe: string;
    tool: string;
    note: string;
  }
> = {
  home: {
    label: "Daily Home",
    callerEn: "“Remind me at 6 PM to check the terrace water tank.”",
    callerTe: "“సాయంత్రం 6 గంటలకు ట్యాంక్ చూడమని గుర్తు చెయ్యి.”",
    replyEn: "“Reminder saved for 6:00 PM today. Anything else?”",
    replyTe: "“సాయంత్రం 6:00 గంటలకు రిమైండర్ సేవ్ చేశాను.”",
    tool: "set_reminder",
    note: "Saved to SQLite reminders"
  },
  elder: {
    label: "Elder Care",
    callerEn: "“I feel dizzy after taking my tablet—what dose should I take?”",
    callerTe: "“మాత్ర వేసుకున్నాక తల తిరుగుతోంది, ఎంత డోస్ వేసుకోవాలి?”",
    replyEn: "“I can’t advise dosage. I’ve flagged an alert for your family caregiver.”",
    replyTe: "“డోస్ గురించి చెప్పలేను. మీ కుటుంబానికి అలర్ట్ పంపాను.”",
    tool: "escalate_to_human",
    note: "High-priority dashboard alert"
  },
  agri: {
    label: "Agri & Rural",
    callerEn: "“Will it rain today before I irrigate the field?”",
    callerTe: "“ఈరోజు పొలానికి నీరు పెట్టే ముందు వర్షం పడుతుందా?”",
    replyEn: "“Checking live Open-Meteo forecast for your saved city before you water.”",
    replyTe: "“మీ ఊరి కోసం లైవ్ Open-Meteo వాతావరణం చెక్ చేస్తున్నాను.”",
    tool: "get_weather",
    note: "Live Open-Meteo lookup"
  },
  shop: {
    label: "Small Shop",
    callerEn: "“Add 5 bags of sugar to my supplier follow-up list.”",
    callerTe: "“సప్లయర్ లిస్టులో 5 బస్తాల పంచదార చేర్చు.”",
    replyEn: "“Logged under your shop notes for tomorrow’s call-back.”",
    replyTe: "“రేపటి ఫాలో-అప్ కోసం షాప్ నోట్స్‌లో సేవ్ చేశాను.”",
    tool: "save_note",
    note: "Persisted for next call"
  }
};

const cardEntranceVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1] as const
    }
  }
};

function InteractiveTechCard({ tech, color }: { tech: string; color: string; key?: string }) {
  const [isHovered, setIsHovered] = useState(false);
  const details = TECH_DETAILS[tech] || {
    role: "Core component supporting this project.",
    scope: "Module",
    substack: ["Project Stack"]
  };

  return (
    <motion.div
      variants={cardEntranceVariants}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative p-2.5 sm:p-3 rounded-xl bg-white/[0.03] border overflow-hidden flex flex-col justify-between items-start min-h-[64px] sm:min-h-[70px] cursor-pointer transition-colors duration-150"
      style={{
        borderColor: isHovered ? color : "rgba(255, 255, 255, 0.08)",
        boxShadow: isHovered ? `0 8px 20px -6px ${color}` : "none",
        background: isHovered ? "rgba(255, 255, 255, 0.07)" : "rgba(255, 255, 255, 0.03)"
      }}
    >
      <div className="w-full flex items-center justify-between pointer-events-none mb-1">
        <span className="text-[10px] sm:text-[11px] font-mono font-medium text-neutral-200 tracking-wider">
          {tech}
        </span>
        <div
          className="w-1.5 h-1.5 rounded-full transition-opacity duration-150"
          style={{
            backgroundColor: isHovered ? color : "rgba(255, 255, 255, 0.2)"
          }}
        />
      </div>

      <div className="text-left w-full">
        {!isHovered ? (
          <span className="text-[7.5px] sm:text-[8px] font-mono text-neutral-500 uppercase tracking-widest block mt-1 transition-opacity duration-300">
            [ hover to inspect ]
          </span>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-2 mt-1 w-full"
          >
            <p className="text-[9.5px] sm:text-[10px] text-neutral-400 font-sans leading-relaxed font-light">
              {details.role}
            </p>

            <div className="flex items-center gap-1.5">
              <span className="text-[7.5px] font-mono uppercase text-neutral-500">Area:</span>
              <span
                className="text-[7.5px] font-mono px-1.5 py-0.5 rounded text-white bg-white/5 border border-white/10"
                style={{ color, borderColor: `${color}` }}
              >
                {details.scope}
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {details.substack.map((sub, idx) => (
                <span
                  key={idx}
                  className="text-[7.5px] font-mono px-1 py-0.5 rounded bg-white/5 border border-white/5 text-neutral-400"
                >
                  {sub}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default function ProjectShowcase({
  currentLang,
  activeProjectIndex
}: ProjectShowcaseProps) {
  const t = LOCALIZATION[currentLang];
  const currentProject = PROJECTS[activeProjectIndex];

  const [hoveredChallengeIdx, setHoveredChallengeIdx] = useState<number | null>(null);

  // Ally concept preview state
  const [allyMode, setAllyMode] = useState<AllyModeId>("home");
  const [allyLang, setAllyLang] = useState<"en" | "te">("en");

  // Attendance Tracker (Attendify) interactive preview state
  const [simTarget, setSimTarget] = useState<number>(75);
  const [simMarks, setSimMarks] = useState<Record<string, "attended" | "absent">>({});

  // Compute exact Attendify stats from base semester counts + sample timetable actions
  const baseAttended = 14;
  const baseConducted = 18;
  let deltaAttended = 0;
  let deltaConducted = 0;
  SAMPLE_SLOTS.forEach((slot) => {
    const status = simMarks[slot.id];
    if (status) {
      deltaConducted += slot.weight;
      if (status === "attended") deltaAttended += slot.weight;
    }
  });
  const totalAttended = baseAttended + deltaAttended;
  const totalConducted = baseConducted + deltaConducted;
  const overallPct = totalConducted === 0 ? 0 : (totalAttended / totalConducted) * 100;
  const tMath = simTarget / 100;
  const isDanger = totalConducted > 0 && overallPct < simTarget;
  const safeBunks =
    totalConducted > 0 && overallPct >= simTarget
      ? Math.max(0, Math.floor(totalAttended / tMath - totalConducted))
      : 0;
  const classesNeeded =
    isDanger && tMath < 1
      ? Math.max(0, Math.ceil((tMath * totalConducted - totalAttended) / (1 - tMath)))
      : 0;

  // ARTS concept preview state
  const [isRouting, setIsRouting] = useState(false);
  const [computedRoute, setComputedRoute] = useState<string[] | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const [reservedSeats, setReservedSeats] = useState<string[]>(["A1", "B2", "C3"]);
  const [isProcessingReservation, setIsProcessingReservation] = useState(false);
  const [concurrencyLogs, setConcurrencyLogs] = useState<string[]>([
    "[DEMO] Ready for seat-lock state preview."
  ]);
  const [generatingTicket, setGeneratingTicket] = useState(false);
  const [ticketData, setTicketData] = useState<{ txnId: string } | null>(null);

  const prevProject = () => {
    const container = document.querySelector(".scroll-container");
    if (container) {
      const vh = container.clientHeight || window.innerHeight || 800;
      const targetStep = activeProjectIndex > 0 ? 4 + activeProjectIndex - 1 : 3;
      container.scrollTo({ top: targetStep * vh, behavior: "smooth" });
    }
  };

  const nextProject = () => {
    const container = document.querySelector(".scroll-container");
    if (container) {
      const vh = container.clientHeight || window.innerHeight || 800;
      const targetStep =
        activeProjectIndex < PROJECTS.length - 1
          ? 4 + activeProjectIndex + 1
          : 4 + PROJECTS.length;
      container.scrollTo({ top: targetStep * vh, behavior: "smooth" });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 }
    }
  };

  const infoItemVariants = {
    hidden: { opacity: 0, x: -16, y: 10 },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const }
    }
  };

  const deviceVariants = {
    hidden: { opacity: 0, scale: 0.9, y: 30, rotateX: 6 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      rotateX: 0,
      transition: { duration: 0.95, ease: [0.16, 1, 0.3, 1] as const, delay: 0.2 }
    }
  };

  const isAlly = currentProject.id === "ally";
  const isAttendance = currentProject.id === "attendance-tracker";
  const activeAlly = ALLY_MODES[allyMode];

  return (
    <section
      id={`projects-showcase-${activeProjectIndex + 1}`}
      className="relative w-full shrink-0 py-4 sm:py-6 pb-10 px-6 max-w-7xl mx-auto select-none"
    >
      {/* Dynamic subtle ambient glow matched to project accent */}
      <div
        className="absolute right-0 top-1/4 w-[480px] h-[480px] rounded-full pointer-events-none -z-10"
        style={{
          background: isAlly
            ? "radial-gradient(circle, rgba(6,182,212,0.11) 0%, transparent 70%)"
            : isAttendance
            ? "radial-gradient(circle, rgba(16,185,129,0.10) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(37,99,235,0.10) 0%, transparent 70%)"
        }}
      />

      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4">
        <div className="space-y-1.5 text-left">
          <span className="text-[10px] font-mono tracking-widest text-blue-400 uppercase">
            04 . {t.navProjects}
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
            {t.projectsTitle}
          </h2>
          <p className="text-xs text-neutral-400 max-w-xl font-light">
            {t.projectsSubtitle}
          </p>
        </div>

        {PROJECTS.length > 1 && (
          <div className="flex items-center gap-3">
            <button
              onClick={prevProject}
              aria-label="Previous project"
              className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/[0.04] hover:border-white/25 cursor-pointer transition-all duration-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1 font-mono text-[11px]">
              <span className="text-blue-400 font-bold">0{activeProjectIndex + 1}</span>
              <span className="text-neutral-600">/</span>
              <span className="text-neutral-400">0{PROJECTS.length}</span>
            </div>

            <button
              onClick={nextProject}
              aria-label="Next project"
              className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-white/[0.04] hover:border-white/25 cursor-pointer transition-all duration-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Project content split row */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
      >
        {/* Left column */}
        <div data-depth="0.35" className="lg:col-span-7 space-y-5">
          <div className="space-y-4">
            <motion.div variants={infoItemVariants} className="space-y-2 text-left">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-[8.5px] text-blue-400 tracking-[0.3em] uppercase">
                  CASE STUDY {currentProject.number}
                </span>
                {currentProject.status && (
                  <span
                    className={`text-[8.5px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                      isAlly
                        ? "border-cyan-500/35 bg-cyan-500/10 text-cyan-300"
                        : currentProject.liveUrl
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-white/15 bg-white/5 text-neutral-300"
                    }`}
                  >
                    {currentProject.status}
                  </span>
                )}
              </div>

              <h3 className="font-display font-medium text-xl sm:text-2xl lg:text-3xl text-[#E0E0E0] tracking-[0.03em] uppercase leading-tight">
                {currentProject.title}
              </h3>
              <span className="text-[9.5px] font-mono text-neutral-400 tracking-[0.08em] uppercase block">
                {currentProject.subtitle}
              </span>
              <p className="text-[11px] sm:text-xs text-neutral-300 font-sans font-light leading-relaxed pt-1">
                {currentProject.description}
              </p>

              {(currentProject.liveUrl || currentProject.repoUrl) && (
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  {currentProject.liveUrl && (
                    <a
                      href={currentProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/25 text-[10px] font-mono uppercase tracking-wider transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{t.liveDemoBtn}</span>
                    </a>
                  )}
                  {currentProject.repoUrl && (
                    <a
                      href={currentProject.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/15 text-neutral-200 hover:bg-white/10 hover:border-white/30 text-[10px] font-mono uppercase tracking-wider transition-colors"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>{t.sourceCodeBtn}</span>
                    </a>
                  )}
                </div>
              )}
            </motion.div>

            {/* Technologies Badges */}
            <motion.div variants={infoItemVariants} className="space-y-2 text-left">
              <span className="text-[8.5px] font-mono uppercase text-neutral-500 tracking-widest block">
                {t.technologiesLabel} (HOVER TO INSPECT):
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-1">
                {currentProject.technologies.map((tech) => (
                  <InteractiveTechCard
                    key={tech}
                    tech={tech}
                    color={currentProject.accentColor}
                  />
                ))}
              </div>
            </motion.div>

            {/* Highlights */}
            <motion.div variants={infoItemVariants} className="space-y-1.5 text-left">
              <span className="text-[8.5px] font-mono uppercase text-neutral-500 tracking-widest block">
                {t.highlightsLabel}:
              </span>
              <div className="space-y-1.5 max-w-xl">
                {currentProject.highlights.map((highlight, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <div
                      className={`p-0.5 bg-white/5 border border-white/10 mt-0.5 shrink-0 ${
                        isAlly ? "text-cyan-400" : isAttendance ? "text-emerald-400" : "text-blue-400"
                      }`}
                    >
                      <Check className="w-2.5 h-2.5" />
                    </div>
                    <span className="text-[10px] sm:text-[11px] text-neutral-300 font-sans leading-normal font-light">
                      {highlight}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Challenges */}
            <motion.div variants={infoItemVariants} className="space-y-2 pt-1 text-left">
              <span className="text-[9px] font-mono uppercase text-neutral-400 tracking-widest block">
                {t.challengesLabel}:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {currentProject.challenges.map((challenge, idx) => {
                  const isHovered = hoveredChallengeIdx === idx;
                  return (
                    <motion.div
                      key={idx}
                      variants={cardEntranceVariants}
                      onMouseEnter={() => setHoveredChallengeIdx(idx)}
                      onMouseLeave={() => setHoveredChallengeIdx(null)}
                      className="p-3.5 bg-white/5 border rounded-xl flex flex-col justify-between space-y-2 cursor-pointer transition-all duration-300 hover:bg-white/[0.08]"
                      style={{
                        borderColor: isHovered
                          ? currentProject.accentColor
                          : "rgba(255, 255, 255, 0.1)",
                        boxShadow: isHovered
                          ? `0 4px 20px -5px ${currentProject.accentColor}`
                          : "none"
                      }}
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-white/[0.06]">
                        <span className="text-[8.5px] font-mono text-neutral-500 tracking-widest uppercase block">
                          0{idx + 1}
                        </span>
                        <div
                          className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                          style={{
                            backgroundColor: currentProject.accentColor,
                            transform: isHovered ? "scale(1.25)" : "scale(1)"
                          }}
                        />
                      </div>
                      <p className="text-[11px] text-neutral-300 leading-relaxed font-sans font-light">
                        {challenge}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right column: Interactive device preview */}
        <motion.div
          variants={deviceVariants}
          className="lg:col-span-5 flex justify-center w-full"
        >
          <div data-depth="1.25" data-tilt="true" className="will-change-transform w-full flex justify-center">
            <div className="p-[1px] bg-gradient-to-br from-white/25 via-transparent to-transparent rounded-[44px] w-full max-w-[330px]">
            <div className="w-full max-w-[330px] max-h-[550px] aspect-[9/18] relative rounded-[42px] border border-neutral-800 bg-[#070708] shadow-2xl p-3.5 flex flex-col justify-between overflow-hidden">
              {/* Top camera/sensor bar */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-5 flex items-center justify-between px-4 text-[8.5px] font-mono text-neutral-400 z-30 bg-black/80 rounded-full border border-white/5">
                <span>9:41</span>
                <div className="w-3 h-3 rounded-full bg-neutral-900 border border-white/10" />
                <span>100%</span>
              </div>

              <div className="flex-1 min-h-0 w-full flex flex-col justify-between pt-7 pb-2 relative z-10 overflow-y-auto thin-scrollbar pr-0.5">
                {isAlly ? (
                  /* PROJECT 01: ALLY CALL & TOOL-CALLING DEMO */
                  <div className="flex-1 flex flex-col justify-between h-full space-y-2.5 mt-1">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <PhoneCall className="w-3 h-3 text-cyan-400" />
                          <span>ALLY</span>
                        </span>
                        <span className="text-[7px] font-mono text-neutral-500 uppercase tracking-widest">
                          Mock call preview
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAllyLang((l) => (l === "en" ? "te" : "en"))}
                        className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 font-mono text-[8px] cursor-pointer hover:bg-cyan-500/25"
                      >
                        {allyLang === "en" ? "EN → తె" : "తె → EN"}
                      </button>
                    </div>

                    {/* Active Call Banner */}
                    <div className="p-2.5 rounded-xl border border-cyan-500/25 bg-[#040404]/95 flex items-center justify-between">
                      <div className="text-left">
                        <span className="text-[7px] font-mono uppercase tracking-widest text-cyan-400 block">
                          GSM / /PHONE BRIDGE
                        </span>
                        <span className="text-[9.5px] font-mono text-white font-semibold">
                          {allyLang === "en" ? "Telugu & English · Active" : "తెలుగు & ఇంగ్లీష్ · కాల్"}
                        </span>
                      </div>
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                    </div>

                    {/* 4 Real Modes */}
                    <div className="space-y-1.5 text-left">
                      <span className="text-[7px] font-mono uppercase text-neutral-500 tracking-wider block">
                        MODES (backend/app/modes.py)
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(Object.keys(ALLY_MODES) as AllyModeId[]).map((modeKey) => {
                          const active = allyMode === modeKey;
                          return (
                            <button
                              key={modeKey}
                              type="button"
                              onClick={() => setAllyMode(modeKey)}
                              className={`px-2 py-1.5 rounded-lg border font-mono text-[8px] cursor-pointer transition-colors text-left ${
                                active
                                  ? "bg-cyan-500/20 border-cyan-400/60 text-cyan-200 font-semibold"
                                  : "bg-white/[0.03] border-white/10 text-neutral-400 hover:text-white"
                              }`}
                            >
                              {ALLY_MODES[modeKey].label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Transcript Snippet */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${allyMode}-${allyLang}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="space-y-2 text-left flex-1 flex flex-col justify-center"
                      >
                        <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-1">
                          <span className="text-[7px] font-mono uppercase tracking-widest text-neutral-500 block">
                            CALLER
                          </span>
                          <p className={`text-[9.5px] text-neutral-200 leading-snug ${allyLang === "te" ? "font-sans" : "font-sans font-light"}`}>
                            {allyLang === "en" ? activeAlly.callerEn : activeAlly.callerTe}
                          </p>
                        </div>

                        <div className="p-2.5 rounded-xl bg-cyan-950/25 border border-cyan-500/30 space-y-1">
                          <span className="text-[7px] font-mono uppercase tracking-widest text-cyan-400 block">
                            ALLY
                          </span>
                          <p className={`text-[9.5px] text-cyan-50 leading-snug ${allyLang === "te" ? "font-sans" : "font-sans font-light"}`}>
                            {allyLang === "en" ? activeAlly.replyEn : activeAlly.replyTe}
                          </p>
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Deterministic tool call chip */}
                    <div className="p-2 rounded-xl border border-white/10 bg-[#040404]/95 text-left space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[8px] font-mono text-cyan-300">
                          <Wrench className="w-2.5 h-2.5" />
                          {activeAlly.tool}()
                        </span>
                        <span className="text-[6.5px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                          DEMO
                        </span>
                      </div>
                      <span className="text-[7.5px] font-mono text-neutral-500 block">
                        {activeAlly.note}
                      </span>
                    </div>
                  </div>
                ) : isAttendance ? (
                  /* PROJECT 01: REAL ATTENDIFY LOGIC PREVIEW */
                  <div className="flex-1 flex flex-col justify-between h-full space-y-2 mt-1">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider block">
                          ATTENDIFY
                        </span>
                        <span className="text-[7px] font-mono text-neutral-500 uppercase tracking-widest">
                          Interactive preview
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSimMarks({})}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 border border-white/10 text-neutral-400 hover:text-white font-mono text-[8px] cursor-pointer"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        Reset
                      </button>
                    </div>

                    {/* Hero percentage + target pills */}
                    <div className="p-3 rounded-xl border border-white/10 bg-[#040404]/95 text-center space-y-1.5">
                      <span className="text-[7.5px] font-mono uppercase tracking-widest text-neutral-500 block">
                        CURRENT ATTENDANCE ({totalAttended}/{totalConducted})
                      </span>
                      <div
                        className={`text-3xl font-display font-bold tracking-tight ${
                          isDanger ? "text-red-500" : "text-emerald-400"
                        }`}
                      >
                        {overallPct.toFixed(1)}%
                      </div>
                      <div className="flex items-center justify-center gap-1.5 pt-1">
                        <span className="text-[7.5px] font-mono text-neutral-500 uppercase mr-1">
                          Target:
                        </span>
                        {[75, 80, 85].map((pct) => (
                          <button
                            key={pct}
                            type="button"
                            onClick={() => setSimTarget(pct)}
                            className={`px-2 py-0.5 rounded font-mono text-[8px] border cursor-pointer transition-colors ${
                              simTarget === pct
                                ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-bold"
                                : "bg-white/5 border-white/10 text-neutral-400 hover:text-white"
                            }`}
                          >
                            {pct}%
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Real sample timetable slots */}
                    <div className="space-y-1.5 text-left">
                      <span className="text-[7.5px] font-mono uppercase text-neutral-500 tracking-wider block">
                        SAMPLE TIMETABLE · CSM B
                      </span>
                      {SAMPLE_SLOTS.map((slot) => {
                        const status = simMarks[slot.id];
                        const projAttendPct = (
                          ((totalAttended + slot.weight) / (totalConducted + slot.weight)) *
                          100
                        ).toFixed(1);
                        const projBunkPct = (
                          (totalAttended / (totalConducted + slot.weight)) *
                          100
                        ).toFixed(1);
                        return (
                          <div
                            key={slot.id}
                            className="p-2 rounded-lg border border-white/10 bg-[#040404]/95 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <div className="min-w-0">
                                <span className="text-[9.5px] font-mono font-semibold text-white truncate block">
                                  {slot.subject}
                                </span>
                                <span className="text-[7.5px] font-mono text-neutral-500">
                                  {slot.time}
                                </span>
                              </div>
                              <span
                                className={`text-[7px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${
                                  slot.type === "Lab"
                                    ? "text-amber-300 border-amber-500/30 bg-amber-500/10"
                                    : "text-neutral-400 border-white/10 bg-white/5"
                                }`}
                              >
                                {slot.type === "Lab" ? "LAB ×2" : "CLASS ×1"}
                              </span>
                            </div>

                            {!status ? (
                              <>
                                <div className="flex items-center justify-between text-[7px] font-mono text-neutral-500">
                                  <span>IF BUNK: {projBunkPct}%</span>
                                  <span>IF ATTEND: {projAttendPct}%</span>
                                </div>
                                <div className="grid grid-cols-2 gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSimMarks((prev) => ({ ...prev, [slot.id]: "absent" }))
                                    }
                                    className="py-1 rounded border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-300 font-mono text-[7.5px] cursor-pointer"
                                  >
                                    ✕ BUNK
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSimMarks((prev) => ({ ...prev, [slot.id]: "attended" }))
                                    }
                                    className="py-1 rounded border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-mono text-[7.5px] cursor-pointer"
                                  >
                                    ✓ ATTEND
                                  </button>
                                </div>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setSimMarks((prev) => {
                                    const next = { ...prev };
                                    delete next[slot.id];
                                    return next;
                                  })
                                }
                                className="w-full py-1 rounded border border-white/10 bg-white/5 hover:bg-white/10 text-neutral-300 font-mono text-[7.5px] cursor-pointer"
                              >
                                ↩ UNDO {status === "absent" ? "BUNK" : "ATTEND"}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Action plan banner matching DashboardScreen.js */}
                    <div className="text-left">
                      <AnimatePresence mode="wait">
                        {isDanger ? (
                          <motion.div
                            key="critical"
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            className="p-2.5 border border-red-500/30 bg-red-950/25 space-y-1 rounded-xl"
                          >
                            <div className="flex items-center gap-1.5 text-red-400 font-bold text-[8.5px] uppercase font-mono">
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              <span>CRITICAL ZONE</span>
                            </div>
                            <p className="text-[8.5px] text-neutral-300 leading-snug font-sans font-light">
                              Attend the next{" "}
                              <span className="font-semibold text-red-400">
                                {classesNeeded} {classesNeeded === 1 ? "class" : "classes"}
                              </span>{" "}
                              consecutively to reach {simTarget}%.
                            </p>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="safe"
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            className="p-2.5 border border-emerald-500/30 bg-emerald-950/20 space-y-1 rounded-xl"
                          >
                            <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[8.5px] uppercase font-mono">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              <span>SAFE ZONE</span>
                            </div>
                            <p className="text-[8.5px] text-neutral-300 leading-snug font-sans font-light">
                              <span className="font-semibold text-emerald-400">{safeBunks}</span>{" "}
                              safe {safeBunks === 1 ? "bunk" : "bunks"} available before dropping
                              below {simTarget}%.
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                ) : (
                  /* PROJECT 02: ARTS CONCEPT PREVIEW */
                  <div className="flex-1 flex flex-col justify-between h-full space-y-3 mt-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                      <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider flex items-center gap-1">
                        <Train className="w-3.5 h-3.5 text-blue-400" />
                        <span>ARTS PREVIEW</span>
                      </span>
                      <span className="text-[7.5px] font-mono px-1.5 py-0.5 bg-blue-900/40 border border-blue-500/30 text-blue-300 rounded">
                        CONCEPT DEMO
                      </span>
                    </div>

                    {/* Illustrative route preview */}
                    <div className="bg-[#040404]/95 border border-white/10 p-2.5 text-left space-y-2 rounded-xl">
                      <div className="flex items-center justify-between text-[7.5px] font-mono text-neutral-500 uppercase tracking-widest leading-none">
                        <span>Illustrative corridor</span>
                        {isRouting && <span className="text-blue-400 animate-pulse">previewing...</span>}
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono text-white">
                        <div className="bg-white/5 border border-white/10 p-1.5 flex flex-col rounded">
                          <span className="text-[7px] text-neutral-500">ORIGIN</span>
                          <span className="truncate">Secunderabad (SC)</span>
                        </div>
                        <div className="bg-white/5 border border-white/10 p-1.5 flex flex-col rounded">
                          <span className="text-[7px] text-neutral-500">DESTINATION</span>
                          <span className="truncate">Vijayawada (BZA)</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setIsRouting(true);
                          setComputedRoute(null);
                          setTimeout(() => {
                            setIsRouting(false);
                            setComputedRoute(["SC", "WGL", "BZA"]);
                          }, 700);
                        }}
                        disabled={isRouting}
                        className="w-full py-1.5 text-[8.5px] font-mono font-semibold uppercase bg-blue-600/20 border border-blue-500/40 hover:bg-blue-600/30 text-blue-300 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5 transition-all rounded"
                      >
                        <Search className="w-3 h-3 text-blue-400" />
                        <span>{isRouting ? "CALCULATING ROUTE..." : "PREVIEW ROUTE PATH"}</span>
                      </button>

                      {computedRoute && (
                        <div className="text-[9px] font-mono text-white pt-1.5 pb-1 flex flex-col items-center justify-center border-t border-white/5 bg-blue-500/5 rounded">
                          <span className="text-[7px] text-blue-400 font-bold tracking-wider">
                            SAMPLE CORRIDOR (MOCK UI)
                          </span>
                          <div className="flex items-center gap-1.5 mt-1 font-bold">
                            <span>{computedRoute[0]}</span>
                            <span className="text-blue-500">→</span>
                            <span className="text-neutral-300 font-light">{computedRoute[1]}</span>
                            <span className="text-blue-500">→</span>
                            <span>{computedRoute[2]}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Seat selection lock-state concept */}
                    <div className="bg-[#040404]/95 border border-white/10 p-2.5 text-left space-y-1.5 rounded-xl">
                      <div className="flex items-center justify-between text-[7.5px] font-mono text-neutral-500 uppercase tracking-widest leading-none">
                        <span>Seat state demo</span>
                        <span className="text-[7px] text-neutral-400 flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5 text-yellow-500" />
                          <span>LOCK FLOW</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1 pt-1 pb-0.5">
                        {["A1", "A2", "B1", "B2", "B3", "C1", "C2", "C3"].map((seat) => {
                          const isReserved = reservedSeats.includes(seat);
                          const isSelected = selectedSeat === seat;
                          return (
                            <button
                              key={seat}
                              type="button"
                              onClick={() => {
                                if (isReserved) {
                                  setConcurrencyLogs((prev) => [
                                    ...prev.slice(-2),
                                    `[DEMO] Seat ${seat} already held.`
                                  ]);
                                  return;
                                }
                                setSelectedSeat(seat);
                                setIsProcessingReservation(true);
                                setConcurrencyLogs((prev) => [
                                  ...prev.slice(-2),
                                  `[DEMO] Locking seat ${seat}...`
                                ]);
                                setTimeout(() => {
                                  setIsProcessingReservation(false);
                                  setReservedSeats((prev) => [...prev, seat]);
                                  setSelectedSeat(null);
                                  setConcurrencyLogs((prev) => [
                                    ...prev.slice(-2),
                                    `[DEMO] Seat ${seat} marked reserved.`
                                  ]);
                                }, 650);
                              }}
                              disabled={isProcessingReservation}
                              className={`py-1 text-[8.5px] font-mono text-center cursor-pointer transition-all border rounded ${
                                isReserved
                                  ? "bg-neutral-900 border-neutral-800 text-neutral-600 cursor-not-allowed"
                                  : isSelected
                                  ? "bg-yellow-500/20 border-yellow-400 text-yellow-300 animate-pulse"
                                  : "bg-white/5 border-white/10 hover:border-blue-400 hover:bg-blue-500/10 text-neutral-300"
                              }`}
                            >
                              {seat}
                            </button>
                          );
                        })}
                      </div>

                      <div className="bg-black/90 rounded border border-white/5 p-1.5 text-[7.5px] font-mono text-neutral-400 space-y-0.5 max-h-[42px] overflow-hidden leading-snug">
                        {concurrencyLogs.map((log, index) => (
                          <div key={index} className="truncate select-text">
                            <span className="text-blue-500 font-bold">&gt;</span> {log}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Sample slip preview */}
                    <div className="flex-1 flex flex-col justify-end">
                      <AnimatePresence mode="wait">
                        {ticketData ? (
                          <motion.div
                            key="ticket"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-2 border border-blue-500/30 bg-blue-950/20 text-left flex items-center justify-between gap-2 rounded-xl"
                          >
                            <div className="flex-1 space-y-0.5">
                              <span className="text-[7.5px] font-mono text-blue-400 tracking-wider block uppercase font-bold">
                                SAMPLE SLIP · DEMO ONLY
                              </span>
                              <div className="text-[7.5px] font-mono text-neutral-300">
                                <span className="text-neutral-500">REF:</span> {ticketData.txnId}
                              </div>
                              <button
                                type="button"
                                onClick={() => setTicketData(null)}
                                className="text-[7px] font-mono hover:text-white text-blue-400 uppercase px-1.5 py-0.5 bg-white/5 border border-white/10 rounded cursor-pointer mt-1"
                              >
                                Reset
                              </button>
                            </div>

                            <div className="w-10 h-10 border border-blue-500/40 p-1 bg-white/10 shrink-0 rounded">
                              <div className="grid grid-cols-4 gap-0.5 w-full h-full opacity-90">
                                {[1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1].map((val, idx) => (
                                  <div
                                    key={idx}
                                    className={`w-full h-full ${val === 1 ? "bg-white" : "bg-transparent"}`}
                                  />
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setGeneratingTicket(true);
                              setTimeout(() => {
                                setGeneratingTicket(false);
                                setTicketData({
                                  txnId: `DEMO-${Math.floor(100000 + Math.random() * 900000)}`
                                });
                              }, 750);
                            }}
                            disabled={generatingTicket}
                            className="w-full py-2 border border-white/10 hover:border-blue-500/40 hover:bg-blue-500/10 text-neutral-300 font-mono text-[8.5px] tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all leading-none rounded-xl"
                          >
                            {generatingTicket ? (
                              <>
                                <RefreshCw className="w-3 h-3 text-blue-400 animate-spin" />
                                <span>CREATING SAMPLE SLIP...</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3 text-blue-400" />
                                <span>PREVIEW SAMPLE SLIP</span>
                              </>
                            )}
                          </button>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}
              </div>

              <div className="w-24 h-1 rounded-full bg-neutral-700 mx-auto mt-1" />
            </div>
          </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
