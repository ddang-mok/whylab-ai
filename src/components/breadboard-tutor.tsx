"use client";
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
      setMessage(
        "기록을 읽지 못했습니다. 이 화면에서 연습할 수 있지만 저장은 제한될 수 있습니다.",
      );
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready && dirty)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        setMessage(
          "저장하지 못했습니다. 브라우저 저장 공간과 권한을 확인하세요.",
        );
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
      edit({ ...state, nodes: { ...state.nodes, [tool]: h } });
      return;
    }
    if (state.parts.some((p) => p.a === h || p.b === h)) {
      setMessage(
        "이 구멍에는 이미 단자가 있습니다. 같은 노드의 다른 구멍을 선택하세요.",
      );
      return;
    }
    if (!first) {
      setFirst(h);
      return;
    }
    if (h === first) {
      setMessage("서로 다른 구멍 두 개를 선택하세요.");
      return;
    }
    if (state.parts.length >= 30) {
      setMessage("최대 서른 개까지 배치할 수 있습니다.");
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
  if (!ready) return <p role="status">브레드보드 학습 기록을 불러오는 중…</p>;
  return (
    <>
      <div className="page-label">BREADBOARD TUTOR / RC LOW-PASS</div>
      <h1>회로도의 선을, 연결의 이유로.</h1>
      <p className="lead">
        노드를 찾고 R·C를 배치한 뒤, 가상 신호원과 프로브의 기준을 비교하세요.
      </p>
      <SafetyPrerequisite />
      <div className="notice">
        <strong>가상 조립 학습 전용 · 실제 장비 안전 확인 아님</strong>
        <p>
          실제 장비 연결·활선 측정·보호 접지 변경 절차를 제공하지 않습니다. 실제
          실습은 공식 정격과 기준점 연결을 확인하고 강사에게 문의하세요. 이
          교육용 보드는 실제 브레드보드의 배선이나 장비 기능을 보증하지
          않습니다.
        </p>
      </div>
      <section className="card bb-schematic">
        <h2>목표 회로 · RC 저역통과 필터</h2>
        <svg
          viewBox="0 0 600 140"
          role="img"
          aria-label="입력에서 저항 R을 거쳐 출력으로 연결되고, 출력에서 커패시터 C를 거쳐 공통 기준으로 이어지는 회로도"
        >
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
            입력 IN
          </text>
          <text x="205" y="20">
            R · 1 kΩ
          </text>
          <text x="420" y="25">
            출력 OUT
          </text>
          <text x="410" y="85">
            C · 1 μF
          </text>
          <text x="65" y="110">
            공통 기준 GND
          </text>
        </svg>
        <p className="caption">
          C는 무극성 소자입니다. CH1은 입력–기준, CH2는 출력–기준 전압을
          비교합니다. 특정 구멍 번호의 정답은 정해져 있지 않습니다.
        </p>
      </section>
      <section className="card">
        <h2>
          {state.step + 1}. {steps[state.step]}
        </h2>
        <p>
          {
            [
              "입력·출력·기준 표시 도구를 고른 뒤 서로 다른 노드의 구멍을 지정하세요.",
              "부품 도구를 고르고 두 구멍을 차례로 선택하세요. 노드 강조로 두 단자의 연결을 확인하세요.",
              "발생기 도구로 가상 신호 단자와 기준 단자를 순서대로 놓으세요.",
              "CH1·CH2 도구로 팁을 먼저, 공통 기준 클립을 다음에 놓으세요.",
              "왜 이 배치가 저역통과 필터인지 자신의 설명을 적고 계산 결과와 비교하세요.",
            ][state.step]
          }
        </p>
        <progress aria-label="조립 학습 단계" value={state.step + 1} max={5} />
        <div className="actions">
          <button
            className="button secondary"
            disabled={state.step === 0}
            onClick={() => edit({ ...state, step: state.step - 1 })}
          >
            이전 단계
          </button>
          <button
            className="button"
            disabled={state.step === 4}
            onClick={() => {
              setChecked(true);
              if (!currentIssues.length)
                edit({ ...state, step: state.step + 1 });
            }}
          >
            연결 확인 후 다음 단계 →
          </button>
          <button
            className="text-button"
            disabled={state.hints[state.step] >= 3}
            onClick={() => {
              const next = [...state.hints];
              next[state.step]++;
              edit({ ...state, hints: next });
            }}
          >
            이 단계 힌트
          </button>
        </div>
        {hints[state.step].slice(0, state.hints[state.step]).map((h) => (
          <p className="notice" key={h}>
            {h}
          </p>
        ))}
      </section>
      <div className="grid two bb-workspace">
        <section className="card">
          <h2>가상 브레드보드</h2>
          <label>
            배치 도구
            <select
              aria-label="배치 도구"
              value={tool}
              onChange={(e) => {
                setTool(e.target.value);
                setFirst(null);
                setMessage("");
              }}
            >
              <option value="highlight">노드 강조 · 연결 탐색</option>
              <optgroup label="회로 노드 표시">
                <option value="input">입력 IN 표시</option>
                <option value="output">출력 OUT 표시</option>
                <option value="ground">기준 GND 표시</option>
              </optgroup>
              <optgroup label="소자와 가상 계측기">
                {kinds.map((k) => (
                  <option value={k} key={k}>
                    {labels[k]}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          <p role="status">
            {first
              ? `첫 단자 ${first} 선택됨 · 두 번째 구멍을 선택하세요.`
              : tool === "highlight"
                ? "구멍을 선택하면 도선으로 이어진 모든 구멍을 강조합니다."
                : "노드 표시는 한 번, 부품·계측기 단자는 두 번 선택합니다."}
          </p>
          {first && (
            <button className="text-button" onClick={() => setFirst(null)}>
              첫 단자 선택 취소
            </button>
          )}
          <p className="caption">
            사진 기반 이중 가로형 보드 · A/B는 서로 절연됩니다. 63열과 31–32열
            레일 단절은 교육 가정이며 사진 속 실제 내부 배선을 확인한 결과가
            아닙니다. 좌우로 스크롤해 전체 보드를 탐색하세요.
          </p>
          <div className="board-toolbar">
            <label>
              보드 확대
              <select
                aria-label="보드 확대"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              >
                <option value="1">100% · 기본</option>
                <option value="1.25">125%</option>
                <option value="1.5">150% · 큰 구멍</option>
              </select>
            </label>
            <p className="caption">
              방향키로 이웃 구멍 이동 · Enter 또는 Space로 선택. 확대해도 연결과
              계산은 같아요.
            </p>
          </div>
          <div
            className="bb-scroll"
            role="region"
            aria-label="브레드보드 좌우 탐색"
            tabIndex={0}
          >
            {boards.map((board) => (
              <div key={board}>
                <strong>
                  BOARD {board} · +/− 레일 / a–e / 중앙 홈 / f–j / +/− 레일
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
                              {i + 1}
                            </text>
                          </g>
                        );
                      })}
                  </svg>
                  {holes
                    .filter((h) => holeInfo(h).board === board)
                    .map((h) => (
                      <button
                        key={h}
                        id={`bb-hole-${h}`}
                        onKeyDown={(e) => {
                          const directions: Record<string, number> = {
                            ArrowRight: 1,
                            ArrowLeft: -1,
                            ArrowDown: 63,
                            ArrowUp: -63,
                          };
                          if (e.key in directions) {
                            e.preventDefault();
                            const index = holes.indexOf(h);
                            const next = holes[index + directions[e.key]];
                            if (
                              next &&
                              holeInfo(next).board === holeInfo(h).board
                            )
                              document
                                .getElementById(`bb-hole-${next}`)
                                ?.focus();
                          }
                        }}
                        className={`bb-hole ${holeInfo(h).track.endsWith("P") ? "bb-positive" : holeInfo(h).track.endsWith("N") ? "bb-negative" : ""} ${selected && net(h) === net(selected) ? "bb-highlight" : ""} ${first === h ? "bb-first" : ""}`}
                        aria-label={`구멍 ${h}`}
                        aria-pressed={!!selected && net(h) === net(selected)}
                        onClick={() => choose(h)}
                      >
                        <span>{h.slice(2)}</span>
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
          <p className="caption">
            각 번호의 a–e / f–j는 별도 금속 스트립입니다. e–f 사이 홈과 31–32열
            사이 레일은 끊겨 있습니다. +/− 표시는 전압을 만들지 않으며 점퍼선이
            실제 연결을 결정합니다. 교차한 선은 구멍에서 만날 때만 연결됩니다.
            보드 간 점퍼는 배치 목록의 양단으로 확인하세요.
          </p>
          <dl className="bb-nodes">
            {(["input", "output", "ground"] as Role[]).map((r) => (
              <div key={r}>
                <dt>{r === "input" ? "IN" : r === "output" ? "OUT" : "GND"}</dt>
                <dd>{state.nodes[r] ?? "미지정"}</dd>
              </div>
            ))}
          </dl>
          {selected && (
            <p data-testid="node-description">
              선택 {selected} · 같은 노드:{" "}
              {holes.filter((h) => net(h) === net(selected)).join(", ")}
            </p>
          )}
        </section>
        <aside>
          <section className="card">
            <h2>배치 목록 · 단자 순서</h2>
            {!state.parts.length && <p>아직 배치한 소자가 없습니다.</p>}
            {state.parts.map((p, i) => (
              <div className="bb-part" key={p.id}>
                <strong>
                  {i + 1}. {labels[p.kind]}
                </strong>
                <p>
                  {p.a} → {p.b}
                </p>
                {p.kind === "button" && (
                  <button
                    className="button secondary"
                    onClick={() =>
                      edit({
                        ...state,
                        parts: state.parts.map((v) =>
                          v.id === p.id ? { ...v, closed: !v.closed } : v,
                        ),
                      })
                    }
                  >
                    {p.closed ? "버튼 닫힘 · 열기" : "버튼 열림 · 누르기"}
                  </button>
                )}
                <button
                  className="text-button"
                  aria-label={`${i + 1}번 소자 삭제`}
                  onClick={() =>
                    edit({
                      ...state,
                      parts: state.parts.filter((v) => v.id !== p.id),
                    })
                  }
                >
                  삭제
                </button>
              </div>
            ))}
            <p className="caption">
              LED 첫 다리는 A, 두 번째는 K입니다. 버튼은 실제 4핀 패키지 배선을
              재현하지 않는 2단자 접점입니다. LED·버튼은 배치 탐구용이며 RC
              계산에는 포함하지 않습니다.
            </p>
          </section>
          <section className="card">
            <h2>연결을 설명하며 확인하기</h2>
            <button
              className="button secondary"
              onClick={() => setChecked(true)}
            >
              현재 단계 배선 검사
            </button>
            {checked &&
              (currentIssues.length ? (
                <ul aria-label="배선 피드백">
                  {currentIssues.map((issue, i) => (
                    <li key={i} data-code={issue.code}>
                      {issue.message}
                    </li>
                  ))}
                </ul>
              ) : (
                <p role="status">
                  현재 단계의 모델 연결 조건을 확인했습니다. 실제 장비 안전
                  판정이 아닙니다.
                </p>
              ))}
            {message && <p role="alert">{message}</p>}
          </section>
        </aside>
      </div>
      {state.step === 4 && (
        <section className="card">
          <h2>예측·설명과 시뮬레이션</h2>
          <label>
            나의 배치 설명
            <textarea
              aria-label="나의 배치 설명"
              maxLength={2000}
              value={state.explanation}
              onChange={(e) => edit({ ...state, explanation: e.target.value })}
              placeholder="R과 C 양단은 각각 어떤 노드이며, 주파수가 높아질 때 출력은 왜 달라질까요?"
            />
          </label>
          <label>
            입력 주파수 (Hz)
            <input
              aria-label="브레드보드 입력 주파수"
              type="number"
              min={1}
              max={10000}
              value={frequency}
              onChange={(e) => {
                setFrequency(Number(e.target.value));
                setResult(null);
              }}
            />
          </label>
          <button
            className="button"
            disabled={!state.explanation.trim() || issues.length > 0}
            onClick={() => {
              try {
                setResult(simulateBoard(state, frequency));
                setMessage("");
              } catch {
                setMessage("주파수는 1–10000 Hz의 유한값이어야 합니다.");
              }
            }}
          >
            RC 모델로 비교하기
          </button>
          {result && (
            <div className="notice" data-testid="breadboard-result">
              <strong>결정론적 시뮬레이션 · 입력 2 Vpp 사인파</strong>
              <p>
                이득 {result.gain.toFixed(6)} · 위상{" "}
                {result.phaseDeg.toFixed(4)}° · 출력{" "}
                {result.outputVpp.toFixed(6)} Vpp
              </p>
              <p>
                fc = 1/(2πRC) = {result.cutoff.toFixed(6)} Hz · τ = RC ={" "}
                {result.tau} s
              </p>
              <p>
                이상적인 배선·R·C, 소스 저항 0 Ω, 무부하 프로브 가정입니다.
                LED·실제 버튼 패키지·접촉 저항·기생 성분·실제 프로브 부하는
                계산하지 않습니다. 글의 정확성을 AI가 평가하지 않습니다.
              </p>
            </div>
          )}
        </section>
      )}
      <p>
        <Link className="text-link" href="/lab/experiments/rc-low-pass">
          소스·프로브 부하를 포함한 RC 통합 실험으로 →
        </Link>
      </p>
    </>
  );
}
