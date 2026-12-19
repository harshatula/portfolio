export interface TranslationDict {
  name: string;
  role: string;
  tagline: string;
  exploreBtn: string;
  projectsBtn: string;
  githubBtn: string;
  contactBtn: string;
  scrollIndicator: string;

  navAbout: string;
  navSkills: string;
  navInterests: string;
  navProjects: string;
  navWorkflow: string;
  navContact: string;

  aboutTitle: string;
  specializationLabel: string;
  philosophyLabel: string;
  narrativeText: string;
  philosophyText: string;
  specialValueText: string;

  techTitle: string;
  techSubtitle: string;
  techInstruction: string;

  interestsTitle: string;
  interestsSubtitle: string;

  projectsTitle: string;
  projectsSubtitle: string;
  highlightsLabel: string;
  challengesLabel: string;
  technologiesLabel: string;
  liveDemoBtn: string;
  sourceCodeBtn: string;

  workflowTitle: string;
  workflowSubtitle: string;

  approachTitle: string;
  approachSubtitle: string;

  contactTitle: string;
  contactSubtitle: string;
  footerNote: string;
}

export const LOCALIZATION: Record<"en" | "te", TranslationDict> = {
  en: {
    name: "HARSHA PRANAY",
    role: "Mobile & Web Developer",
    tagline: "Building cross-platform apps with React Native, Expo, and Firebase — focused on clean engineering and responsive design.",
    exploreBtn: "Explore About",
    projectsBtn: "View Projects",
    githubBtn: "GitHub",
    contactBtn: "Contact",
    scrollIndicator: "Scroll to explore",

    navAbout: "About",
    navSkills: "Skills",
    navInterests: "Interests",
    navProjects: "Projects",
    navWorkflow: "Workflow",
    navContact: "Contact",

    aboutTitle: "ABOUT ME",
    specializationLabel: "Focus Areas",
    philosophyLabel: "Engineering Approach",
    narrativeText: "Harsha builds practical, user-focused software across mobile and web—combining reliable data modeling, thoughtful UI hierarchy, and responsive cross-platform layouts.",
    philosophyText: "Pair clean, deterministic logic and maintainable architecture with clear visual hierarchy, purposeful motion, and honest attention to real-world edge cases.",
    specialValueText: "Expo & React Native, React Native Web, Firebase Auth & Cloud Firestore, TypeScript, and bilingual English/Telugu interfaces.",

    techTitle: "TECHNICAL STACK",
    techSubtitle: "Skills & Tooling",
    techInstruction: "Select a category to inspect the tools used across my active mobile and web projects.",

    interestsTitle: "DESIGN & CRAFT",
    interestsSubtitle: "How Interface Details Shape Usability",

    projectsTitle: "SELECTED PROJECTS",
    projectsSubtitle: "Shipped apps and active engineering work",
    highlightsLabel: "Key Features",
    challengesLabel: "Engineering Challenges",
    technologiesLabel: "Built With",
    liveDemoBtn: "Live Web App",
    sourceCodeBtn: "Source Code",

    workflowTitle: "DEVELOPMENT WORKFLOW",
    workflowSubtitle: "From requirements and data modeling to automated web & mobile builds",

    approachTitle: "PRINCIPLES",
    approachSubtitle: "How I approach software projects",

    contactTitle: "GET IN TOUCH",
    contactSubtitle: "Verified channels to reach me or explore my code",
    footerNote: "Built with React, TypeScript, Vite & Tailwind CSS."
  },
  te: {
    name: "హర్ష ప్రణయ్",
    role: "మొబైల్ & వెబ్ డెవలపర్",
    tagline: "React Native, Expo మరియు Firebase తో స్పష్టమైన ఇంజనీరింగ్, రెస్పాన్సివ్ డిజైన్ కలిగిన క్రాస్-ప్లాట్‌ఫారమ్ యాప్‌లను నిర్మిస్తున్నాను.",
    exploreBtn: "నా గురించి",
    projectsBtn: "ప్రాజెక్ట్‌లు చూడండి",
    githubBtn: "GitHub",
    contactBtn: "సంప్రదించండి",
    scrollIndicator: "అన్వేషించడానికి స్క్రోల్ చేయండి",

    navAbout: "గురించి",
    navSkills: "నైపుణ్యాలు",
    navInterests: "ఆసక్తులు",
    navProjects: "ప్రాజెక్ట్‌లు",
    navWorkflow: "వర్క్‌ఫ్లో",
    navContact: "సంప్రదింపు",

    aboutTitle: "నా గురించి",
    specializationLabel: "ప్రధాన విభాగాలు",
    philosophyLabel: "ఇంజనీరింగ్ విధానం",
    narrativeText: "హర్ష మొబైల్ మరియు వెబ్‌లో ఆచరణాత్మక, వినియోగదారు-కేంద్రీకృత సాఫ్ట్‌వేర్‌ను నిర్మిస్తారు—నమ్మదగిన డేటా మోడలింగ్, స్పష్టమైన UI క్రమం మరియు రెస్పాన్సివ్ క్రాస్-ప్లాట్‌ఫారమ్ లేఅవుట్‌లతో.",
    philosophyText: "స్వచ్ఛమైన లాజిక్, నిర్వహించదగిన ఆర్కిటెక్చర్‌ను స్పష్టమైన డిజైన్, ఉద్దేశపూర్వక చలనం మరియు వాస్తవ అవసరాలపై శ్రద్ధతో సమతుల్యం చేయడం.",
    specialValueText: "Expo & React Native, React Native Web, Firebase Auth & Cloud Firestore, TypeScript మరియు ఇంగ్లీష్/తెలుగు ఇంటర్‌ఫేస్‌లు.",

    techTitle: "సాంకేతిక స్టాక్",
    techSubtitle: "నైపుణ్యాలు & సాధనాలు",
    techInstruction: "నా మొబైల్ మరియు వెబ్ ప్రాజెక్ట్‌లలో ఉపయోగించిన సాధనాలను చూడటానికి ఒక విభాగాన్ని ఎంచుకోండి.",

    interestsTitle: "డిజైన్ & క్రాఫ్ట్",
    interestsSubtitle: "ఇంటర్‌ఫేస్ వివరాలు వినియోగదారు అనుభవాన్ని ఎలా మెరుగుపరుస్తాయి",

    projectsTitle: "ఎంపిక చేసిన ప్రాజెక్ట్‌లు",
    projectsSubtitle: "ప్రస్తుత యాప్‌లు మరియు కొనసాగుతున్న ఇంజనీరింగ్ పని",
    highlightsLabel: "ప్రధాన ఫీచర్లు",
    challengesLabel: "ఇంజనీరింగ్ సవాళ్లు",
    technologiesLabel: "ఉపయోగించినవి",
    liveDemoBtn: "లైవ్ వెబ్ యాప్",
    sourceCodeBtn: "సోర్స్ కోడ్",

    workflowTitle: "డెవలప్‌మెంట్ వర్క్‌ఫ్లో",
    workflowSubtitle: "అవసరాల నుండి ఆటోమేటెడ్ వెబ్ & మొబైల్ బిల్డ్‌ల వరకు",

    approachTitle: "సూత్రాలు",
    approachSubtitle: "నేను సాఫ్ట్‌వేర్ ప్రాజెక్ట్‌లను ఎలా నిర్మిస్తాను",

    contactTitle: "సంప్రదించండి",
    contactSubtitle: "నన్ను సంప్రదించడానికి లేదా నా కోడ్ చూడటానికి ధృవీకరించిన మార్గాలు",
    footerNote: "React, TypeScript, Vite & Tailwind CSS తో నిర్మించబడింది."
  }
};
