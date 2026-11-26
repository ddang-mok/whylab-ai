"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { canonical } from "@/lib/i18n/canonical";
import type { ExperimentId } from "@/lib/experiments/types";
import { LocaleText, LocaleAttributes } from "./locale-text";
import { GuidanceExplanation } from "./learning-guidance";

/** Separate authored notes; never interpreted as a numeric prediction or completion. */
export function CircuitUnderstanding({id}: {id: ExperimentId}) {
  const key = `whylab.circuit-reasoning.v1.${id}`;
  const [answer, setAnswer] = useState("");
  const [ready, setReady] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    setReady(false); setAnswer(""); setRevealed(false);
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? "null");
      if(data?.version === 1 && typeof data.answer === "string" && data.answer.length <= 2000) setAnswer(data.answer);
    } catch { /* Invalid optional notes do not change experiment state. */ }
    setReady(true);
  }, [key]);
  function change(value: string) {
    setAnswer(value);
    try { localStorage.setItem(key, JSON.stringify({version:1, answer:value})); }
    catch { setError(true); }
  }
  return <section className="circuit-understanding" aria-labelledby="understand-title">
    <h3 id="understand-title"><LocaleText>{canonical("l_understand")}</LocaleText></h3>
    <LocaleAttributes><svg className="understanding-schematic" viewBox="0 -15 600 175" role="img" aria-label={canonical(id === "rc-low-pass" ? "m0325" : "m0326")}>
      {id === "rc-low-pass" ? <>
        <path d="M40 45H180 M280 45H500 M380 45V85 M380 105V135H40 M40 135H500 M350 85H410 M350 105H410" fill="none" stroke="currentColor" strokeWidth="3"/>
        <rect x="180" y="33" width="100" height="24" fill="var(--soft)" stroke="currentColor" strokeWidth="2"/>
        <text x="40" y="28">IN</text><text x="218" y="25">R</text><text x="465" y="28"><LocaleText>{canonical("l_out")}</LocaleText></text><text x="430" y="100">C</text><text x="60" y="125"><LocaleText>{canonical("l_gnd")}</LocaleText></text>
      </> : <>
        <path d="M70 60V35H260 M340 35H500V130H70V100" fill="none" stroke="currentColor" strokeWidth="3"/>
        <rect x="260" y="23" width="80" height="24" fill="var(--soft)" stroke="currentColor" strokeWidth="2"/>
        <text x="280" y="18">R</text><text x="40" y="85">DC</text><text x="110" y="120"><LocaleText>{canonical("l_gnd")}</LocaleText></text>
      </>}
    </svg></LocaleAttributes>
    <p><LocaleText>{canonical(id === "rc-low-pass" ? "l_rc_question" : "l_dc_question")}</LocaleText></p>
    <label htmlFor={`reasoning-${id}`}><LocaleText>{canonical("l_thought")}</LocaleText></label>
    <LocaleAttributes><textarea id={`reasoning-${id}`} aria-label={canonical("l_thought")} value={answer} maxLength={2000} disabled={!ready} onChange={e => change(e.target.value)} /></LocaleAttributes>
    <button className="button secondary" disabled={!ready || !answer.trim()} onClick={() => setRevealed(true)}>
      <LocaleText>{canonical("l_compare")}</LocaleText>
    </button>
    {revealed && <p className="notice" role="status"><LocaleText>{canonical(id === "rc-low-pass" ? "l_rc_explain" : "l_dc_explain")}</LocaleText></p>}
    {error && <p role="status"><LocaleText>{canonical("l_save_error")}</LocaleText></p>}
    <p><LocaleText>{canonical("l_prediction_note")}</LocaleText></p>
    <GuidanceExplanation title={canonical("l_setup")}>
      <p><LocaleText>{canonical(id === "rc-low-pass" ? "u_rc_desc" : "l_dc_routes")}</LocaleText></p>
      <div className="actions">
        {id === "rc-low-pass" && <Link className="text-link" href="/lab/breadboard"><LocaleText>{canonical("l_board_link")}</LocaleText> →</Link>}
        <Link className="text-link" href="/lab/instruments"><LocaleText>{canonical("l_instrument_link")}</LocaleText> →</Link>
      </div>
      <p className="caption"><LocaleText>{canonical("l_setup_note")}</LocaleText></p>
    </GuidanceExplanation>
  </section>;
}

export function WaveformSettingsHelp() {
  return <GuidanceExplanation title={canonical("l_scope_terms")}>
    <dl className="scope-concepts">
      {([['Volts/div','l_volts'],['Time/div','l_time'],['Trigger','l_trigger'],['Probe Attenuation','l_probe_term']] as const).map(([term,id]) => <div key={id}>
        <dt>{term}</dt><dd><LocaleText>{canonical(id)}</LocaleText></dd>
      </div>)}
    </dl>
  </GuidanceExplanation>;
}
