"use client";
import Link from "next/link";
import { useState } from "react";
import { simulateDC } from "@/lib/simulation/dc";
import { dcExperiment } from "@/lib/registry";
import { useLearning } from "./learning-provider";
export function VirtualLab() {
  const { state, ready, update } = useLearning();
  const [voltage, setVoltage] = useState(5);
  const [resistance, setResistance] = useState(1000);
  const [result, setResult] = useState<{
    voltage: number;
    resistance: number;
    current: number;
    power: number;
    prediction: string;
    reason: string;
  } | null>(null);
  const [message, setMessage] = useState("");
  function run() {
    const output = simulateDC({ voltageV: voltage, resistanceOhm: resistance });
    setResult({
      voltage,
      resistance,
      current: output.currentA,
      power: output.powerW,
      prediction: state.prediction.currentMA,
      reason: state.prediction.reason,
    });
    setMessage("");
  }
  function save() {
    update((s) => ({
      ...s,
      completedExperiments: Array.from(
        new Set([...s.completedExperiments, dcExperiment.id]),
      ),
    }));
    setMessage(
      "실험 수행을 이 기기에 기록했습니다. 결과를 근거로 성찰을 이어가세요.",
    );
  }
  return (
    <>
      <div className="notice">
        교육용 이상적 회로입니다. 실제 계측기 연결과 SCPI 제어는 없습니다.
        장비별 동작·입력 보호·정격을 재현하지 않습니다.
      </div>
      <div className="lab-grid">
        <section className="card">
          <span className="eyebrow">01 / PREDICT</span>
          <h2>먼저 예측하기</h2>
          <label>
            예측 전류 (mA)
            <input
              type="number"
              value={state.prediction.currentMA}
              onChange={(e) =>
                update((s) => ({
                  ...s,
                  prediction: { ...s.prediction, currentMA: e.target.value },
                }))
              }
            />
          </label>
          <label>
            예측의 이유
            <textarea
              value={state.prediction.reason}
              onChange={(e) =>
                update((s) => ({
                  ...s,
                  prediction: { ...s.prediction, reason: e.target.value },
                }))
              }
              placeholder="전압과 저항의 관계를 설명해 보세요."
            />
          </label>
          <span className="eyebrow">02 / CONFIGURE</span>
          <h3>교육용 전원 · 저항 설정</h3>
          <label>
            전압 <output>{voltage} V</output>
            <input
              aria-label="전압"
              type="range"
              min="0"
              max="12"
              step="0.5"
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
            />
          </label>
          <label>
            저항 <output>{resistance} Ω</output>
            <input
              aria-label="저항"
              type="range"
              min="100"
              max="10000"
              step="100"
              value={resistance}
              onChange={(e) => setResistance(Number(e.target.value))}
            />
          </label>
          <button
            className="button"
            disabled={
              !ready ||
              state.prediction.currentMA.trim() === "" ||
              !Number.isFinite(Number(state.prediction.currentMA)) ||
              !state.prediction.reason.trim()
            }
            onClick={run}
          >
            예측 후 시뮬레이션 실행
          </button>
        </section>
        <section className="card">
          <span className="eyebrow">03 / OBSERVE</span>
          <h2>이상적 DC 회로</h2>
          <svg
            className="circuit"
            viewBox="0 0 440 220"
            role="img"
            aria-label="이상적인 직류 전원과 저항 하나가 연결된 닫힌 회로"
          >
            <path
              d="M90 78V35H315V68M315 152V190H90V142"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <circle
              cx="90"
              cy="110"
              r="32"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              d="M80 97H100M90 87V107M80 124H100"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M315 68l-12 7 24 12-24 12 24 12-24 12 24 12-12 7v10"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <text x="135" y="115" fill="currentColor">
              {voltage} V
            </text>
            <text x="340" y="115" fill="currentColor">
              {resistance} Ω
            </text>
          </svg>
          {result ? (
            <>
              <div className="readouts">
                <div>
                  <span>전류 · 모델 계산값</span>
                  <strong>
                    {(result.current * 1000).toFixed(3)}
                    <small> mA</small>
                  </strong>
                </div>
                <div>
                  <span>저항 소비 전력</span>
                  <strong>
                    {(result.power * 1000).toFixed(2)}
                    <small> mW</small>
                  </strong>
                </div>
              </div>
              <p>
                실행 조건: {result.voltage} V / {result.resistance} Ω · 예측:{" "}
                {result.prediction} mA
              </p>
              <p>
                예측과 계산의 차이:{" "}
                {Math.abs(
                  Number(result.prediction) - result.current * 1000,
                ).toFixed(3)}{" "}
                mA
              </p>
              {(voltage !== result.voltage ||
                resistance !== result.resistance) && (
                <p role="status" className="notice">
                  설정이 바뀌었습니다. 위 결과는 이전 실행 조건의 값입니다. 다시
                  실행해 비교하세요.
                </p>
              )}
              <button className="button secondary" onClick={save}>
                실험 수행 기록하기
              </button>
              <Link href="/reflection" className="text-link">
                근거와 해석 정리하기 →
              </Link>
            </>
          ) : (
            <div className="empty">
              예측과 이유를 작성하고 실행하면 모델 계산값을 확인할 수 있습니다.
            </div>
          )}
          {message && <p role="status">{message}</p>}
          <h3>모델 가정</h3>
          <ul>
            {dcExperiment.assumptions.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="caption">
            식: I = V / R, P = V × I. 화면 설정 범위는 교육용이며 특정 장비
            사양이 아닙니다.
          </p>
        </section>
      </div>
    </>
  );
}
