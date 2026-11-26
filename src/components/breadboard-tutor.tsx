"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { HANDOFF_KEY,IMPORT_BOARD_KEY,readHandoff,boardProjectSchema } from "@/lib/circuit-import/handoff";
import { assertConfirmation,type ConfirmedCircuitGraph } from "@/lib/circuit-import/confirmation";
import type {ExperimentConfig} from "@/lib/experiments/types";
import { useEffect, useState } from "react";
import {
  boards,
  tracks,
  rows,
  holeInfo,
  connectivity,
  decodeBoard,
  emptyBoard,
  holes,
  inspectBoard,
  kinds,
  labels,
  simulateBoard,
  steps,
  hints,
  STORAGE_KEY,
  type BoardState,
  type Kind,
  type Role,
} from "@/lib/breadboard/model";
import { SafetyPrerequisite } from "./safety-prerequisite";
const colors: Record<Kind, string> = {
  resistor: "#b06b16",
  capacitor: "#1970c4",
  led: "#be245b",
  wire: "#008879",
  button: "#7659b3",
  generator: "#b06b16",
  "probe-input": "#008879",
  "probe-output": "#7659b3",
};
function point(h: string) {
  const v = holeInfo(h);
  return {
    x: (v.column - 0.5) * 28,
    y: (tracks.indexOf(v.track as (typeof tracks)[number]) + 0.5) * 30,
  };
}
export function BreadboardTutor() {
  const [imported,setImported]=useState<{confirmed:ConfirmedCircuitGraph;config:ExperimentConfig}|null>(null);
  const [importError,setImportError]=useState(false);
  const [state, setState] = useState<BoardState>(emptyBoard),
    [ready, setReady] = useState(false),
    [dirty, setDirty] = useState(false);
  const [diagnosticHoles, setDiagnosticHoles] = useState<string[]>([]);
  const [zoom, setZoom] = useState(1);
  const [focusHoles, setFocusHoles] = useState<Record<string, string>>({
    A: "A.TP1",
    B: "B.TP1",
  });
  const [tool, setTool] = useState<string>("highlight"),
    [first, setFirst] = useState<string | null>(null),
    [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false),
    [message, setMessage] = useState(""),
    [frequency, setFrequency] = useState(100),
    [result, setResult] = useState<ReturnType<typeof simulateBoard> | null>(
      null,
    );
  useEffect(() => {
    try {
      if(new URLSearchParams(window.location.search).get("import")==="reviewed") {
        const project=readHandoff(localStorage.getItem(HANDOFF_KEY));
        setImported({confirmed:project.confirmed,config:project.config});
        const raw=localStorage.getItem(IMPORT_BOARD_KEY);
        let board=project.board, freq=project.config.frequency;
        if(raw) {
          const saved=boardProjectSchema.parse(JSON.parse(raw));
          assertConfirmation(saved.confirmed);
          if(saved.confirmed.revision===project.confirmed.revision && saved.confirmed.fileHash===project.confirmed.fileHash) {
            const terminals=saved.board.parts.flatMap(p=>[p.a,p.b]);
            if(new Set(terminals).size!==terminals.length || new Set(saved.board.parts.map(p=>p.id)).size!==saved.board.parts.length)throw Error("INVALID_BOARD_RECORD");
            board=saved.board;freq=saved.frequency;
          }
        }
        setState(board);setFrequency(freq);
      }else setState(decodeBoard(localStorage.getItem(STORAGE_KEY)));
    } catch {
      if(new URLSearchParams(window.location.search).has("import"))setImportError(true);
      setMessage(canonical("m0070"));
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && dirty)
      try {
        if(imported) {
          const active=readHandoff(localStorage.getItem(HANDOFF_KEY));
          if(active.confirmed.revision!==imported.confirmed.revision||active.confirmed.fileHash!==imported.confirmed.fileHash)throw Error("STALE_GRAPH_REVISION");
          localStorage.setItem(IMPORT_BOARD_KEY,JSON.stringify({version:1,confirmed:imported.confirmed,board:state,frequency}));
        }else localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        setMessage(canonical("m0071"));
      }
  }, [state, ready, dirty,imported,frequency]);
  useEffect(()=>{
    if(!imported)return;
    const changed=()=>{try{const active=readHandoff(localStorage.getItem(HANDOFF_KEY));if(active.confirmed.revision!==imported.confirmed.revision||active.confirmed.fileHash!==imported.confirmed.fileHash)throw Error();}catch{setImportError(true);setResult(null)}};
    window.addEventListener("storage",changed);return()=>window.removeEventListener("storage",changed);
  },[imported]);
  const partLabel=(kind:Kind)=>imported && kind==="resistor"?canonical("p16_r_label",{p0:imported.config.resistance}):imported&&kind==="capacitor"?canonical("p16_c_label",{p0:imported.config.capacitance*1e6}):labels[kind];
  function edit(next: BoardState) {
    setState(next);
    setDiagnosticHoles([]);
    setDirty(true);
    setResult(null);
    setChecked(false);
    setMessage("");
  }
  const passiveFocus = !state.parts.some(p=>p.kind==="resistor") ? "resistor" : !state.parts.some(p=>p.kind==="capacitor") ? "capacitor" : null;
  const net = connectivity(state.parts),
    issues = inspectBoard(state),
    currentIssues = issues.filter((i) => i.step <= state.step);
  function choose(h: string) {
    setDiagnosticHoles([]);
    setSelected(h);
    if (tool === "highlight") return;
    if (["input", "output", "ground"].includes(tool)) {
      edit({
        ...state,
        nodes: {
          ...state.nodes,
          [tool]: h,
        },
      });
      return;
    }
    if (state.parts.some((p) => p.a === h || p.b === h)) {
      setMessage(canonical("m0072"));
      return;
    }
    if (!first) {
      setFirst(h);
      return;
    }
    if (h === first) {
      setMessage(canonical("m0073"));
      return;
    }
    if (state.parts.length >= 30) {
      setMessage(canonical("m0074"));
      return;
    }
    edit({
      ...state,
      parts: [
        ...state.parts,
        {
          id: crypto.randomUUID(),
          kind: tool as Kind,
          a: first,
          b: h,
          closed: false,
        },
      ],
    });
    setFirst(null);
  }
  if (importError) return <div role="alert"><LocaleText>{canonical("p16_stale_board")}</LocaleText><p><Link href="/prelab"><LocaleText>{canonical("p16_review")}</LocaleText></Link></p></div>;
  if (!ready)
    return (
      <p role="status">
        <LocaleText>{canonical("m0075")}</LocaleText>
      </p>
    );
  return (
    <>
      <div className="page-label">
        <LocaleText>{canonical("qa0017")}</LocaleText>
      </div>
      <h1>
        <LocaleText>{canonical("m0076")}</LocaleText>
      </h1>
      <p className="lead">
        <LocaleText>{canonical("m0077")}</LocaleText>
      </p>
      <SafetyPrerequisite />
      {imported&&<section className="notice" data-testid="imported-board"><strong><LocaleText>{canonical("p16_layout_notice")}</LocaleText></strong><p><LocaleText>{canonical("p16_board_values",{p0:imported.config.resistance,p1:imported.config.capacitance*1e6,p2:imported.config.vpp,p3:frequency,p4:imported.config.offset})}</LocaleText></p><p><LocaleText>{canonical("ci_assumptions")}</LocaleText></p></section>}
      <div className="notice">
        <strong>
          <LocaleText>{canonical("m0078")}</LocaleText>
        </strong>
        <p>
          <LocaleText>{canonical("m0079")}</LocaleText>
        </p>
      </div>
      <section className="card">
        <h2>
          <LocaleText>{state.step + 1}</LocaleText>.{" "}
          <LocaleText>{steps[state.step]}</LocaleText>
        </h2>
        <p>
          <LocaleText>
            {
              [
                canonical("m0086"),
                canonical(passiveFocus === "resistor" ? "p19_resistor_task" : passiveFocus === "capacitor" ? "p19_capacitor_task" : "p19_passives_task"),
                canonical("m0088"),
                canonical("m0089"),
                canonical("m0090"),
              ][state.step]
            }
          </LocaleText>
        </p>
        {state.step===1 && passiveFocus && <button className="text-button" onClick={()=>{setTool(passiveFocus);setFirst(null);}}><LocaleText>{canonical(passiveFocus==="resistor"?"p19_select_resistor":"p19_select_capacitor")}</LocaleText></button>}
        <LocaleAttributes>
          <progress
            aria-label={canonical("m0091")}
            value={state.step + 1}
            max={5}
          />
        </LocaleAttributes>
        <div className="actions">
          <button
            className="button secondary"
            disabled={state.step === 0}
            onClick={() =>
              edit({
                ...state,
                step: state.step - 1,
              })
            }
          >
            <LocaleText>{canonical("m0092")}</LocaleText>
          </button>
          <button
            className="button"
            disabled={state.step === 4}
            onClick={() => {
              setChecked(true);
              if (!currentIssues.length)
                edit({
                  ...state,
                  step: state.step + 1,
                });
            }}
          >
            <LocaleText>{canonical("m0093")}</LocaleText>
          </button>
          <button
            className="text-button"
            disabled={state.hints[state.step] >= 3}
            onClick={() => {
              const next = [...state.hints];
              next[state.step]++;
              edit({
                ...state,
                hints: next,
              });
            }}
          >
            <LocaleText>{canonical("m0094")}</LocaleText>
          </button>
        </div>
        <LocaleText>
          {hints[state.step].slice(0, state.hints[state.step]).map((h) => (
            <p className="notice" key={h}>
              <LocaleText>{h}</LocaleText>
            </p>
          ))}
        </LocaleText>
      </section>
      <div className="grid two bb-workspace">
      <section className="card bb-schematic">
        <h2>
          <LocaleText>{canonical("m0080")}</LocaleText>
        </h2>
        <LocaleAttributes>
          <svg viewBox="0 0 600 140" role="img" aria-label={canonical("m0081")}>
            <path
              d="M55 40 H190 M290 40 H455 M375 40 V72 M375 88 V120 H55 M55 120 H455"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <rect
              x="190"
              y="28"
              width="100"
              height="24"
              fill="var(--soft)"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M350 72 H400 M350 88 H400"
              stroke="currentColor"
              strokeWidth="3"
            />
            {([['input',55,40], ['output',455,40], ['ground',55,120]] as const).map(([role,x,y]) => {
              const active = !!state.nodes[role] && selected === state.nodes[role] && !issues.some(issue => issue.step === 0);
              return <circle key={role} cx={x} cy={y} r={active ? 9 : 4} fill={active ? "var(--accent)" : "var(--surface)"} stroke="currentColor" strokeWidth={active ? 3 : 2} />;
            })}
            <text x="55" y="25">
              <LocaleText>{canonical("m0082")}</LocaleText>
            </text>
            <text x="205" y="20">
              <LocaleText>{imported?canonical("p16_r_label",{p0:imported.config.resistance}):"R · 1 kΩ"}</LocaleText>
            </text>
            <text x="420" y="25">
              <LocaleText>{canonical("m0083")}</LocaleText>
            </text>
            <text x="410" y="85">
              <LocaleText>{imported?canonical("p16_c_label",{p0:imported.config.capacitance*1e6}):"C · 1 μF"}</LocaleText>
            </text>
            <text x="65" y="110">
              <LocaleText>{canonical("m0084")}</LocaleText>
            </text>
          </svg>
        </LocaleAttributes>
        <h3><LocaleText>{canonical("l_node_select")}</LocaleText></h3>
        <div className="actions" role="group" aria-labelledby="mapped-nodes-title">
          <span id="mapped-nodes-title" className="sr-only"><LocaleText>{canonical("l_node_select")}</LocaleText></span>
          {(["input", "output", "ground"] as const).map(role => <button
            key={role} type="button" className="button secondary"
            disabled={issues.some(issue => issue.step === 0)}
            aria-pressed={!!state.nodes[role] && selected === state.nodes[role]}
            onClick={() => {setSelected(state.nodes[role]); setTool("highlight"); setFirst(null);}}
          >{role === "input" ? "IN" : role === "output" ? "OUT" : "GND"}</button>)}
        </div>
        <p className="mapping-feedback"><LocaleText>{canonical(issues.some(issue => issue.step === 0) ? "l_node_missing" : "l_node_mapping")}</LocaleText></p>
        <p><LocaleText>{canonical("l_topology")}</LocaleText></p>
        <details><summary><LocaleText>{canonical("m0386")}</LocaleText></summary><p><LocaleText>{canonical("l_probe")}</LocaleText></p></details>
        <p className="caption">
          <LocaleText>{canonical("m0085")}</LocaleText>
        </p>
      </section>

        <section className="card">
          <h2>
            <LocaleText>{canonical("m0095")}</LocaleText>
          </h2>
          <label>
            <LocaleText>{canonical("m0096")}</LocaleText>
            <LocaleAttributes>
              <select
                aria-label={canonical("m0096")}
                value={tool}
                onChange={(e) => {
                  setTool(e.target.value);
                  setFirst(null);
                  setMessage("");
                }}
              >
                <option value="highlight">
                  <LocaleText>{canonical("m0097")}</LocaleText>
                </option>
                <LocaleAttributes>
                  <optgroup label={canonical("m0098")}>
                    <option value="input">
                      <LocaleText>{canonical("m0099")}</LocaleText>
                    </option>
                    <option value="output">
                      <LocaleText>{canonical("m0100")}</LocaleText>
                    </option>
                    <option value="ground">
                      <LocaleText>{canonical("m0101")}</LocaleText>
                    </option>
                  </optgroup>
                </LocaleAttributes>
                <LocaleAttributes>
                  <optgroup label={canonical("m0102")}>
                    <LocaleText>
                      {kinds.map((k) => (
                        <option value={k} key={k}>
                          <LocaleText>{partLabel(k)}</LocaleText>
                        </option>
                      ))}
                    </LocaleText>
                  </optgroup>
                </LocaleAttributes>
              </select>
            </LocaleAttributes>
          </label>
          <p role="status">
            <LocaleText>
              {first
                ? canonical("m0103", {
                    p0: first,
                  })
                : tool === "highlight"
                  ? canonical("m0104")
                  : canonical("m0105")}
            </LocaleText>
          </p>
          <LocaleText>
            {first && (
              <button className="text-button" onClick={() => setFirst(null)}>
                <LocaleText>{canonical("m0106")}</LocaleText>
              </button>
            )}
          </LocaleText>
          <p className="caption">
            <LocaleText>{canonical("m0107")}</LocaleText>
          </p>
          <div className="board-toolbar">
            <label>
              <LocaleText>{canonical("m0108")}</LocaleText>
              <LocaleAttributes>
                <select
                  aria-label={canonical("m0108")}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                >
                  <option value="1">
                    <LocaleText>{canonical("m0109")}</LocaleText>
                  </option>
                  <option value="1.25">125%</option>
                  <option value="1.5">
                    <LocaleText>{canonical("m0110")}</LocaleText>
                  </option>
                </select>
              </LocaleAttributes>
            </label>
            <p className="caption">
              <LocaleText>{canonical("m0111")}</LocaleText>
            </p>
          </div>
          <LocaleAttributes>
            <div
              className="bb-scroll"
              role="region"
              aria-label={canonical("m0112")}
              tabIndex={0}
            >
              <LocaleText>
                {boards.map((board) => (
                  <div key={board}>
                    <strong>
                      {" "}
                      <LocaleText>{canonical("qa0018")}</LocaleText>{" "}
                      <LocaleText>{board}</LocaleText>
                      <LocaleText>{canonical("m0113")}</LocaleText>
                    </strong>
                    <div
                      className="bb-board"
                      style={{
                        width: 1764 * zoom,
                        gridTemplateColumns: `repeat(63, ${28 * zoom}px)`,
                        gridTemplateRows: `repeat(14, ${30 * zoom}px)`,
                        fontSize: `${10 * zoom}px`,
                      }}
                    >
                      <svg
                        className="bb-connections"
                        viewBox={`0 0 ${rows * 28} 420`}
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <LocaleText>
                          {state.parts
                            .filter(
                              (p) =>
                                holeInfo(p.a).board === board &&
                                holeInfo(p.b).board === board,
                            )
                            .map((p) => {
                              const i = state.parts.indexOf(p);
                              const a = point(p.a),
                                b = point(p.b);
                              return (
                                <g key={p.id}>
                                  <line
                                    x1={a.x}
                                    y1={a.y}
                                    x2={b.x}
                                    y2={b.y}
                                    stroke={colors[p.kind]}
                                    strokeWidth={p.kind === "wire" ? 3 : 5}
                                    strokeDasharray={
                                      p.kind === "button" && !p.closed
                                        ? "4 6"
                                        : undefined
                                    }
                                  />
                                  <rect
                                    x={(a.x + b.x) / 2 - 12}
                                    y={(a.y + b.y) / 2 - 9}
                                    width="24"
                                    height="18"
                                    fill="var(--surface)"
                                  />
                                  <text
                                    x={(a.x + b.x) / 2}
                                    y={(a.y + b.y) / 2 + 4}
                                    textAnchor="middle"
                                    fill="currentColor"
                                    fontSize="11"
                                  >
                                    <LocaleText>{i + 1}</LocaleText>
                                  </text>
                                </g>
                              );
                            })}
                        </LocaleText>
                      </svg>
                      <LocaleText>
                        {holes
                          .filter((h) => holeInfo(h).board === board)
                          .map((h) => (
                            <LocaleAttributes key={h}>
                              <button
                                id={`bb-hole-${h}`}
                                tabIndex={focusHoles[board] === h ? 0 : -1}
                                onFocus={() =>
                                  setFocusHoles((previous) => ({
                                    ...previous,
                                    [board]: h,
                                  }))
                                }
                                onKeyDown={(e) => {
                                  const current = holeInfo(h);
                                  const row = tracks.indexOf(
                                    current.track as (typeof tracks)[number],
                                  );
                                  const moves: Record<
                                    string,
                                    [number, number]
                                  > = {
                                    ArrowRight: [row, current.column + 1],
                                    ArrowLeft: [row, current.column - 1],
                                    ArrowDown: [row + 1, current.column],
                                    ArrowUp: [row - 1, current.column],
                                    Home: [row, 1],
                                    End: [row, rows],
                                  };
                                  const target = moves[e.key];
                                  if (target) {
                                    e.preventDefault();
                                    const [nextRow, column] = target;
                                    if (
                                      nextRow >= 0 &&
                                      nextRow < tracks.length &&
                                      column >= 1 &&
                                      column <= rows
                                    )
                                      document
                                        .getElementById(
                                          `bb-hole-${board}.${tracks[nextRow]}${column}`,
                                        )
                                        ?.focus();
                                  }
                                }}
                                className={`bb-hole ${holeInfo(h).track.endsWith("P") ? "bb-positive" : holeInfo(h).track.endsWith("N") ? "bb-negative" : ""} ${selected && net(h) === net(selected) ? "bb-highlight" : ""} ${first === h ? "bb-first" : ""} ${diagnosticHoles.some(anchor => net(anchor) === net(h)) ? "bb-diagnostic" : ""}`}
                                aria-label={canonical("m0114", {
                                  p0: h,
                                })}
                                aria-description={diagnosticHoles.some(anchor => net(anchor) === net(h)) ? canonical("qa_board_related") : undefined}
                                aria-pressed={
                                  !!selected && net(h) === net(selected)
                                }
                                onClick={() => choose(h)}
                              >
                                <span>
                                  <LocaleText>{h.slice(2)}</LocaleText>
                                </span>
                              </button>
                            </LocaleAttributes>
                          ))}
                      </LocaleText>
                    </div>
                  </div>
                ))}
              </LocaleText>
            </div>
          </LocaleAttributes>
          <p className="caption">
            <LocaleText>{canonical("m0115")}</LocaleText>
          </p>
          <dl className="bb-nodes">
            <LocaleText>
              {(["input", "output", "ground"] as Role[]).map((r) => (
                <div key={r}>
                  <dt>
                    <LocaleText>
                      {r === "input" ? "IN" : r === "output" ? "OUT" : "GND"}
                    </LocaleText>
                  </dt>
                  <dd>
                    <LocaleText>
                      {state.nodes[r] ?? canonical("m0116")}
                    </LocaleText>
                  </dd>
                </div>
              ))}
            </LocaleText>
          </dl>
          <LocaleText>
            {selected && (
              <details data-testid="board-node-details"><summary><LocaleText>{canonical("p19_node_details")}</LocaleText></summary><p data-testid="node-description">
                <LocaleText>{canonical("m0117")}</LocaleText>
                <LocaleText>{selected}</LocaleText>
                <LocaleText>{canonical("m0118")}</LocaleText>
                <LocaleText> </LocaleText>
                <LocaleText>
                  {holes.filter((h) => net(h) === net(selected)).join(", ")}
                </LocaleText>
              </p></details>
            )}
          </LocaleText>
        </section>
        <aside>
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0119")}</LocaleText>
            </h2>
            <LocaleText>
              {!state.parts.length && (
                <p>
                  <LocaleText>{canonical("m0120")}</LocaleText>
                </p>
              )}
            </LocaleText>
            <LocaleText>
              {state.parts.map((p, i) => (
                <div className="bb-part" key={p.id}>
                  <strong>
                    <LocaleText>{i + 1}</LocaleText>.{" "}
                    <LocaleText>{partLabel(p.kind)}</LocaleText>
                  </strong>
                  <p>
                    <LocaleText>{p.a}</LocaleText> →{" "}
                    <LocaleText>{p.b}</LocaleText>
                  </p>
                  <LocaleText>
                    {p.kind === "button" && (
                      <button
                        className="button secondary"
                        onClick={() =>
                          edit({
                            ...state,
                            parts: state.parts.map((v) =>
                              v.id === p.id
                                ? {
                                    ...v,
                                    closed: !v.closed,
                                  }
                                : v,
                            ),
                          })
                        }
                      >
                        <LocaleText>
                          {p.closed ? canonical("m0121") : canonical("m0122")}
                        </LocaleText>
                      </button>
                    )}
                  </LocaleText>
                  <LocaleAttributes>
                    <button
                      className="text-button"
                      aria-label={canonical("m0123", {
                        p0: i + 1,
                      })}
                      onClick={() =>
                        edit({
                          ...state,
                          parts: state.parts.filter((v) => v.id !== p.id),
                        })
                      }
                    >
                      <LocaleText>{canonical("m0124")}</LocaleText>
                    </button>
                  </LocaleAttributes>
                </div>
              ))}
            </LocaleText>
            <p className="caption">
              <LocaleText>{canonical("m0125")}</LocaleText>
            </p>
          </section>
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0126")}</LocaleText>
            </h2>
            <button
              className="button secondary"
              onClick={() => setChecked(true)}
            >
              <LocaleText>{canonical("m0127")}</LocaleText>
            </button>
            <LocaleText>
              {checked &&
                (currentIssues.length ? (
                  <LocaleAttributes>
                    <ul aria-label={canonical("m0128")}>
                      <LocaleText>
                        {currentIssues.map((issue, i) => (
                          <li key={i} data-code={issue.code}>
                            <LocaleText>{issue.message}</LocaleText>
                            {issue.relatedHoles.length > 0 && <button type="button" className="text-button" onClick={() => {
                              setDiagnosticHoles(issue.relatedHoles);
                              setTool("highlight");
                              setFirst(null);
                              // Bring the learner's existing affected net into view, including
                              // the horizontally panned board, and announce its description.
                              document.getElementById(`bb-hole-${issue.relatedHoles[0]}`)?.focus();
                            }}><LocaleText>{canonical("qa_board_examine")}</LocaleText></button>}
                          </li>
                        ))}
                      </LocaleText>
                    </ul>
                  </LocaleAttributes>
                ) : (
                  <p role="status">
                    <LocaleText>{canonical("m0129")}</LocaleText>
                  </p>
                ))}
            </LocaleText>
            <LocaleText>
              {message && (
                <p role="alert">
                  <LocaleText>{message}</LocaleText>
                </p>
              )}
            </LocaleText>
          </section>
        </aside>
      </div>
      <LocaleText>
        {state.step === 4 && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0130")}</LocaleText>
            </h2>
            <label>
              <LocaleText>{canonical("m0131")}</LocaleText>
              <LocaleAttributes>
                <textarea
                  aria-label={canonical("m0131")}
                  maxLength={2000}
                  value={state.explanation}
                  onChange={(e) =>
                    edit({
                      ...state,
                      explanation: e.target.value,
                    })
                  }
                  placeholder={canonical("m0132")}
                />
              </LocaleAttributes>
            </label>
            <label>
              <LocaleText>{canonical("m0133")}</LocaleText>
              <LocaleAttributes>
                <input
                  aria-label={canonical("m0134")}
                  type="number"
                  min={imported?10:1}
                  max={imported?1000:10000}
                  value={frequency}
                  onChange={(e) => {
                    setFrequency(Number(e.target.value));
                    if(imported)setDirty(true);
                    setResult(null);
                  }}
                />
              </LocaleAttributes>
            </label>
            <button
              className="button"
              disabled={!state.explanation.trim() || issues.length > 0}
              onClick={() => {
                try {
                  if(imported) {
                    const active=readHandoff(localStorage.getItem(HANDOFF_KEY));
                    if(active.confirmed.revision!==imported.confirmed.revision||active.confirmed.fileHash!==imported.confirmed.fileHash){setImportError(true);return;}
                  }
                  setResult(simulateBoard(state, frequency, imported?.config));
                  setMessage("");
                } catch {
                  setMessage(canonical("m0135"));
                }
              }}
            >
              <LocaleText>{canonical("m0136")}</LocaleText>
            </button>
            <LocaleText>
              {result && (
                <div className="notice" data-testid="breadboard-result">
                  <strong>
                    <LocaleText>{imported?canonical("p16_board_simulation"):canonical("m0137")}</LocaleText>
                  </strong>
                  <p>
                    <LocaleText>{canonical("m0138")}</LocaleText>
                    <LocaleText>{result.gain.toFixed(6)}</LocaleText>
                    <LocaleText>{canonical("m0139")}</LocaleText>
                    <LocaleText> </LocaleText>
                    <LocaleText>{result.phaseDeg.toFixed(4)}</LocaleText>
                    <LocaleText>{canonical("m0140")}</LocaleText>
                    <LocaleText> </LocaleText>
                    <LocaleText>{result.outputVpp.toFixed(6)}</LocaleText> Vpp
                  </p>
                  <p>
                    fc = 1/(2πRC) ={" "}
                    <LocaleText>{result.cutoff.toFixed(6)}</LocaleText> Hz · τ =
                    RC =<LocaleText> </LocaleText>
                    <LocaleText>{result.tau}</LocaleText> s
                  </p>
                  <p>
                    <LocaleText>{imported?canonical("ci_assumptions"):canonical("m0141")}</LocaleText>
                  </p>
                </div>
              )}
            </LocaleText>
          </section>
        )}
      </LocaleText>
      <p>
        <Link className="text-link" href="/lab/experiments/rc-low-pass">
          <LocaleText>{canonical("m0142")}</LocaleText>
        </Link>
      </p>
    </>
  );
}
