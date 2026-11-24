"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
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
  const [state, setState] = useState<BoardState>(emptyBoard),
    [ready, setReady] = useState(false),
    [dirty, setDirty] = useState(false);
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
      setState(decodeBoard(localStorage.getItem(STORAGE_KEY)));
    } catch {
      setMessage(canonical("m0070"));
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && dirty)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        setMessage(canonical("m0071"));
      }
  }, [state, ready, dirty]);
  function edit(next: BoardState) {
    setState(next);
    setDirty(true);
    setResult(null);
    setChecked(false);
    setMessage("");
  }
  const net = connectivity(state.parts),
    issues = inspectBoard(state),
    currentIssues = issues.filter((i) => i.step <= state.step);
  function choose(h: string) {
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
      <div className="notice">
        <strong>
          <LocaleText>{canonical("m0078")}</LocaleText>
        </strong>
        <p>
          <LocaleText>{canonical("m0079")}</LocaleText>
        </p>
      </div>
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
            <text x="55" y="25">
              <LocaleText>{canonical("m0082")}</LocaleText>
            </text>
            <text x="205" y="20">
              R · 1 kΩ
            </text>
            <text x="420" y="25">
              <LocaleText>{canonical("m0083")}</LocaleText>
            </text>
            <text x="410" y="85">
              C · 1 μF
            </text>
            <text x="65" y="110">
              <LocaleText>{canonical("m0084")}</LocaleText>
            </text>
          </svg>
        </LocaleAttributes>
        <p className="caption">
          <LocaleText>{canonical("m0085")}</LocaleText>
        </p>
      </section>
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
                canonical("m0087"),
                canonical("m0088"),
                canonical("m0089"),
                canonical("m0090"),
              ][state.step]
            }
          </LocaleText>
        </p>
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
                          <LocaleText>{labels[k]}</LocaleText>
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
                                className={`bb-hole ${holeInfo(h).track.endsWith("P") ? "bb-positive" : holeInfo(h).track.endsWith("N") ? "bb-negative" : ""} ${selected && net(h) === net(selected) ? "bb-highlight" : ""} ${first === h ? "bb-first" : ""}`}
                                aria-label={canonical("m0114", {
                                  p0: h,
                                })}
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
              <p data-testid="node-description">
                <LocaleText>{canonical("m0117")}</LocaleText>
                <LocaleText>{selected}</LocaleText>
                <LocaleText>{canonical("m0118")}</LocaleText>
                <LocaleText> </LocaleText>
                <LocaleText>
                  {holes.filter((h) => net(h) === net(selected)).join(", ")}
                </LocaleText>
              </p>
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
                    <LocaleText>{labels[p.kind]}</LocaleText>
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
                  min={1}
                  max={10000}
                  value={frequency}
                  onChange={(e) => {
                    setFrequency(Number(e.target.value));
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
                  setResult(simulateBoard(state, frequency));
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
                    <LocaleText>{canonical("m0137")}</LocaleText>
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
                    <LocaleText>{canonical("m0141")}</LocaleText>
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
