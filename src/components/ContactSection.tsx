import { LOCALIZATION } from "../localization";
import { Mail, Github, Linkedin } from "lucide-react";

interface ContactSectionProps {
  currentLang: "en" | "te";
}

export default function ContactSection({ currentLang }: ContactSectionProps) {
  const t = LOCALIZATION[currentLang];

  const socials = [
    {
      name: "Email",
      val: "harshapranaytula@gmail.com",
      url: "mailto:harshapranaytula@gmail.com",
      icon: Mail,
      desc: currentLang === "en" ? "Direct email" : "ప్రత్యక్ష ఈమెయిల్"
    },
    {
      name: "LinkedIn",
      val: "harsha-pranay-tula",
      url: "https://www.linkedin.com/in/harsha-pranay-tula-785b533b4/",
      icon: Linkedin,
      desc: currentLang === "en" ? "Professional profile" : "వృత్తిపరమైన ప్రొఫైల్"
    },
    {
      name: "GitHub",
      val: "@harshatula",
      url: "https://github.com/harshatula",
      icon: Github,
      desc: currentLang === "en" ? "Repositories & live deployments" : "రిపోజిటరీలు & లైవ్ ప్రాజెక్ట్‌లు"
    }
  ];

  return (
    <section id="contact" className="relative w-full shrink-0 py-16 sm:py-20 pb-10 px-6 max-w-7xl mx-auto select-none">
      <div
        className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[780px] h-[380px] rounded-t-full pointer-events-none -z-10"
        style={{ background: "radial-gradient(ellipse at bottom, rgba(59,130,246,0.12) 0%, transparent 70%)" }}
      />

      <div className="max-w-5xl mx-auto w-full mt-4 space-y-10">
        <div data-depth="0.5" className="space-y-3 text-center">
          <span className="text-[10px] font-mono tracking-widest text-blue-400 uppercase block">
            06 . {t.navContact}
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-light text-[#E0E0E0] tracking-[0.1em] uppercase">
            {t.contactTitle}
          </h2>
          <p className="text-[11px] font-mono tracking-wider text-neutral-400 max-w-xl mx-auto uppercase">
            {t.contactSubtitle}
          </p>
        </div>

        <div data-depth="0.9" className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr_0.9fr] gap-4 lg:gap-5">
          {socials.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target={social.url.startsWith("http") ? "_blank" : undefined}
              rel={social.url.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group flex items-center gap-3.5 p-5 border border-white/10 bg-white/5 hover:border-blue-500/30 rounded-xl cursor-pointer transition-colors duration-200 text-left focus-visible:outline-2 focus-visible:outline-blue-500"
            >
              <div className="p-3 bg-white/5 border border-white/10 rounded-lg text-neutral-400 group-hover:text-blue-400 transition-colors duration-200 shrink-0">
                <social.icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[9px] font-mono uppercase text-neutral-500 tracking-widest block">
                  {social.name}
                </span>
                <span className="text-[11px] sm:text-xs font-mono tracking-normal text-white block mt-0.5 break-all sm:break-normal sm:whitespace-nowrap">
                  {social.val}
                </span>
                <span className="text-[10px] text-neutral-400 truncate block mt-0.5 font-light">
                  {social.desc}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
