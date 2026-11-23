"use client";
import Link from "next/link";
import { useState } from "react";
import {
  hypotheses,
  type InvestigationCase,
  type HypothesisId,
} from "@/lib/investigations/registry";
import {
  observeCase,
  referenceParameters,
  resolveParameters,
  applyTrial,
  formatField,
  materiallyDifferent,
  evidenceSupports,
  type Trial,
} from "@/lib/investigations/model";
import {
  assessConclusion,
  alternativeExplanation,
  type Verdict,
} from "@/lib/investigations/state";
import { useInvestigation } from "./use-investigation";
import { InvestigationObservation } from "./investigation-observation";
const steps = ["예측", "관찰", "비교", "가설", "조사", "성찰"];
export function InvestigationWorkspace({
  scenario: s,
}: {
  scenario: InvestigationCase;
}) {
  const { state: d, setState, ready, error } = useInvestigation(s);
  const [variable, setVariable] = useState(s.controls[0].id);
  const [value, setValue] = useState("0");
  const [message, setMessage] = useState("");
  const current = resolveParameters(s, d.history);
  const initialObservation = observeCase(s, s.initial);
  const referenceObservation = observeCase(s, referenceParameters(s));
  const currentObservation = observeCase(s, current);
  const control = s.controls.find((c) => c.id === variable)!;
  const option = control.values[Number(value)];
  const changed = option && option.value !== current[variable];
  const next = (step: number) => {
    setMessage("");
    setState((v) => ({ ...v, step, unlocked: Math.max(v.unlocked, step) }));
  };
  function run() {
    if (!changed || !d.workingReason.trim() || d.history.length >= 100) return;
    const trial: Trial = {
      variable,
      value: option.value,
      hypothesis: d.workingHypothesis,
      reason: d.workingReason,
      date: new Date().toISOString(),
    };
    applyTrial(s, current, trial);
    setState((v) => ({ ...v, history: [...v.history, trial] }));
    setMessage("한 변수만 변경한 관찰을 기록했습니다.");
  }
  function conclude() {
    if (
      !d.initialHypothesis ||
      !d.history.length ||
      !d.evidence.trim() ||
      !d.conclusion.trim() ||
      !d.workingReason.trim() ||
      d.attempts.length >= 100
    )
      return;
    const outcome = assessConclusion(
      s,
      d.history,
      d.inspected,
      d.workingHypothesis,
      d.verdict,
    );
    setState((v) => ({
      ...v,
      attempts: [
        ...v.attempts,
        {
          hypothesis: v.workingHypothesis,
          reason: v.workingReason,
          evidence: v.evidence,
          conclusion: v.conclusion,
          verdict: v.verdict,
          trialCount: v.history.length,
          inspected: v.inspected,
          outcome,
        },
      ],
    }));
    setMessage(
      outcome === "supported"
        ? "모델 수치 패턴과 수정 가설이 일치합니다. 근거를 연결한 성찰을 기록했습니다."
        : outcome === "insufficient"
          ? "아직 근거가 부족합니다. 정보 확인과 값을 구분할 수 있는 통제 실험이 필요합니다."
          : "현재 선택한 설명은 모델 근거와 완전히 일치하지 않습니다. 대안 설명을 검토하고 다시 조사할 수 있습니다.",
    );
  }
  const hypothesisForm = (
    <>
      <label>
        현재 원인 가설
        <select
          aria-label="현재 원인 가설"
          value={d.workingHypothesis}
          onChange={(e) =>
            setState((v) => ({
              ...v,
              workingHypothesis: e.target.value as HypothesisId,
            }))
          }
        >
          {hypotheses.map((h) => (
            <option key={h.id} value={h.id}>
              {h.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        현재 가설의 이유
        <textarea
          aria-label="현재 가설의 이유"
          maxLength={2000}
          value={d.workingReason}
          onChange={(e) =>
            setState((v) => ({ ...v, workingReason: e.target.value }))
          }
        />
      </label>
    </>
  );
  if (!ready) return <p role="status">조사 기록을 불러오는 중…</p>;
  return (
    <>
      <Link className="text-link" href="/lab/troubleshooting">
        ← 측정 문제 조사 목록
      </Link>
      <div className="page-label">
        MEASUREMENT INVESTIGATION / {s.id.toUpperCase()}
      </div>
      <h1>{s.title}</h1>
      <p className="lead">{s.question}</p>
      <div className="notice">
        가상 교육 모델입니다. 물리량·측정값·화면 표현·정보 부족을 구분합니다.
        제조사 정격·실제 장비 안전을 검증하지 않으며 실물 연결이나 SCPI 제어는
        없습니다.
      </div>
      {error && <p role="alert">{error}</p>}
      <nav className="experiment-steps" aria-label="오류 조사 단계">
        {steps.map((label, i) => (
          <button
            key={label}
            disabled={i > d.unlocked}
            aria-current={d.step === i ? "step" : undefined}
            onClick={() => next(i)}
          >
            {i + 1}. {label}
          </button>
        ))}
      </nav>
      {d.step === 0 && (
        <section className="card">
          <h2>1. 무엇을 예상하나요?</h2>
          <p>
            값과 단위 또는 기대하는 표시 상태를 적으세요. 아직 시뮬레이션 결과나
            원인 해설을 공개하지 않습니다. 첫 관찰 이후 최초 예측은 보존하며
            수정 설명은 성찰 단계에 기록합니다.
          </p>
          <label>
            예상 결과
            <input
              aria-label="예상 결과"
              disabled={d.unlocked > 0}
              value={d.prediction}
              maxLength={2000}
              onChange={(e) =>
                setState((v) => ({ ...v, prediction: e.target.value }))
              }
            />
          </label>
          <label>
            예상한 이유
            <textarea
              aria-label="예상한 이유"
              maxLength={2000}
              disabled={d.unlocked > 0}
              value={d.predictionReason}
              onChange={(e) =>
                setState((v) => ({ ...v, predictionReason: e.target.value }))
              }
            />
          </label>
          <button
            className="button"
            disabled={!d.prediction.trim() || !d.predictionReason.trim()}
            onClick={() => next(1)}
          >
            예측 기록 후 관찰하기 →
          </button>
        </section>
      )}
      {d.step === 1 && (
        <>
          <h2>2. 초기 조건의 관찰</h2>
          <InvestigationObservation scenario={s} parameters={s.initial} />
          <button className="button" onClick={() => next(2)}>
            차이 비교하기 →
          </button>
        </>
      )}
      {d.step === 2 && (
        <section className="card">
          <h2>3. 어느 층의 값이 달라졌나요?</h2>
          <p>학생 예상: {d.prediction}</p>
          <p>예상 근거: {d.predictionReason}</p>
          <p className="caption">
            비교 기준은 같은 공칭 회로와 목표를 정상 보정·표준 표시로 관찰한
            교육 모델입니다. 실제 장비 인증값이 아닙니다.
          </p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>물리량/표현</th>
                  <th>비교 기준 모델</th>
                  <th>초기 관찰</th>
                  <th>비교</th>
                </tr>
              </thead>
              <tbody>
                {initialObservation.fields.map((f) => {
                  const ref = referenceObservation.fields.find(
                    (v) => v.id === f.id,
                  )!;
                  return (
                    <tr key={f.id}>
                      <th>{f.label}</th>
                      <td>{formatField(ref)}</td>
                      <td>{formatField(f)}</td>
                      <td>
                        {f.value === null || ref.value === null
                          ? "정보 부족"
                          : materiallyDifferent(f.value, ref.value)
                            ? "다름"
                            : "일치"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <button className="button" onClick={() => next(3)}>
            원인 가설 세우기 →
          </button>
        </section>
      )}
      {d.step === 3 && (
        <section className="card">
          <h2>4. 무엇이 원인일까요?</h2>
          {d.initialHypothesis ? (
            <>
              <p>
                초기 가설은 보존됩니다:{" "}
                {
                  hypotheses.find((h) => h.id === d.initialHypothesis!.id)
                    ?.label
                }
              </p>
              <p>{d.initialHypothesis.reason}</p>
              <p>
                조사 단계에서 현재 가설을 수정하고 변화 과정을 기록할 수
                있습니다.
              </p>
            </>
          ) : (
            hypothesisForm
          )}
          <button
            className="button"
            disabled={!d.workingReason.trim()}
            onClick={() => {
              setState((v) => ({
                ...v,
                initialHypothesis: v.initialHypothesis ?? {
                  id: v.workingHypothesis,
                  reason: v.workingReason,
                },
                step: 4,
                unlocked: Math.max(v.unlocked, 4),
              }));
              setMessage("");
            }}
          >
            가설 기록 후 조사하기 →
          </button>
        </section>
      )}
      {d.step === 4 && (
        <>
          <h2>5. 한 변수만 바꾸어 확인하세요.</h2>
          <div className="grid two">
            <section className="card">
              {hypothesisForm}
              <label>
                조사 변수
                <select
                  aria-label="조사 변수"
                  value={variable}
                  onChange={(e) => {
                    setVariable(e.target.value);
                    setValue("0");
                  }}
                >
                  {s.controls.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <p>
                현재 조건:{" "}
                {
                  control.values.find((o) => o.value === current[variable])
                    ?.label
                }
              </p>
              <label>
                다음 시험값
                <select
                  aria-label="다음 시험값"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                >
                  {control.values.map((o, i) => (
                    <option key={i} value={i}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <p className="caption">
                다른 모든 조건을 유지합니다. 이전 시험에서 이 변수 하나만 바꾼
                다음 모델을 다시 계산합니다.
              </p>
              <button
                className="button"
                disabled={
                  !changed || !d.workingReason.trim() || d.history.length >= 100
                }
                onClick={run}
              >
                한 변수 통제 실험 실행
              </button>
              <hr />
              <button
                className="button secondary"
                disabled={d.inspected}
                onClick={() => setState((v) => ({ ...v, inspected: true }))}
              >
                {d.inspected ? "모델 조건 확인됨" : "설정·부품 정보 확인"}
              </button>
              {d.inspected && (
                <div className="notice">
                  <p>
                    {s.kind === "rc"
                      ? `모델 기준: 실제 프로브 ${currentObservation.config.scope.actualProbe}:1 · 표시 보정 ${currentObservation.config.scope.configuredProbe}× · R ${currentObservation.config.resistance} Ω · C ${Number((currentObservation.config.capacitance * 1e9).toPrecision(8))} nF · 주파수 ${currentObservation.config.frequency} Hz · 소스 저항 ${currentObservation.config.sourceResistance} Ω`
                      : `모델 기준: R ${currentObservation.config.resistance} Ω · 전원 목표 ${currentObservation.config.voltage} V · 전류 제한 ${currentObservation.config.currentLimit} A · DMM ${currentObservation.config.meter.mode}`}
                  </p>
                  <ul>
                    {s.controls.map((c) => (
                      <li key={c.id}>
                        {c.label}:{" "}
                        {c.values.find((o) => o.value === current[c.id])?.label}
                      </li>
                    ))}
                  </ul>
                  <p>
                    소스·부품·계측 값은 가상 모델 설정이며 제조사 검증값이
                    아닙니다. 무작위 잡음을 사용하지 않습니다.
                  </p>
                </div>
              )}
              {d.history.length >= 100 && (
                <p className="caption">
                  이 사례의 최대 100개 시험을 기록했습니다. 기존 기록을
                  보존합니다.
                </p>
              )}
            </section>
            <section className="card">
              <h3>현재 조건의 시뮬레이션</h3>
              <InvestigationObservation scenario={s} parameters={current} />
            </section>
          </div>
          <section className="card">
            <h3>통제 실험 기록 · {d.history.length}회</h3>
            {d.history.length === 0 ? (
              <p>아직 시험하지 않았습니다.</p>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>회차/한 변수</th>
                      <th>변경 전</th>
                      <th>변경 후</th>
                      <th>가설</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.history.map((t, i) => {
                      const before = resolveParameters(
                        s,
                        d.history.slice(0, i),
                      );
                      const after = applyTrial(s, before, t);
                      const a = observeCase(s, before).fields.find(
                        (f) => f.id === s.primary,
                      )!;
                      const b = observeCase(s, after).fields.find(
                        (f) => f.id === s.primary,
                      )!;
                      return (
                        <tr key={i}>
                          <th>
                            {i + 1}.{" "}
                            {s.controls.find((c) => c.id === t.variable)?.label}
                            : {String(before[t.variable])} → {String(t.value)}
                          </th>
                          <td>{formatField(a)}</td>
                          <td>{formatField(b)}</td>
                          <td>
                            {
                              hypotheses.find((h) => h.id === t.hypothesis)
                                ?.label
                            }
                            <details>
                              <summary>시험 당시 이유</summary>
                              {t.reason}
                            </details>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <button
            className="button"
            disabled={!d.history.length}
            onClick={() => next(5)}
          >
            근거를 바탕으로 성찰하기 →
          </button>
        </>
      )}
      {d.step === 5 && (
        <section className="card">
          <h2>6. 증거가 설명을 지지하나요?</h2>
          <p>
            <Link className="text-link" href={`/reflection/tutor#${s.id}`}>
              이 조사로 튜터와 성찰하기 →
            </Link>
          </p>
          <div className="notice">
            <strong>처음의 예상과 가설</strong>
            <p>
              {d.prediction} · {d.predictionReason}
            </p>
            <p>
              {hypotheses.find((h) => h.id === d.initialHypothesis?.id)?.label}{" "}
              · {d.initialHypothesis?.reason}
            </p>
          </div>
          {hypothesisForm}
          <label>
            수정 가설에 대한 증거 판단
            <select
              aria-label="수정 가설에 대한 증거 판단"
              value={d.verdict}
              onChange={(e) =>
                setState((v) => ({ ...v, verdict: e.target.value as Verdict }))
              }
            >
              <option value="inconclusive">아직 판단하기 어렵다</option>
              <option value="supports">통제 실험이 지지한다</option>
              <option value="rejects">통제 실험이 지지하지 않는다</option>
            </select>
          </label>
          <label>
            근거로 사용할 시험과 관찰
            <textarea
              aria-label="근거로 사용할 시험과 관찰"
              maxLength={2000}
              value={d.evidence}
              onChange={(e) =>
                setState((v) => ({ ...v, evidence: e.target.value }))
              }
            />
          </label>
          <label>
            처음과 달라진 나의 설명
            <textarea
              aria-label="처음과 달라진 나의 설명"
              maxLength={2000}
              value={d.conclusion}
              onChange={(e) =>
                setState((v) => ({ ...v, conclusion: e.target.value }))
              }
            />
          </label>
          <div className="actions">
            <button
              className="button"
              disabled={
                !d.evidence.trim() ||
                !d.conclusion.trim() ||
                !d.workingReason.trim() ||
                d.attempts.length >= 100
              }
              onClick={conclude}
            >
              근거와 성찰 기록하기
            </button>
            <button className="text-button" onClick={() => next(4)}>
              통제 실험으로 돌아가기
            </button>
          </div>
          <p className="caption">
            자동 확인은 정해진 모델 수치의 변화·정보 확인·가설 범주만
            비교합니다. 작성 문장의 과학적 타당성을 AI가 채점하지 않습니다. 판단
            보류와 가설 수정도 기록됩니다.
          </p>
          {d.attempts.length > 0 && (
            <>
              <h3>설명 검토와 대안</h3>
              <p>{s.mechanism}</p>
              {hypotheses
                .filter((h) => h.id !== s.expected)
                .map((h) => (
                  <details key={h.id}>
                    <summary>{h.label}: 왜 이 설명만으로는 부족한가요?</summary>
                    <p>{alternativeExplanation(s, h.id)}</p>
                  </details>
                ))}
              <h3>처음과 수정된 설명의 기록</h3>
              {d.attempts.map((a, i) => (
                <article className="feedback" key={i}>
                  <strong>
                    {i + 1}.{" "}
                    {a.outcome === "supported"
                      ? "모델 근거와 일치"
                      : a.outcome === "insufficient"
                        ? "추가 근거 필요"
                        : "가설 재검토"}
                  </strong>
                  <p>
                    {hypotheses.find((h) => h.id === a.hypothesis)?.label} ·{" "}
                    {a.reason}
                  </p>
                  <p>
                    시험 {a.trialCount}회 시점의 근거: {a.evidence}
                  </p>
                  <p>{a.conclusion}</p>
                </article>
              ))}
            </>
          )}
        </section>
      )}
      {d.step >= 1 && (
        <section className="card investigation-hints">
          <h3>필요할 때만 여는 단계별 힌트</h3>
          <button
            className="button secondary"
            disabled={d.hints >= 3}
            onClick={() => setState((v) => ({ ...v, hints: v.hints + 1 }))}
          >
            다음 힌트 보기 ({d.hints}/3)
          </button>
          {s.hints.slice(0, d.hints).map((hint, i) => (
            <p key={i}>
              힌트 {i + 1}: {hint}
            </p>
          ))}
        </section>
      )}
      {message && (
        <p role="status" aria-label="조사 기록 알림">
          {message}
        </p>
      )}
      <p className="caption">
        제조사 입력 한계·대역폭·실제 공차 분포·잡음·과도 응답은 재현하지
        않습니다. 체크나 성찰 기록은 실제 장비의 안전 승인 또는 운전 허가가
        아닙니다.
      </p>
    </>
  );
}
