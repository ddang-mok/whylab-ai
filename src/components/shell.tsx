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
  CircuitBoard,
} from "lucide-react";
import { LearningProvider } from "./learning-provider";
const nav = [
  ["/dashboard", "대시보드", LayoutDashboard],
  ["/safety", "안전 아카데미", ShieldCheck],
  ["/prelab", "Pre-Lab Preview", FlaskConical],
  ["/lab/breadboard", "브레드보드 연습", CircuitBoard],
  ["/instruments", "계측기 아카데미", Activity],
  ["/lab", "가상 실험실", Cpu],
  ["/reflection", "AI 성찰", MessageSquare],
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
          <div className="workspace-label">나의 학습 공간</div>
          <nav aria-label="주요 메뉴">
            {nav.map(([href, name, Icon]) => (
              <Link
                key={href}
                href={href}
                aria-current={href === activeHref ? "page" : undefined}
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
          <p className="mobile-nav-hint">
            메뉴를 좌우로 넘겨 더 볼 수 있어요 →
          </p>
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
              <i aria-hidden="true" />이 기기에 기록 저장
            </span>
          </header>
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <footer>
            <span>WhyLab AI · Don't Just Measure. Understand Why.</span>
            <Link href="/references">모델 가정 및 참고 자료 ↗</Link>
          </footer>
        </div>
      </div>
    </LearningProvider>
  );
}
