"use client";
import Link from "next/link";
import { useState } from "react";
import {
  experiments,
  type ExperimentId,
  type ExperimentConfig,
} from "@/lib/experiments/types";
import { runExperiment, physicalKey } from "@/lib/experiments/run";
import { validPrediction, canRun } from "@/lib/experiments/storage";
import { useExperiment } from "./use-experiment";
import { useLearning } from "./learning-provider";
import { ExperimentControls } from "./experiment-controls";
import { ExperimentResults } from "./experiment-results";
const steps = [
  "배우기",
  "예측하기",
  "설정하기",
  "실험하기",
  "분석하기",
  "성찰하기",
];
export function ExperimentWorkspace({ id }: { id: ExperimentId }) {
  const experiment = experiments.find((x) => x.id === id)!;
  const { state: s, setState, ready, error } = useExperiment(id);
  const learning = useLearning();
  const [message, setMessage] = useState("");
  let configError = "";
  try {
    runExperiment(id, s.config);
  } catch (e) {
    configError = e instanceof Error ? e.message : "모델 계산 불가";
  }
  const navigate = (step: number) => {
    setMessage("");
    setState((v) => ({ ...v, step }));
  };
  const change = (patch: Partial<ExperimentConfig>) =>
    setState((v) => ({
      ...v,
      config: { ...v.config, ...patch },
      runConfig: null,
      runPrediction: null,
      runDate: null,
      saved: false,
    }));
  const allowed = (step: number) =>
    step <= 2 ||
    (step === 3 && canRun(id, s) && !configError) ||
    (step >= 4 && !!s.runConfig);
  function save() {
    if (
      !s.runConfig ||
      !s.runPrediction ||
      !Object.values(s.reflection).every((v) => v.trim()) ||
      s.saved
    )
      return;
    const r = runExperiment(id, s.runConfig);
    const observation =
      r.kind === "rc"
        ? `RC: R=${s.runConfig.resistance} Ω, C=${s.runConfig.capacitance} F, f=${s.runConfig.frequency} Hz; 관찰 이득 ${r.observedGain ?? "없음"}, 위상 ${r.observedPhaseDeg ?? "없음"}°`
        : `DC: R=${s.runConfig.resistance} Ω; V=${r.physical.voltage} V, I=${r.physical.current} A, ${r.physical.state}; DMM ${r.meter.value ?? "차단"} ${r.meter.unit}`;
    learning.update((v) => ({
      ...v,
      completedExperiments: Array.from(
        new Set([...v.completedExperiments, id]),
      ),
      reflections: [
        {
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          observation,
          hypothesis: s.reflection.hypothesis,
          evidence: s.reflection.evidence,
          conclusion:
            s.reflection.explanation + " 다음 탐구: " + s.reflection.nextTest,
          source: "self",
        },
        ...v.reflections,
      ],
    }));
    setState((v) => ({ ...v, saved: true }));
    setMessage(
      "실험과 자기 성찰을 이 기기에 기록했습니다. AI 평가가 아닙니다.",
    );
  }
  if (!ready) return <p role="status">실험 기록을 불러오는 중…</p>;
  return (
    <>
      <Link href="/lab/experiments" className="text-link">
        ← 통합 실험 목록
      </Link>
      <div className="page-label">SHARED VIRTUAL LAB / {id.toUpperCase()}</div>
      <h1>{experiment.title}</h1>
      <p className="lead">{experiment.equipment}</p>
      <div className="notice">
        모든 연결과 측정은 가상입니다. 교육용 이상적 모델이며 공식 장비 정격
        재현은 검증 대기입니다. 실제 장비 안전 확인·실험 허가가 아닙니다.{" "}
        <Link className="text-link" href="/safety/prelab">
          실험 전 학습 체크리스트 →
        </Link>
      </div>
      {error && <p role="alert">{error}</p>}
      <nav className="experiment-steps" aria-label="실험 학습 단계">
        {steps.map((label, i) => (
          <button
            key={label}
            disabled={!allowed(i)}
            aria-current={s.step === i ? "step" : undefined}
            onClick={() => navigate(i)}
          >
            {i + 1}. {label}
          </button>
        ))}
      </nav>
      <div className="workflow-focus" aria-label="이번 학습 안내">
        <span className="pill">이번 단계</span>
        <strong>{steps[s.step]}</strong>
        <p>
          {
            [
              "실험의 목적과 모델 가정을 살펴봐요.",
              "결과를 보기 전에 나의 예상과 이유를 적어요.",
              "조건을 바꾸면 예측도 다시 확인해요.",
              "시뮬레이션을 실행해 관측값을 얻어요.",
              "예측·이론·관측을 나누어 비교해요.",
              "근거를 바탕으로 나의 설명을 남겨요.",
            ][s.step]
          }
        </p>
      </div>
      <p className="caption">
        현재 단계 {s.step + 1} / 6 ·{" "}
        {s.saved ? "이 실험 자기 성찰 기록됨" : "학습 진행 중"}
      </p>
      {s.step === 0 && (
        <section className="card">
          <h2>1. 이론과 목표</h2>
          <p>{experiment.objective}</p>
          {id === "rc-low-pass" ? (
            <>
              <p>
                저항 뒤 커패시터 양단의 전압을 관찰하는 가상 RC 회로입니다.
                정상상태 사인파만 다룹니다.
              </p>
              <div className="equations">
                τ = RC · fc = 1/(2πRC)
                <br />
                H(jω) = 1/(1 + jωRC)
                <br />
                |H| = 1/√(1+(ωRC)²) · ∠H = −atan(ωRC)
              </div>
              <p>
                주파수가 커질수록 출력의 진폭이 작아지고 위상이 지연됩니다.
                차단점에서 진폭비는 1/√2이며 위상은 −45°입니다. 축 설정은 신호의
                물리 주파수나 전압을 바꾸지 않습니다.
              </p>
            </>
          ) : (
            <>
              <div className="equations">
                V = IR · I요구 = Vset/R
                <br />
                I실제 = min(I요구, Ilimit) · V실제 = I실제 R
              </div>
              <p>
                CV에서는 전압을 유지합니다. 요구 전류가 제한을 넘으면 CC에서
                전압이 낮아집니다. DMM의 전압·전류 기능과 단자는 가상으로
                선택하며 실제 배선 절차를 제공하지 않습니다.
              </p>
            </>
          )}
          <p className="caption">
            잡음·임의 오차·실제 과도/보호 동작은 추가하지 않습니다. 모델링하지
            않은 차이는 만들어 내지 않습니다.
          </p>
          <button className="button" onClick={() => navigate(1)}>
            예측 단계로 →
          </button>
        </section>
      )}
      {s.step === 1 && (
        <section className="card">
          <h2>2. 이론적 결과를 먼저 예측하세요.</h2>
          <p>
            현재 조건: R = {s.config.resistance} Ω ·{" "}
            {id === "rc-low-pass"
              ? `C = ${s.config.capacitance * 1e9} nF, f = ${s.config.frequency} Hz, Vpp = ${s.config.vpp} V`
              : `Vset = ${s.config.voltage} V, Ilimit = ${s.config.currentLimit} A`}{" "}
            · 출력 {s.config.enabled ? "ON" : "OFF"}.
          </p>
          <p className="caption">
            무부하 RC 입력 기준 또는 제한 없는 DC 출력 ON 이론과, 실제 설정을
            구분해 생각하세요. 구성 단계에서 물리 조건을 바꾸면 이 단계에서
            예측을 다시 확인해야 합니다.
          </p>
          <label>
            {id === "rc-low-pass"
              ? "예측 이득 (Vout/Vin)"
              : "예측 출력 전압 (V)"}
            <input
              type="number"
              step="any"
              value={s.prediction.first}
              onChange={(e) =>
                setState((v) => ({
                  ...v,
                  prediction: { ...v.prediction, first: e.target.value },
                  predictionKey: null,
                  runConfig: null,
                  runPrediction: null,
                  runDate: null,
                  saved: false,
                }))
              }
            />
          </label>
          <label>
            {id === "rc-low-pass" ? "예측 위상차 (°)" : "예측 출력 전류 (mA)"}
            <input
              type="number"
              step="any"
              value={s.prediction.second}
              onChange={(e) =>
                setState((v) => ({
                  ...v,
                  prediction: { ...v.prediction, second: e.target.value },
                  predictionKey: null,
                  runConfig: null,
                  runPrediction: null,
                  runDate: null,
                  saved: false,
                }))
              }
            />
          </label>
          <label>
            예측 근거
            <textarea
              maxLength={2000}
              aria-label="예측 근거"
              value={s.prediction.reason}
              onChange={(e) =>
                setState((v) => ({
                  ...v,
                  prediction: { ...v.prediction, reason: e.target.value },
                  predictionKey: null,
                  runConfig: null,
                  runPrediction: null,
                  runDate: null,
                  saved: false,
                }))
              }
            />
          </label>
          {configError && (
            <p className="notice">{configError} · 설정 단계에서 수정하세요.</p>
          )}
          <button
            className="button"
            disabled={!validPrediction(s.prediction) || !!configError}
            onClick={() =>
              setState((v) => ({
                ...v,
                predictionKey: physicalKey(id, v.config),
                step: 2,
              }))
            }
          >
            예측 확인 후 설정하기 →
          </button>
        </section>
      )}
      {s.step === 2 && (
        <>
          <h2>3. 가상 회로와 계측기 설정</h2>
          <ExperimentControls id={id} c={s.config} change={change} />
          {configError && (
            <p role="alert" aria-label="실험 설정 오류" className="notice">
              {configError}
            </p>
          )}
          {!canRun(id, s) && (
            <div className="notice">
              물리 조건 또는 예측이 바뀌었습니다. 새 조건의 예측을 확인한 뒤
              실행하세요.{" "}
              <button className="text-button" onClick={() => navigate(1)}>
                예측 다시 확인하기
              </button>
            </div>
          )}
          <button
            className="button"
            disabled={!canRun(id, s) || !!configError}
            onClick={() => navigate(3)}
          >
            실험 단계로 →
          </button>
        </>
      )}
      {s.step === 3 && (
        <section className="card">
          <h2>4. 결정론적 회로 시뮬레이션</h2>
          <svg
            className="experiment-circuit"
            viewBox="0 0 600 210"
            role="img"
            aria-label={
              id === "rc-low-pass"
                ? "가상 RC 회로: 소스 저항 뒤 입력 노드, 직렬 저항, 출력 노드의 병렬 커패시터"
                : "가상 DC 회로: 전원과 저항 부하"
            }
          >
            <path
              d={
                id === "rc-low-pass"
                  ? "M70 75V35H430M70 135V170H430"
                  : "M70 75V35H500V170H70V135"
              }
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3"
            />
            <circle
              cx="70"
              cy="105"
              r="30"
              fill="var(--surface)"
              stroke="var(--accent)"
              strokeWidth="3"
            />
            <rect
              x="225"
              y="20"
              width="110"
              height="30"
              fill="var(--surface)"
              stroke="var(--accent)"
              strokeWidth="3"
            />
            <text x="235" y="12" fill="var(--ink)" fontSize="14">
              R {s.config.resistance} Ω
            </text>
            {id === "rc-low-pass" && (
              <>
                <rect
                  x="120"
                  y="20"
                  width="55"
                  height="30"
                  fill="var(--surface)"
                  stroke="var(--accent)"
                  strokeWidth="2"
                />
                <text x="110" y="12" fontSize="12" fill="var(--ink)">
                  Rs {s.config.sourceResistance} Ω
                </text>
                <path
                  d="M430 35V85M400 85H460M400 100H460M430 100V170"
                  stroke="var(--accent)"
                  strokeWidth="3"
                />
                <text x="210" y="70" fill="var(--ink)" fontSize="14">
                  입력
                </text>
                <text x="435" y="60" fill="var(--ink)" fontSize="14">
                  출력
                </text>
                <text x="340" y="130" fill="var(--ink)" fontSize="14">
                  C {s.config.capacitance * 1e9} nF
                </text>
              </>
            )}
            <text x="90" y="200" fill="var(--muted)" fontSize="13">
              개념 연결도 · 모든 연결은 가상 · 접지/실제 배선 지침 아님
            </text>
          </svg>
          <p className="caption">
            {id === "rc-low-pass"
              ? `소스 저항 ${s.config.sourceResistance} Ω와 ${s.config.scopeLoading ? "양 노드의 유한 프로브 저항 부하" : "무한 입력 저항 모델"}를 계산에 적용합니다.`
              : "전원·부하와 DMM 측정 모델을 같은 회로 값에 연결합니다."}
          </p>
          <button
            className="button"
            disabled={!canRun(id, s) || !!configError}
            onClick={() =>
              setState((v) => ({
                ...v,
                runConfig: structuredClone(v.config),
                runPrediction: { ...v.prediction },
                runDate: new Date().toISOString(),
                saved: false,
              }))
            }
          >
            실험 실행
          </button>
          {s.runConfig && s.runPrediction && (
            <>
              <h3>현재 실행의 시뮬레이션 관찰</h3>
              <ExperimentResults
                id={id}
                config={s.runConfig}
                prediction={s.runPrediction}
              />
              <button className="button" onClick={() => navigate(4)}>
                결과 분석하기 →
              </button>
            </>
          )}
        </section>
      )}
      {s.step === 4 && s.runConfig && s.runPrediction && (
        <>
          <h2>5. 예측과 관찰을 비교하세요.</h2>
          <p className="caption">
            현재 실행에 고정된 회로·계측 설정과 예측으로 계산합니다. 설정을
            수정하면 이 실행 결과는 무효화되어 다시 실행해야 합니다.
          </p>
          <ExperimentResults
            id={id}
            config={s.runConfig}
            prediction={s.runPrediction}
            analyze
          />
          <button className="button" onClick={() => navigate(5)}>
            성찰 기록하기 →
          </button>
        </>
      )}
      {s.step === 5 && s.runConfig && (
        <section className="card">
          <h2>6. 나의 설명과 다음 실험</h2>
          <p>
            <Link className="text-link" href={`/reflection/tutor#${id}`}>
              이 실행으로 소크라테스식 튜터 시작하기 →
            </Link>
          </p>
          <p>AI 평가 없이 실제 모델 관찰을 근거로 설명을 남깁니다.</p>
          {(
            [
              ["hypothesis", "처음의 가설"],
              ["evidence", "관찰 근거"],
              ["explanation", "차이를 설명하는 이유"],
              ["nextTest", "다음에 확인할 조건"],
            ] as const
          ).map(([key, label]) => (
            <label key={key}>
              {label}
              <textarea
                maxLength={2000}
                aria-label={label}
                value={s.reflection[key]}
                onChange={(e) =>
                  setState((v) => ({
                    ...v,
                    reflection: { ...v.reflection, [key]: e.target.value },
                  }))
                }
                disabled={s.saved}
              />
            </label>
          ))}
          <button
            className="button"
            disabled={
              s.saved ||
              !learning.ready ||
              !Object.values(s.reflection).every((v) => v.trim())
            }
            onClick={save}
          >
            {s.saved ? "성찰 기록됨" : "실험과 성찰 저장하기"}
          </button>
          <p className="caption">
            브라우저 로컬 기록입니다. 개인정보를 적지 마세요. 완료 표시는 장비
            안전 인증이 아닙니다.
          </p>
          <Link className="text-link" href="/reflection">
            저장한 자기 성찰 보기 →
          </Link>
        </section>
      )}
      {message && <p role="status">{message}</p>}
    </>
  );
}
