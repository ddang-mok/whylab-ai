"use client";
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
  Sun,
  Moon,
  ArrowUpRight,
} from "lucide-react";
import { LearningProvider } from "./learning-provider";
const nav = [
  ["/dashboard", "대시보드", LayoutDashboard],
  ["/safety", "안전 아카데미", ShieldCheck],
  ["/instruments", "계측기 아카데미", Activity],
  ["/lab", "가상 실험실", Cpu],
  ["/reflection", "AI 성찰", MessageSquare],
  ["/prelab", "Pre-Lab Preview", FlaskConical],
] as const;
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    let value = matchMedia("(prefers-color-scheme: dark)").matches;
    try {
      const saved = localStorage.getItem("whylab.theme");
      if (saved) value = saved === "dark";
    } catch {}
    setDark(value);
    document.documentElement.dataset.theme = value ? "dark" : "light";
  }, []);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem("whylab.theme", next ? "dark" : "light");
    } catch {}
  }
  return (
    <LearningProvider>
      <a className="skip" href="#main">
        본문으로 건너뛰기
      </a>
      <div className="app-shell">
        <aside className="sidebar">
          <Link className="brand" href="/">
            <FlaskConical />
            WhyLab<span>AI</span>
          </Link>
          <div className="workspace-label">STUDENT WORKSPACE</div>
          <nav aria-label="주요 메뉴">
            {nav.map(([href, name, Icon]) => (
              <Link
                key={href}
                href={href}
                aria-current={path.startsWith(href) ? "page" : undefined}
              >
                <Icon size={18} />
                {name}
                {href === "/lab" && (
                  <span className="mini" aria-hidden="true">
                    VIRTUAL
                  </span>
                )}
              </Link>
            ))}
          </nav>
          <div className="sidebar-note">
            <ShieldCheck size={22} />
            <strong>이해가 먼저, 실험은 그다음.</strong>
            <p>
              실제 계측기 연결 없음
              <br />
              안전한 개념 학습을 위한 공간
            </p>
            <Link href="/safety">
              안전 원칙 살펴보기 <ArrowUpRight size={14} />
            </Link>
          </div>
          <button className="theme-button" onClick={toggle}>
            {dark ? <Sun size={18} /> : <Moon size={18} />}{" "}
            {dark ? "라이트 모드" : "다크 모드"}
          </button>
        </aside>
        <div className="main-shell">
          <header className="topbar">
            <span>
              전기·전자공학 <span className="crumb">/ 학습 워크스페이스</span>
            </span>
            <span className="status">
              <i />
              로컬 학습 모드
            </span>
          </header>
          <main id="main">{children}</main>
          <footer>
            <span>WhyLab AI · Don't Just Measure. Understand Why.</span>
            <Link href="/references">모델 가정 및 참고 자료 ↗</Link>
          </footer>
        </div>
      </div>
    </LearningProvider>
  );
}
