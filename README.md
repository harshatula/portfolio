# Harsha Pranay — Portfolio

[![Deploy Portfolio to GitHub Pages](https://github.com/harshatula/portfolio/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/harshatula/portfolio/actions/workflows/deploy-pages.yml)

An interactive portfolio for **Harsha Pranay** showcasing cross-platform mobile and web projects, technical tooling, design principles, and development workflow, built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

**Live Site:** [https://harshatula.github.io/portfolio/](https://harshatula.github.io/portfolio/)

---

## Highlights

- **Interactive 3D-Inspired Layout:** Snap-scrolling sections with perspective transitions, a custom canvas backdrop (`CanvasScene`), and a desktop helical side rail alongside the top navigation bar.
- **Bilingual English / Telugu (`EN | తె`) Toggle:** Runtime language switch in the header wired across navigation, hero, about, skills, design & craft, projects, workflow, contact, and footer copy.
- **Selected Projects with Interactive Previews:**
  - **Ally — Voice Assistant Inside Any Phone Call** ([Source Code](https://github.com/harshatula/Ally)) — Team TechForage hackathon project (Aavishkaar 48-Hour Hackathon, Dec 2026) pairing a bilingual Telugu/English Gemini Live GSM bridge with a FastAPI + SQLite + `/phone` browser fallback and React dashboard; includes a mock 4-mode call & tool-calling preview.
  - **Attendance Tracker (Attendify)** — Live cross-platform Expo + React Native Web + Firebase app ([Live Web App](https://harshatula.github.io/Attendance-Tracker/) · [Source Code](https://github.com/harshatula/Attendance-Tracker)), paired with an interactive preview using the app's real `Class (×1)` / `Lab (×2)` weighting, safe-bunk, and classes-needed formulas.
  - **ARTS — Advanced Rail Routing And Tracking System** — Private, in-development railway routing and tracking project, paired with a clearly labeled illustrative route and seat-state concept demo.
- **Skills & Workflow:** Categorized stack explorer with radar visualization (`recharts`) showing relative focus areas across active projects, plus an interactive 8-step development workflow timeline.
- **Verified Contact Links:** Direct email (`harshapranaytula@gmail.com`), LinkedIn (`harsha-pranay-tula`), and GitHub (`@harshatula`). Missing resume links are intentionally omitted until a PDF is hosted.

---

## Tech Stack

| Layer | Libraries / Tools |
| --- | --- |
| Framework | React `^19.0.1`, TypeScript `~5.8.2`, Vite `^6.2.3` |
| Styling | Tailwind CSS `^4.1.14`, `@tailwindcss/vite` |
| Animation & Icons | `motion` `^12.23.24`, `gsap` `^3.15.0`, `lucide-react` `^0.546.0` |
| Visualization | `recharts` `^3.8.1`, HTML5 Canvas (`CanvasScene.tsx`) |
| Hosting | GitHub Pages via GitHub Actions |

---

## Project Structure

```text
portfolio/
├── index.html                  # Document metadata and Google Fonts links
├── metadata.json               # App name and description metadata
├── src/
│   ├── App.tsx                 # Snap-scroll layout, helical rail, lang state, footer
│   ├── main.tsx                # React entry point
│   ├── index.css               # Tailwind v4 theme tokens and custom styles
│   ├── data.ts                 # Projects, skills, design interests, workflow steps
│   ├── localization.ts         # English and Telugu runtime copy dictionary
│   ├── types.ts                # Shared TypeScript interfaces
│   └── components/
│       ├── Navigation.tsx      # Sticky header with section nav and EN/తె toggle
│       ├── LandingSection.tsx  # Hero intro and primary navigation/GitHub CTAs
│       ├── AboutSection.tsx    # Profile summary, approach, and core highlights
│       ├── TechnicalSection.tsx# Categorized stack tags and focus-area radar chart
│       ├── InterestsSection.tsx# Design and UI engineering focus areas
│       ├── ProjectShowcase.tsx # Project case studies and interactive device previews
│       ├── WorkflowSection.tsx # Interactive 8-step development timeline
│       ├── ContactSection.tsx  # Verified email and GitHub links
│       ├── CanvasScene.tsx     # Background particle, helix, and wave canvas
│       └── CustomCursor.tsx    # Magnetic pointer overlay for desktop devices
├── package.json                # Scripts and dependencies
├── tsconfig.json               # TypeScript compiler configuration
└── vite.config.ts              # Vite + React + Tailwind configuration
```

---

## Run Locally

### Prerequisites

- **Node.js 20+** and **npm**

```bash
git clone https://github.com/harshatula/portfolio.git
cd portfolio
npm install
npm run dev
```

No environment variables or API keys are required to run this portfolio.

### Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port `3000` |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Deployment

Every push to `main` or `master` (or a manual run via **Actions → Deploy Portfolio to GitHub Pages**) runs [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml), which type-checks, builds with `VITE_BASE_PATH=/${{ github.event.repository.name }}/`, adds `.nojekyll` and `404.html`, and deploys `dist/` to GitHub Pages.

---

## Notes

- Because `VITE_BASE_PATH` is read dynamically from the repository name, the Pages build works cleanly even if the repository is renamed later.
- To add a downloadable resume later, place the PDF at `public/resume.pdf` and wire the button in `src/components/LandingSection.tsx` and `src/components/ContactSection.tsx`.
