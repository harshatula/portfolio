import { LOCALIZATION } from "../localization";
import { motion } from "motion/react";
import { Smartphone, Shield, Sparkles, Languages } from "lucide-react";

interface AboutSectionProps {
  currentLang: "en" | "te";
}

export default function AboutSection({ currentLang }: AboutSectionProps) {
  const t = LOCALIZATION[currentLang];

  const highlights = [
    {
      icon: Smartphone,
      title: currentLang === "en" ? "Cross-Platform Mobile" : "క్రాస్-ప్లాట్‌ఫారమ్ మొబైల్",
      desc: currentLang === "en" ? "Expo and React Native apps designed for safe areas, mobile gestures, and web parity." : "సేఫ్ ఏరియాలు, మొబైల్ జెస్చర్స్ మరియు వెబ్ అనుకూలతతో Expo, React Native యాప్‌లు."
    },
    {
      icon: Shield,
      title: currentLang === "en" ? "Structured Cloud Data" : "నిర్మాణాత్మక క్లౌడ్ డేటా",
      desc: currentLang === "en" ? "Per-user Firebase Auth, Cloud Firestore sync, key migrations, and safe document updates." : "Firebase Auth, Cloud Firestore సింక్, కీ మైగ్రేషన్‌లు మరియు సురక్షిత డేటా అప్‌డేట్‌లు."
    },
    {
      icon: Languages,
      title: currentLang === "en" ? "Bilingual Interfaces" : "ద్విభాషా ఇంటర్‌ఫేస్‌లు (i18n)",
      desc: currentLang === "en" ? "Runtime English and Telugu switching with clean typography and layout wrapping." : "స్పష్టమైన టైపోగ్రఫీ మరియు లేఅవుట్‌లతో రన్‌టైమ్ ఇంగ్లీష్ మరియు తెలుగు మార్పిడి."
    },
    {
      icon: Sparkles,
      title: currentLang === "en" ? "Purposeful Motion" : "స్పష్టమైన చలనం & యానిమేషన్స్",
      desc: currentLang === "en" ? "Restrained spring transitions and instant state feedback that keep data screens clear." : "డేటా స్క్రీన్‌లను స్పష్టంగా ఉంచే స్ప్రింగ్ ట్రాన్సిషన్స్ మరియు తక్షణ స్థితి ఫీడ్‌బ్యాక్."
    }
  ];

  return (
    <section id="about" className="relative w-full shrink-0 py-16 sm:py-24 pb-10 px-6 max-w-7xl mx-auto select-none">
      
      {/* Absolute glow balls for visual rhythm */}
      <div
        className="absolute -left-40 top-1/4 w-[480px] h-[480px] rounded-full pointer-events-none -z-10"
        style={{ background: "radial-gradient(circle, rgba(37,99,235,0.09) 0%, transparent 70%)" }}
      ></div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Left column: Section Title & Profile Info */}
        <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28">
          <div className="space-y-2">
            <span className="text-[11px] font-mono tracking-widest text-blue-400 uppercase">
              01 . {currentLang === "en" ? "INTRODUCTION" : "పరిచయం"}
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight text-white leading-tight">
              {t.aboutTitle}
            </h2>
          </div>
          
          <div data-depth="0.7" className="glass-panel rounded-2xl p-6 relative overflow-hidden glow-card">
            <div className="space-y-5">
              <div className="border-b border-white/[0.06] pb-4">
                <span className="text-[10px] uppercase font-mono text-neutral-400 block mb-1">
                  {currentLang === "en" ? "Developer Identity" : "గుర్తింపు"}
                </span>
                <span className="text-xl font-display font-medium text-white block">Harsha Pranay</span>
                <span className="text-xs text-blue-400 font-mono tracking-wider">{t.role}</span>
              </div>
              
              <div>
                <span className="text-[10px] uppercase font-mono text-neutral-400 block mb-1">
                  {t.specializationLabel}
                </span>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans font-light">
                  {t.specialValueText}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-mono text-neutral-400 block mb-1">
                  {currentLang === "en" ? "Email" : "ఈమెయిల్"}
                </span>
                <span className="text-xs sm:text-sm text-neutral-400 font-mono">harshapranaytula@gmail.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Story Narrative & Philosophical Cards */}
        <div data-depth="0.3" className="lg:col-span-7 space-y-12">
          
          {/* Paragraph Bio */}
          <div className="space-y-6 bg-[#0d1017]/80 border-l border-white/10 p-6 text-left">
            <p className="text-[13px] sm:text-[14px] text-white/90 leading-relaxed font-serif italic">
              "{t.narrativeText}"
            </p>
          </div>

          {/* Philosophy Core Block */}
          <div className="bg-[#0d1017]/80 border border-white/10 p-8 relative overflow-hidden">
            <div
              className="absolute top-0 right-0 w-40 h-40 rounded-full pointer-events-none"
              style={{ background: "radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)" }}
            ></div>
            <div className="flex gap-4 items-start">
              <div className="p-2.5 bg-white/5 border border-white/10 text-blue-400 shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="space-y-3">
                <h3 className="text-[10px] uppercase font-mono tracking-[0.3em] text-blue-400 font-bold">
                  {t.philosophyLabel}
                </h3>
                <p className="text-neutral-300 text-xs sm:text-sm font-light leading-relaxed font-sans">
                  {t.philosophyText}
                </p>
              </div>
            </div>
          </div>

          {/* Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {highlights.map((item, idx) => (
              <div 
                key={idx} 
                className="bg-[#0d1017]/75 border border-white/10 p-6 space-y-4 relative group hover:border-blue-500/20 transition-colors duration-150"
              >
                <div className="p-2 w-fit bg-white/5 border border-white/10 text-neutral-400 group-hover:text-blue-400 group-hover:border-blue-500/30 transition-colors duration-150">
                  <item.icon className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 className="font-display font-medium text-xs tracking-wider uppercase text-white mb-2">{item.title}</h4>
                  <p className="text-[11px] text-neutral-400 leading-normal font-sans font-light">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
