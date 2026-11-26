"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LocaleText } from "./locale-text";
import { confirmGraph,graphRevision,fieldEvidence,simulateRevision,type ConfirmedCircuitGraph } from "@/lib/circuit-import/confirmation";
import { HANDOFF_KEY,suggestedPlacement } from "@/lib/circuit-import/handoff";
import { useTranslations, useFormatter } from "next-intl";
import { emptyTopology, topologySchema, inspectTopology, simulateConfirmedTopology, importRecordSchema, IMPORT_STORAGE_KEY, type Topology } from "@/lib/circuit-import/model";
type Component = Topology["components"][number];
export function CircuitImportReview({
  file,
  candidate,
  unavailable,
  blocked,
  onActiveChange, stage, onStageChange, candidateLabel
}: {
  file: File;
  candidate: Topology | null;
  unavailable: boolean;
  blocked: boolean;
  onActiveChange: (active: boolean) => void;
  stage:2|3;onStageChange:(step:2|3)=>void;candidateLabel?:string;
}) {
  const t = useTranslations(),
    f = useFormatter();
  const [graph, setGraph] = useState<Topology | null>(null),
    [origin, setOrigin] = useState<"manual" | "vision-candidate">("manual");
  const [original, setOriginal] = useState<Topology | null>(null),
    [note, setNote] = useState(""),
    [ack, setAck] = useState(false),
    [confirmation, setConfirmation] = useState<ConfirmedCircuitGraph|null>(null);
  const [sha, setSha] = useState(""),
    [status, setStatus] = useState(""),
    [prediction, setPrediction] = useState("");
  const [result, setResult] = useState<{
    key: string;
    value: ReturnType<typeof simulateConfirmedTopology>;
  } | null>(null);
  const [advanced,setAdvanced]=useState(false),[prepared,setPrepared]=useState(false);
  const [units,setUnits]=useState<Record<string,"F"|"μF"|"nF">>({});
  const confirmed=!!graph&&!!confirmation&&confirmation.fileHash===sha&&confirmation.revision===graphRevision(graph);
  useEffect(() => {
    let active = true;
    void file.arrayBuffer().then(bytes => crypto.subtle.digest("SHA-256", bytes)).then(hash => {
      if (active) setSha(Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join(""));
    }).catch(() => {
      if (active) setStatus("ci_storage_error");
    });
    return () => {
      active = false;
    };
  }, [file]);
  useEffect(() => {
    setConfirmation(null);
    setResult(null);
    setAdvanced(false);setPrepared(false);
    if (candidate) {
      setGraph(structuredClone(candidate));
      setOriginal(structuredClone(candidate));
      setOrigin("vision-candidate");
      setConfirmation(null);
      setAck(false);
      setResult(null);
      setNote("");
      setPrediction("");
    } else {
      setGraph(null);
      setOriginal(null);
      setOrigin("manual");
    }
  }, [candidate]);
  const edit = (next: Topology) => {
    if(sha)try{const raw=JSON.parse(localStorage.getItem(HANDOFF_KEY)??"null");if(raw?.fileHash===sha)localStorage.removeItem(HANDOFF_KEY);}catch{/* A malformed optional handoff is not used. */}
    setPrepared(false);onStageChange(2);
    setGraph(next);
    setConfirmation(null);
    setAck(false);
    setResult(null);
    setStatus("");
  };
  const part = (index: number, patch: Partial<Component>) => {
    if (graph) edit({
      ...graph,
      components: graph.components.map((c, i) => i === index ? {
        ...c,
        ...patch
      } : c)
    });
  };
  useEffect(() => {
    onActiveChange(!!graph);
    return () => onActiveChange(false);
  }, [graph, onActiveChange]);
  useEffect(()=>{
    if(!graph||!sha)return;
    try{const prior=JSON.parse(localStorage.getItem(HANDOFF_KEY)??"null");
      if(prior?.fileHash===sha&&prior.revision!==graphRevision(graph))localStorage.removeItem(HANDOFF_KEY);
    }catch{/* Invalid optional snapshots cannot grant confirmation. */}
  },[graph,sha]);
  const checked = graph ? inspectTopology(graph) : null;
  const updateSource = (index: number, key: string, value: string | number | null) => {
    const s = graph!.components[index].source ?? {
      waveform: "unknown" as const,
      frequencyHz: null,
      vpp: null,
      offsetV: null,
      resistanceOhm: null,
      loadReference: "unknown" as const
    };
    part(index, {
      source: {
        ...s,
        [key]: value
      }
    });
  };
  const number = (label: string, value: number | null, change: (n: number | null) => void) => <label>{label}<input aria-label={label} type="number" step="any" value={value ?? ""} onChange={e => change(e.target.value === "" ? null : Number(e.target.value))} /></label>;
  const nodeSelect = (label: string, value: string | null, change: (s: string | null) => void,compact=false) => <label>{label}<select aria-label={label} value={value ?? ""} onChange={e => change(e.target.value || null)}><option value="">{t("ci_unknown")}</option>{graph?.nodes.map(n => <option key={n.id} value={n.id}>{compact?(n.label||n.id):`${n.id} · ${n.label}`}</option>)}</select></label>;
  async function save(restore: boolean) {
    try {
      if (!sha) throw Error();
      if (restore) {
        const saved = importRecordSchema.parse(JSON.parse(localStorage.getItem(IMPORT_STORAGE_KEY) ?? "null"));
        if (saved.sha256 !== sha) throw Error();
        setGraph(saved.graph);
        setOriginal(saved.candidate);
        setOrigin(saved.origin);
        setNote(saved.reviewNote);
        setConfirmation(null);
        setAck(false);
        setResult(null);
        setPrediction(saved.prediction);setAdvanced(false);setPrepared(false);onStageChange(2);
      } else {
        const saved = importRecordSchema.parse({
          version: 1,
          name: file.name,
          sha256: sha,
          origin,
          candidate: original,
          graph,
          reviewNote: note,
          prediction
        });
        localStorage.setItem(IMPORT_STORAGE_KEY, JSON.stringify(saved));
      }
      setStatus("ci_saved");
    } catch {
      setStatus("ci_storage_error");
    }
  }
  return <section className="card circuit-import" data-testid="circuit-import">
    <h2>{t("ci_title")}</h2><p>{t("ci_original")}</p>
    {unavailable && <p className="notice">{t("ci_unavailable")}</p>}
    {!graph ? <div className="actions"><button className="button secondary" onClick={() => {
        edit(emptyTopology());setAdvanced(true);
        setOrigin("manual");
        setOriginal(null);
      }}>{t("ci_start")}</button><button className="text-button" disabled={!sha} onClick={() => void save(true)}>{t("ci_restore")}</button></div> : <>
      <p className="notice" data-testid="import-provenance">{t(origin === "manual" ? "ci_manual" : "ci_candidate")}</p><details className="review-detail"><summary>{t("p19_provenance")}</summary><p>{t("ci_provenance")}</p></details>
      {stage===2&&<>
      <h3>{t("p16_summary")}</h3>
      {candidateLabel&&<p>{t("p16_type")}: <LocaleText>{candidateLabel}</LocaleText></p>}
      {!advanced&&<><div className="grid two">
      {graph.components.filter(c=>c.kind==="resistor"||c.kind==="capacitor").map(c=>{
        const index=graph.components.indexOf(c),unit=units[c.id]??"μF",factor=unit==="F"?1:unit==="μF"?1e-6:1e-9;
        const status=confirmed?"student-confirmed":origin==="vision-candidate"&&c.valueSI!==null&&original?.components.find(p=>p.id===c.id)?.valueSI===c.valueSI?"ai-inferred":"unknown";
        return <div key={c.id}>
          {number(`${t(c.kind==="resistor"?"p16_r_value":"p16_c_value")} ${c.id}${c.kind==="resistor"?" (Ω)":""}`,c.valueSI===null?null:c.kind==="resistor"?c.valueSI:c.valueSI/factor,v=>part(index,{valueSI:v===null?null:c.kind==="resistor"?v:v*factor}))}
          {c.kind==="capacitor"&&<label>{t("p16_unit")}<select aria-label={`${t("p16_unit")} ${c.id}`} value={unit} onChange={e=>setUnits({...units,[c.id]:e.target.value as typeof unit})}>{["F","μF","nF"].map(u=><option value={u} key={u}>{u}</option>)}</select></label>}
          <p className="caption">{t(`p16_prov_${status}`)}</p>
        </div>
      })}
      {(["input","output","ground"] as const).map(role=><div key={role}>{nodeSelect(t(`ci_${role}`),graph.roles[role],s=>edit({...graph,roles:{...graph.roles,[role]:s}}),true)}</div>)}
      </div>
      {graph.components.filter(c=>c.kind==="source").map(c=>{
        const i=graph.components.indexOf(c);
        return <fieldset key={c.id}><legend>{t("ci_source")} · {c.id}</legend><div className="grid two">
          <label>{t("ci_waveform")}<select aria-label={`${t("ci_waveform")} ${c.id}`} value={c.source?.waveform??"unknown"} onChange={e=>updateSource(i,"waveform",e.target.value)}><option value="unknown">{t("ci_unknown")}</option><option value="sine">{t("ci_sine")}</option><option value="square">{t("ci_square")}</option></select></label>
          {([['frequencyHz','ci_frequency'],['vpp','ci_vpp'],['offsetV','ci_offset'],['resistanceOhm','ci_rs']] as const).map(([key,label])=><div key={key}>{number(`${t(label)} ${c.id}`,c.source?.[key]??null,v=>updateSource(i,key,v))}</div>)}
          <label>{t("ci_load")}<select aria-label={`${t("ci_load")} ${c.id}`} value={c.source?.loadReference??"unknown"} onChange={e=>updateSource(i,"loadReference",e.target.value)}><option value="unknown">{t("ci_unknown")}</option><option value="high-z">High-Z</option><option value="50-ohm">50 Ω</option></select></label>
        </div></fieldset>
      })}
      </>}
      <details><summary>{t("p16_why")}</summary><p>{t("p16_basic_why")}</p></details>
      <details open={advanced} onToggle={e=>setAdvanced(e.currentTarget.open)} data-testid="import-advanced"><summary>{t("p16_advanced")}</summary>
      {advanced&&<>
      <fieldset><legend>{t("ci_nodes")}</legend>
      {graph.nodes.map((n, i) => <div className="import-row" key={n.id}><strong>{n.id}</strong>
        <label>{t("ci_label")}<input aria-label={`${t("ci_label")} ${n.id}`} maxLength={40} value={n.label} onChange={e => edit({
              ...graph,
              nodes: graph.nodes.map((v, j) => j === i ? {
                ...v,
                label: e.target.value
              } : v)
            })} /></label>
        <label>{t("ci_evidence")}<select aria-label={`${t("ci_evidence")} ${n.id}`} value={n.evidence} onChange={e => edit({
              ...graph,
              nodes: graph.nodes.map((v, j) => j === i ? {
                ...v,
                evidence: e.target.value as typeof n.evidence
              } : v)
            })}>{["label", "junction-dot", "wire", "uncertain"].map(k => <option key={k} value={k}>{t(`ci_e_${k}`)}</option>)}</select></label>
        <label className="option"><input type="checkbox" checked={n.uncertain} onChange={e => edit({
              ...graph,
              nodes: graph.nodes.map((v, j) => j === i ? {
                ...v,
                uncertain: e.target.checked
              } : v)
            })} />{t("ci_uncertain")} · {n.id}</label>
        <button className="text-button" aria-label={`${t("ci_remove")} ${n.id}`} onClick={() => edit({
            ...graph,
            nodes: graph.nodes.filter((_, j) => j !== i)
          })}>{t("ci_remove")}</button>
      </div>)}
      <button className="button secondary" disabled={graph.nodes.length >= 24} onClick={() => {
          let i = 1;
          while (graph.nodes.some(n => n.id === `N${i}`)) i++;
          edit({
            ...graph,
            nodes: [...graph.nodes, {
              id: `N${i}`,
              label: "",
              evidence: "uncertain",
              uncertain: true
            }]
          });
        }}>{t("ci_add_node")}</button></fieldset>
      <fieldset><legend>{t("ci_roles")}</legend><div className="grid two">{(["input", "output", "ground"] as const).map(role => <div key={role}>{nodeSelect(t(`ci_${role}`), graph.roles[role], s => edit({
              ...graph,
              roles: {
                ...graph.roles,
                [role]: s
              }
            }))}</div>)}</div></fieldset>
      <fieldset><legend>{t("ci_components")}</legend>
      {graph.components.map((c, i) => <div className="import-part" key={c.id}><h3>{c.id}</h3><div className="grid two">
        <label>{t("ci_kind")}<select aria-label={`${t("ci_kind")} ${c.id}`} value={c.kind} onChange={e => part(i, {
                kind: e.target.value as Component["kind"]
              })}>{["resistor", "capacitor", "source", "wire", "led", "button", "unknown"].map(k => <option key={k} value={k}>{t(`ci_kind_${k}`)}</option>)}</select></label>
        {nodeSelect(`${t("ci_a")} ${c.id}`, c.a, a => part(i, {
              a
            }))}{nodeSelect(`${t("ci_b")} ${c.id}`, c.b, b => part(i, {
              b
            }))}
        {["resistor", "capacitor"].includes(c.kind) && number(`${t("ci_value")} ${c.id}`, c.valueSI, valueSI => part(i, {
              valueSI
            }))}
      </div>
      {c.kind === "source" && <fieldset><legend>{t("ci_source")}</legend><div className="grid two">
        <label>{t("ci_waveform")}<select aria-label={`${t("ci_waveform")} ${c.id}`} value={c.source?.waveform ?? "unknown"} onChange={e => updateSource(i, "waveform", e.target.value)}><option value="unknown">{t("ci_unknown")}</option><option value="sine">{t("ci_sine")}</option><option value="square">{t("ci_square")}</option></select></label>
        {([['frequencyHz', 'ci_frequency'], ['vpp', 'ci_vpp'], ['offsetV', 'ci_offset'], ['resistanceOhm', 'ci_rs']] as const).map(([key, label]) => <div key={key}>{number(`${t(label)} ${c.id}`, c.source?.[key] ?? null, v => updateSource(i, key, v))}</div>)}
        <label>{t("ci_load")}<select aria-label={`${t("ci_load")} ${c.id}`} value={c.source?.loadReference ?? "unknown"} onChange={e => updateSource(i, "loadReference", e.target.value)}><option value="unknown">{t("ci_unknown")}</option><option value="high-z">High-Z</option><option value="50-ohm">50 Ω</option></select></label>
      </div></fieldset>}
      <label className="option"><input type="checkbox" checked={c.uncertain} onChange={e => part(i, {
              uncertain: e.target.checked
            })} />{t("ci_uncertain")} · {c.id}</label><button className="text-button" aria-label={`${t("ci_remove")} ${c.id}`} onClick={() => edit({
            ...graph,
            components: graph.components.filter((_, j) => j !== i)
          })}>{t("ci_remove")}</button></div>)}
      <button className="button secondary" disabled={graph.components.length >= 30} onClick={() => {
          let i = 1;
          while (graph.components.some(c => c.id === `P${i}`)) i++;
          edit({
            ...graph,
            components: [...graph.components, {
              id: `P${i}`,
              kind: "unknown",
              a: null,
              b: null,
              valueSI: null,
              source: null,
              uncertain: true
            }]
          });
        }}>{t("ci_add_part")}</button></fieldset>
      <h3>{t("p16_provenance")}</h3><p>{t("p16_prov_note")}</p><ul>{fieldEvidence(graph,original,origin,confirmed).map(field=><li key={field.path}><code>{field.path}</code>: {t(`p16_prov_${field.status}`)}</li>)}</ul>
      <details><summary>{t("p16_graph_data")}</summary><pre className="import-graph-data">{JSON.stringify(graph,null,2)}</pre></details>
      </>}
      </details>
      {!!graph.ambiguities.length && <fieldset><legend>{t("ci_ambiguities")}</legend>{graph.ambiguities.map((a, i) => <div key={a.id}><p>{a.id} · {t(`ci_ambiguity_${a.kind}`)}</p><label className="option"><input type="checkbox" checked={a.resolved} onChange={e => edit({
              ...graph,
              ambiguities: graph.ambiguities.map((v, j) => j === i ? {
                ...v,
                resolved: e.target.checked
              } : v)
            })} />{t("ci_resolved")}</label></div>)}</fieldset>}
      </>}
      {stage===2&&<>
      <label>{t("ci_note")}<textarea aria-label={t("ci_note")} maxLength={2000} value={note} onChange={e => {
          setNote(e.target.value);
          setConfirmation(null);
          setResult(null);
        }} /></label>
      <label className="option"><input type="checkbox" checked={ack} onChange={e => {
          setAck(e.target.checked);
          setConfirmation(null);
          setResult(null);
        }} />{t("ci_ack")}</label>
      <button className="button" disabled={!ack || !note.trim() || !sha} onClick={() => {
        const approved=confirmGraph(graph,sha,note,origin);setConfirmation(approved);
        if(checked?.config&&!blocked)onStageChange(3);
        setResult(null);
      }}>{t("ci_confirm")}</button>
      </>}
      {checked && (confirmed||checked.issues.length>0) && <div role="status" data-testid="import-validation"><p className="notice">{t(checked.config && !blocked ? "ci_ready" : "ci_blocked")}</p>
        {blocked && <p>{t("ci_unsafe")}</p>}
        {checked.issues.map((issue, i) => <details key={`${issue.code}-${i}`} data-import-code={issue.code}><summary>{t(`p16_${issue.code}_title`)} · {i + 1}</summary><p>{t("ci_affected")}: {[...issue.nodes.map(id => { const label=graph.nodes.find(n=>n.id===id)?.label;return label?`${id} (${label})`:id; }), ...issue.parts].join(" / ") || t("ci_unknown")}</p><details><summary>{t("ci_mechanism")}</summary><p>{t(`ci_issue_${issue.code}`)}</p></details></details>)}
        <p>{t("ci_remaining")}</p>
        {confirmed && stage===3 && checked.config && !blocked && <><details className="review-detail"><summary>{t("p19_assumptions")}</summary><p>{t("ci_assumptions")}</p></details><label>{t("ci_predict")}<textarea aria-label={t("ci_predict")} maxLength={2000} value={prediction} onChange={e => {
              setPrediction(e.target.value);
              setResult(null);
            }} /></label><button className={result ? "button secondary" : "button"} disabled={!prediction.trim()} onClick={() => {
            const valid = topologySchema.parse(graph);
            setResult({
              key: JSON.stringify(valid),
              value: simulateRevision(confirmation)
            });
          }}>{t("ci_run")}</button></>}
      </div>}
      {result && stage===3 && confirmed && !blocked && result.key === JSON.stringify(graph) && <section data-testid="import-result"><h3>{t("ci_result")}</h3><p>{t("ci_theory")}: {f.number(result.value.theory.gain, {
            maximumFractionDigits: 6
          })} / {f.number(result.value.theory.phaseDeg, {
            maximumFractionDigits: 4
          })}°</p><p>{t("ci_observed")}: {result.value.observedGain === null ? t("ci_unknown") : f.number(result.value.observedGain, {
            maximumFractionDigits: 6
          })} / {f.number(result.value.acquisition.outputMetrics.vpp, {
            maximumFractionDigits: 6
          })} V</p></section>}
      {stage===3&&confirmed&&<>
        <p>{t("p16_valid_revision")}</p><p>{t("p16_measurement_points")}</p>
        <button className={result && !prepared ? "button" : "button secondary"} disabled={!checked?.config||blocked} onClick={()=>{try{suggestedPlacement(confirmation!);localStorage.setItem(HANDOFF_KEY,JSON.stringify(confirmation));setPrepared(true);}catch{setStatus("p16_handoff_error")}}}>{t("p16_prepare_board")}</button>
        {prepared&&<p><Link className="button" href="/lab/breadboard?import=reviewed">{t("p16_open_board")}</Link></p>}
        <button className="text-button" onClick={()=>onStageChange(2)}>{t("p16_edit")}</button>
      </>}
      <div className="actions"><button className="text-button" disabled={!sha} onClick={() => void save(false)}>{t("ci_save")}</button><button className="text-button" disabled={!sha} onClick={() => void save(true)}>{t("ci_restore")}</button></div>
    </>}
    {status && <p role="status">{t(status)}</p>}
  </section>;
}
