import { Project, SkillNode, CreativeInterest, WorkflowStep } from "./types";

export const PROJECTS: Project[] = [
  {
    id: "ally",
    number: "01",
    title: "Ally — Voice Assistant Inside Any Phone Call",
    subtitle: "Team TechForage · Aavishkaar 48-Hour Hackathon (Dec 2026) · Telugu & English",
    description:
      "Turns an ordinary phone call into a bilingual, memory-aware voice assistant—no app, no smart speaker, and no internet needed on the caller's side. Recognizes returning callers in SQLite, switches naturally between Telugu and English (including Tenglish), and executes deterministic tools mid-call.",
    status: "Hackathon Prototype · Public Repo",
    repoUrl: "https://github.com/harshatula/Ally",
    highlights: [
      "Dual-Path Voice Pipeline: Live GSM/VoLTE bridge via Android USB ADB + Bluetooth HFP/SCO 16 kHz to Gemini Live native audio, plus a zero-hardware /phone browser simulator using Groq Whisper STT backup and edge-tts.",
      "Persistent Caller Memory: SQLite stores caller profiles, transcripts, notes, reminders, and escalation alerts so returning callers are greeted by name across calls.",
      "4 Audience Modes: Tailored prompts and tools for Daily Home, Elder Care, Agri & Rural, and Small Shop workflows.",
      "Deterministic Tool Calling & Privacy: Live clock, Open-Meteo weather/geocoding, notes, reminders, AGMARKNET-ready mandi lookup, human escalation alerts, and an optional masked Google Sheets mirror."
    ],
    challenges: [
      "Streaming 16 kHz bidirectional audio cleanly over a Windows Bluetooth HFP/SCO link without adding an extra STT→TTS latency hop.",
      "Designing safe deterministic tool wrappers and escalation alerts instead of letting the LLM fabricate medical or pesticide dosages.",
      "Making the entire prototype evaluable without phone hardware via FastAPI, the React dashboard, and the /phone fallback UI."
    ],
    technologies: [
      "Gemini Live",
      "Python / ADB",
      "FastAPI",
      "SQLite",
      "Open-Meteo",
      "React & TS"
    ],
    accentColor: "rgba(6, 182, 212, 0.65)"
  },
  {
    id: "attendance-tracker",
    number: "02",
    title: "Attendance Tracker (Attendify)",
    subtitle: "Cross-Platform Student Attendance App · Expo, React Native Web & Firebase",
    description:
      "A cross-platform student attendance tracker (branded Attendify on sign-in) built with Expo, React Native Web, and Cloud Firestore. Track daily classes and labs against a customizable target percentage, preview the impact before marking, and sync across devices.",
    status: "Live · Public Repo",
    liveUrl: "https://harshatula.github.io/Attendance-Tracker/",
    repoUrl: "https://github.com/harshatula/Attendance-Tracker",
    highlights: [
      "Weighted Timetable Tracking: Counts Class (×1) and Lab (×2) slots while excluding Break and Activity periods, with live If Attend / If Bunk projections.",
      "Safe & Critical Zone Planner: Shows safe bunks remaining above target or consecutive classes and estimated class days needed to recover.",
      "Flexible Semester Controls: Includes subject swaps, per-class notes, Holiday Mode overrides, Saturday Mirrors, prior attendance % import, and Start Fresh reset.",
      "Cloud Sync & Web Deployment: Per-user Firebase Auth and Firestore sync with local YYYY-MM-DD key migration, semester pruning, and GitHub Pages CI/CD."
    ],
    challenges: [
      "Migrating legacy ISO timestamp keys to local-timezone YYYY-MM-DD keys so attendance stays aligned across mobile devices and browsers.",
      "Replacing top-level Firestore maps cleanly when undoing or deleting class marks so reverted entries are removed in the cloud.",
      "Keeping the timetable, Saturday Mirrors, and Settings layouts responsive across Android, iOS Safari, and GitHub Pages subpath hosting."
    ],
    technologies: [
      "Expo",
      "React Native",
      "React Native Web",
      "React Navigation",
      "Firebase Auth",
      "Cloud Firestore"
    ],
    accentColor: "rgba(16, 185, 129, 0.65)"
  },
  {
    id: "arts",
    number: "03",
    title: "ARTS — Rail Routing & Tracking",
    subtitle: "Advanced Rail Routing And Tracking System · Private Repository",
    description:
      "An ongoing railway routing and tracking project focused on modeling station connectivity, evaluating multi-stop route options, and designing clear passenger-facing tracking interfaces. The repository is kept private while core work continues.",
    status: "Private · In Development",
    highlights: [
      "Connectivity-First Routing: Structuring route evaluation around verified railway station connections rather than fabricated schedules.",
      "Tracking Experience: Designing clear station-to-station status timelines and journey overview layouts for mobile viewports.",
      "Booking State Exploration: Prototyping seat selection and reservation state flows to handle conflicting selection attempts cleanly.",
      "Interactive Concept Preview: Paired with an illustrative front-end corridor and lock-state simulator on this page."
    ],
    challenges: [
      "Keeping station metadata and multi-hop routing logic grounded in accurate, verifiable rail connectivity.",
      "Presenting complex route chains, intermediate stops, and status transitions clearly on compact screens.",
      "Modeling seat-selection state transitions cleanly so concurrent requests cannot leave inconsistent booking states."
    ],
    technologies: [
      "Graph Routing",
      "Rail Connectivity",
      "UI Prototyping"
    ],
    accentColor: "rgba(59, 130, 246, 0.65)"
  }
];

export const SKILL_NODES: SkillNode[] = [
  // Mobile & Cross-Platform
  { name: "React Native", category: "mobile", angle: 0, radius: 180, y: -40, size: 10, speed: 0.005 },
  { name: "Expo", category: "mobile", angle: 1.2, radius: 190, y: -10, size: 9, speed: 0.006 },
  { name: "React Navigation", category: "mobile", angle: 2.4, radius: 170, y: 30, size: 8, speed: 0.004 },
  { name: "React Native Web", category: "mobile", angle: 3.6, radius: 210, y: -60, size: 8, speed: 0.007 },
  { name: "Safe Area UI", category: "mobile", angle: 4.8, radius: 190, y: 15, size: 9, speed: 0.005 },

  // Backend & Cloud
  { name: "Firebase Auth", category: "backend", angle: 0.5, radius: 240, y: 80, size: 9, speed: -0.004 },
  { name: "Cloud Firestore", category: "backend", angle: 1.8, radius: 250, y: -20, size: 10, speed: -0.005 },
  { name: "AsyncStorage", category: "backend", angle: 3.1, radius: 230, y: 40, size: 8, speed: -0.003 },
  { name: "Security Rules", category: "backend", angle: 4.4, radius: 260, y: -80, size: 8, speed: -0.006 },

  // Web & Development Workflow
  { name: "TypeScript", category: "workflow", angle: 0.9, radius: 150, y: -120, size: 10, speed: 0.008 },
  { name: "JavaScript", category: "workflow", angle: 2.0, radius: 160, y: 100, size: 9, speed: 0.007 },
  { name: "React & Vite", category: "workflow", angle: 3.0, radius: 195, y: -50, size: 9, speed: -0.004 },
  { name: "Tailwind CSS", category: "workflow", angle: 4.0, radius: 205, y: 65, size: 8, speed: 0.005 },
  { name: "Git & GitHub", category: "workflow", angle: 4.9, radius: 220, y: -90, size: 9, speed: 0.006 },
  { name: "GitHub Actions", category: "workflow", angle: 5.7, radius: 210, y: -20, size: 8, speed: -0.004 },

  // Localization
  { name: "Runtime i18n", category: "localization", angle: 1.5, radius: 280, y: 60, size: 9, speed: 0.003 },
  { name: "English & Telugu UI", category: "localization", angle: 3.5, radius: 270, y: -70, size: 10, speed: -0.004 },
  { name: "Typography Scaling", category: "localization", angle: 5.2, radius: 290, y: 20, size: 8, speed: 0.005 }
];

export const CREATIVE_INTERESTS: CreativeInterest[] = [
  {
    title: "Device-Adaptive Interfaces",
    subtitle: "Layouts That Respect Hardware Geometry",
    description:
      "Designing cross-platform screens that adapt cleanly to safe areas, notches, display cutouts, and varying mobile and desktop viewports.",
    details: ["Safe-area insets", "Mobile & web parity", "Responsive breakpoints"],
    icon: "Smartphone",
    color: "#3B82F6"
  },
  {
    title: "Layered Surface Design",
    subtitle: "Hierarchy Through Contrast & Depth",
    description:
      "Building calm, high-contrast interfaces that rely on clear typography, restrained borders, and subtle depth instead of visual clutter.",
    details: ["Subtle translucency", "Crisp hairline borders", "Balanced contrast"],
    icon: "Layers",
    color: "#FFFFFF"
  },
  {
    title: "Purposeful Motion",
    subtitle: "Tactile Feedback & Spring Transitions",
    description:
      "Using spring transitions and subtle state cues so taps, navigation changes, and data updates feel responsive without distracting from the content.",
    details: ["Spring navigation states", "State-change feedback", "Reduced visual noise"],
    icon: "Activity",
    color: "#10B981"
  },
  {
    title: "Dark-First Visual Systems",
    subtitle: "Focused Low-Glare Environments",
    description:
      "Crafting dark interfaces accented sparingly with functional color—such as emerald for safe status and red for threshold alerts.",
    details: ["Semantic accent colors", "Readable monospace data", "High-contrast themes"],
    icon: "Flame",
    color: "#EF4444"
  },
  {
    title: "Clear Interactive Previews",
    subtitle: "Explaining Systems Through Direct Use",
    description:
      "Turning complex rules—like weighted attendance projections and route flows—into compact interactive views users can test immediately.",
    details: ["Live state calculators", "Clear empty & error states", "Minimal onboarding friction"],
    icon: "BookOpen",
    color: "#F59E0B"
  }
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    title: "Requirements & Scope",
    subtitle: "Defining Real Constraints",
    description:
      "Mapping user workflows, core calculations, edge cases, and data boundaries before writing application code.",
    icon: "FileText"
  },
  {
    title: "UI & Data Modeling",
    subtitle: "Structure Before Polish",
    description:
      "Sketching screen hierarchy, navigation stacks, and clean key structures (such as local YYYY-MM-DD schedule records).",
    icon: "Calendar"
  },
  {
    title: "Cross-Platform Architecture",
    subtitle: "Shared Core, Platform-Aware Edges",
    description:
      "Building shared React Native / Expo components and context state while isolating native-only bridges safely for web builds.",
    icon: "Cpu"
  },
  {
    title: "Firebase Auth & Firestore",
    subtitle: "Per-User Cloud Sync",
    description:
      "Connecting authentication persistence, user-scoped Firestore documents, clean map updates, and migration guards.",
    icon: "Cloud"
  },
  {
    title: "Runtime Localization",
    subtitle: "English & Telugu Support",
    description:
      "Organizing structured translation dictionaries and checking font rendering and wrapping across English and Telugu text.",
    icon: "Languages"
  },
  {
    title: "Device & Web Verification",
    subtitle: "Testing Real Viewports",
    description:
      "Verifying interactive flows, scroll behavior, type checks, production builds, and live deployed routes before sharing.",
    icon: "ShieldCheck"
  },
  {
    title: "EAS Build Profiles",
    subtitle: "Structured Mobile Releases",
    description:
      "Maintaining development, internal preview APK, and production build profiles through EAS configuration.",
    icon: "Hammer"
  },
  {
    title: "Automated Web Deployment",
    subtitle: "CI/CD Pipelines",
    description:
      "Shipping web exports automatically through GitHub Actions to GitHub Pages on pushes to main.",
    icon: "Send"
  }
];

export const APPROACH_PRINCIPLES = [
  {
    title: "Iterative Shipping",
    desc: "Delivering small, working improvements backed by real checks rather than oversized rewrites."
  },
  {
    title: "Accurate Data First",
    desc: "Using deterministic formulas and verified inputs instead of hardcoded vanity numbers or fabricated claims."
  },
  {
    title: "Clean Architecture",
    desc: "Respecting existing frameworks, keeping platform-specific code isolated, and avoiding unnecessary dependencies."
  },
  {
    title: "Polished Usability",
    desc: "Prioritizing legible typography, responsive spacing, clear status colors, and smooth interaction states."
  }
];
