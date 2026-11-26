"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { canonical } from "@/lib/i18n/canonical";
import { decodeGuidance, guidanceStorageKey, type GuidanceLevel } from "@/lib/learning/guidance";
import { LocaleText } from "./locale-text";

const GuidanceContext = createContext({
  level: "foundation" as GuidanceLevel,
  ready: false,
  error: false,
  select: (_value: GuidanceLevel) => {},
});
export const useGuidance = () => useContext(GuidanceContext).level;

export function LearningGuidance({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [level, setLevel] = useState<GuidanceLevel>("foundation");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    try { setLevel(decodeGuidance(localStorage.getItem(guidanceStorageKey))); }
    catch { setError(true); }
    setReady(true);
  }, []);
  function select(value: GuidanceLevel) {
    setLevel(value);
    try { localStorage.setItem(guidanceStorageKey, JSON.stringify({ version: 1, level: value })); }
    catch { setError(true); }
  }
  return (
    <GuidanceContext.Provider value={{ level, ready, error, select }}>
      {path !== "/" && path !== "/dashboard" && <GuidancePanel />}
      {children}
    </GuidanceContext.Provider>
  );
}

/** Dashboard places the same selector after primary tasks to keep the start discoverable. */
export function GuidancePanel() {
  const path = usePathname();
  const { level, ready, error, select } = useContext(GuidanceContext);
  const [explain, setExplain] = useState(false);
  const task = path.startsWith("/memory") ? "mem_current_task" : path.startsWith("/safety") ? "u_safety"
    : path.startsWith("/prelab") ? "u_prelab"
    : path.includes("breadboard") ? "u_board"
    : path.includes("troubleshooting") ? "u_investigate"
    : path.includes("instruments") ? "u_instrument"
    : path.startsWith("/reflection") || path === "/reports" ? "u_reflect" : "u_experiment";
  return (
    <section className={path === "/dashboard" ? "guidance-panel" : "guidance-panel compact-guidance"} aria-labelledby="guidance-title">
      <fieldset disabled={!ready}>
        <legend id="guidance-title"><LocaleText>{canonical("u_guidance")}</LocaleText></legend>
        <div className="guidance-options">
          {(["foundation", "application"] as const).map(value => (
            <button key={value} type="button" aria-pressed={level === value} onClick={() => select(value)}>
              <LocaleText>{canonical(value === "foundation" ? "u_foundation" : "u_application")}</LocaleText>
            </button>
          ))}
        </div>
      </fieldset>
      <button className="text-button guidance-about" aria-expanded={explain} aria-controls="guidance-description" onClick={() => setExplain(value => !value)}><LocaleText>{canonical("q_guidance_about")}</LocaleText></button>
      <div id="guidance-description" hidden={!explain}>
      <p className="guidance-copy"><LocaleText>{canonical(level === "foundation" ? "u_guided_desc" : "u_applied_desc")}</LocaleText></p>
      <p className="caption"><LocaleText>{canonical("u_level_note")}</LocaleText></p>
      </div>
      {path !== "/dashboard" && <p className="current-task"><strong><LocaleText>{canonical("u_task")}</LocaleText>: </strong><LocaleText>{canonical(task)}</LocaleText></p>}
      {error && <p role="status"><LocaleText>{canonical("u_storage")}</LocaleText></p>}
      {path === "/dashboard" && <Link className="text-link" href="/lab/experiments/rc-low-pass"><LocaleText>{canonical("u_rc_start")}</LocaleText> →</Link>}
    </section>
  );
}

/** Both levels retain all content. Only introductory disclosure changes. */
export function GuidanceExplanation({ title, children }: { title: string; children: ReactNode }) {
  const level = useGuidance();
  return (
    <details className="guidance-explanation" key={level} open={level === "foundation"}>
      <summary><LocaleText>{title}</LocaleText></summary>
      {children}
    </details>
  );
}
