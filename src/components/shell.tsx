"use client";

import { LearningGuidance } from "./learning-guidance";
import { LanguageSwitcher } from "./language-switcher";
import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  FlaskConical,
  LayoutDashboard,
  ShieldCheck,
  Activity,
  Cpu,
  MessageSquare,
  FileText,
  Sun,
  Moon,
  ArrowUpRight,
  CircuitBoard,
  BookOpen,
} from "lucide-react";
import { LearningProvider } from "./learning-provider";
const nav = [
  ["/lab/digital-twin", canonical("twin_title"), LayoutDashboard],
  ["/dashboard", canonical("m0711"), LayoutDashboard],
  ["/safety", canonical("m0712"), ShieldCheck],
  ["/prelab", "Pre-Lab Preview", FlaskConical],
  ["/lab/breadboard", canonical("m0713"), CircuitBoard],
  ["/instruments", canonical("m0714"), Activity],
  ["/lab", canonical("m0715"), Cpu],
  ["/reflection", canonical("m0716"), MessageSquare],
  ["/reports", canonical("r_title"), FileText],
  ["/memory", canonical("mem_title"), BookOpen],
] as const;
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const activeHref = nav
    .filter(([href]) => path === href || path.startsWith(href + "/"))
    .sort((a, b) => b[0].length - a[0].length)[0]?.[0];
  const [dark, setDark] = useState(false);
  useEffect(() => {
    let value = matchMedia("(prefers-color-scheme: dark)").matches;
    try {
      const saved = localStorage.getItem("whylab.theme");
      if (saved) value = saved === "dark";
    } catch {
      /* Keep the in-memory theme if browser storage is unavailable. */
    }
    setDark(value);
    document.documentElement.dataset.theme = value ? "dark" : "light";
  }, []);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem("whylab.theme", next ? "dark" : "light");
    } catch {
      /* Keep the in-memory theme if browser storage is unavailable. */
    }
  }
  return (
    <LearningProvider>
      <a className="skip" href="#main">
        <LocaleText>{canonical("m0717")}</LocaleText>
      </a>
      <div className="app-shell">
        <aside className="sidebar">
          <Link className="brand" href="/">
            <FlaskConical />
            WhyLab<span>AI</span>
          </Link>
          <div className="workspace-label">
            <LocaleText>{canonical("m0718")}</LocaleText>
          </div>
          <LocaleAttributes>
            <nav aria-label={canonical("m0719")}>
              <LocaleText>
                {nav.map(([href, name, Icon]) => (
                  <Link
                    key={href}
                    href={href}
                    aria-current={href === activeHref ? "page" : undefined}
                  >
                    <Icon size={18} />
                    <LocaleText>{name}</LocaleText>
                    <LocaleText>
                      {href === "/lab" && (
                        <span className="mini" aria-hidden="true">
                          {" "}
                          <LocaleText>{canonical("qa0039")}</LocaleText>{" "}
                        </span>
                      )}
                    </LocaleText>
                  </Link>
                ))}
              </LocaleText>
            </nav>
          </LocaleAttributes>
          <p className="mobile-nav-hint">
            <LocaleText>{canonical("m0720")}</LocaleText>
          </p>
          <div className="sidebar-note">
            <ShieldCheck size={22} />
            <strong>
              <LocaleText>{canonical("m0721")}</LocaleText>
            </strong>
            <p>
              <LocaleText>{canonical("m0722")}</LocaleText>
              <br />
              <LocaleText>{canonical("m0723")}</LocaleText>
            </p>
            <Link href="/safety">
              <LocaleText>{canonical("m0724")}</LocaleText>
              <ArrowUpRight size={14} />
            </Link>
          </div>
          <button className="theme-button" onClick={toggle}>
            <LocaleText>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </LocaleText>
            <LocaleText> </LocaleText>
            <LocaleText>
              {dark ? canonical("m0725") : canonical("m0726")}
            </LocaleText>
          </button>
        </aside>
        <div className="main-shell">
          <header className="topbar">
            <span>
              <LocaleText>{canonical("m0727")}</LocaleText>
              <span className="crumb">
                <LocaleText>{canonical("m0728")}</LocaleText>
              </span>
            </span>
            <LanguageSwitcher />
            <span className="status">
              <i aria-hidden="true" />
              <LocaleText>{canonical("m0729")}</LocaleText>
            </span>
          </header>
          <main id="main" tabIndex={-1}>
            <LearningGuidance><LocaleText>{children}</LocaleText></LearningGuidance>
          </main>
          <footer>
            <span>WhyLab AI · Don't Just Measure. Understand Why.</span>
            <Link href="/references">
              <LocaleText>{canonical("m0730")}</LocaleText>{" "}
              <ArrowUpRight
                size={14}
                aria-hidden="true"
                className="inline-icon"
              />
            </Link>
          </footer>
        </div>
      </div>
    </LearningProvider>
  );
}
