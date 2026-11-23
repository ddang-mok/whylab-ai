"use client";
import Link from "next/link";
import { useState } from "react";
import { safetyModules } from "@/lib/instrument-safety/modules";
import { evaluateSafety, gradeScenario } from "@/lib/instrument-safety/rules";
import { knowledgeForInstrument } from "@/lib/knowledge/registry";
import { hasVerifiedEvidence } from "@/lib/knowledge/verification";
import { useSafetyTraining } from "./use-safety-training";
import { RuleResult } from "./rule-result";
export function InstrumentSafetyTraining({
  instrumentId,
}: {
  instrumentId: string;
}) {
  const module = safetyModules.find((m) => m.id === instrumentId)!;
  const [index, setIndex] = useState(0);
  const scenario = module.scenarios[index];
  const [hazards, setHazards] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [graded, setGraded] = useState<boolean | null>(null);
  const { state, setState, ready, error } = useSafetyTraining();
  const profile = knowledgeForInstrument(instrumentId);
  const facts =
    profile?.facts.filter((f) =>
      scenario.knowledgeFeatures.includes(f.feature),
    ) ?? [];
  const missing =
    facts.length !== scenario.knowledgeFeatures.length ||
    facts.some((f) => !hasVerifiedEvidence(f));
  const completion = module.scenarios.filter((s) =>
    state.completedScenarios.includes(s.id),
  ).length;
  function reset(next = index) {
    setIndex(next);
    setHazards([]);
    setReason("");
    setGraded(null);
  }
  function submit() {
    const correct = gradeScenario(scenario, hazards, reason);
    setGraded(correct);
    setState((s) => ({
      ...s,
      completedScenarios: correct
        ? Array.from(new Set([...s.completedScenarios, scenario.id]))
        : s.completedScenarios,
      attempts: [
        ...s.attempts,
        {
          scenarioId: scenario.id,
          hazards: [...hazards],
          reasonId: reason,
          correct,
        },
      ].slice(-100),
    }));
  }
  return (
    <>
      <Link className="text-link" href="/safety/instruments">
        ← 계측기별 안전교육
      </Link>
      <div className="page-label">INSTRUMENT SAFETY / CONCEPT TRAINING</div>
      <h1>{module.title}</h1>
      <p className="lead">
        위험의 대상과 원인을 설명하는 가상 학습 · 실제 장비 조작 절차 아님
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="notice">
        실제 장비 안전 확인·실험 허가가 아닙니다. 활선 전원 측정·고전압
        실습·보호 접지 우회 지침을 제공하지 않습니다. 정격이나 기준점이
        불확실하면 멈추고 강사에게 확인하세요.
      </div>
      <div className="grid two">
        {module.topics.map((t) => (
          <article className="card" key={t.title}>
            <h2>{t.title}</h2>
            <p>{t.explanation}</p>
          </article>
        ))}
      </div>
      <p className="caption">
        학습 완료 {ready ? completion : 0} / {module.scenarios.length} · 이
        기기에만 저장됩니다.
      </p>
      <progress
        aria-label="시나리오 학습 진행"
        max={module.scenarios.length}
        value={ready ? completion : 0}
      />
      <nav className="scenario-tabs" aria-label="학습 시나리오">
        {module.scenarios.map((s, i) => (
          <button
            key={s.id}
            aria-pressed={index === i}
            onClick={() => reset(i)}
          >
            {i + 1}. {s.title}
            {ready && state.completedScenarios.includes(s.id)
              ? " · 학습 완료"
              : ""}
          </button>
        ))}
      </nav>
      <article className="card">
        <span className="eyebrow">
          SCENARIO {index + 1} / {module.scenarios.length}
        </span>
        <h2>{scenario.title}</h2>
        <p className="lesson-text">{scenario.situation}</p>
        <p className="caption">검토 대상: {scenario.affected.join(" · ")}</p>
        <fieldset disabled={graded !== null}>
          <legend>
            어떤 위험 요인이 있나요? 해당하는 항목을 모두 선택하세요.
          </legend>
          {scenario.hazards.map((h) => (
            <label className="option" key={h.id}>
              <input
                type="checkbox"
                checked={hazards.includes(h.id)}
                onChange={(e) =>
                  setHazards((v) =>
                    e.target.checked
                      ? [...v, h.id]
                      : v.filter((x) => x !== h.id),
                  )
                }
              />
              {h.label}
            </label>
          ))}
        </fieldset>
        <fieldset disabled={graded !== null}>
          <legend>왜 위험할 수 있나요?</legend>
          {scenario.reasons.map((r) => (
            <label className="option" key={r.id}>
              <input
                type="radio"
                name="scenario-reason"
                checked={reason === r.id}
                onChange={() => setReason(r.id)}
              />
              {r.label}
            </label>
          ))}
        </fieldset>
        <div className="actions">
          <button
            className="button"
            disabled={!ready || !hazards.length || !reason || graded !== null}
            onClick={submit}
          >
            위험과 이유 확인하기
          </button>
          {graded !== null && (
            <button className="button secondary" onClick={() => reset()}>
              다시 풀기
            </button>
          )}
        </div>
        {graded !== null && (
          <div role="status" className="feedback">
            <strong>
              {graded
                ? "학습 완료 · 위험과 이유를 확인했습니다."
                : "다시 생각해 보세요. 이번 응답은 학습 완료로 기록하지 않습니다."}
            </strong>
            <p>
              위험:{" "}
              {scenario.hazards
                .filter((h) => scenario.correctHazards.includes(h.id))
                .map((h) => h.label)
                .join(" · ")}
            </p>
            <p>
              이유:{" "}
              {
                scenario.reasons.find((r) => r.id === scenario.correctReason)
                  ?.label
              }
            </p>
            <p>{scenario.explanation}</p>
            <p className="caption">
              {missing
                ? "일반 원리 해설 · 모델별 공식 근거 검증 대기. 구체적 장비 정격과 보호 성능은 주장하지 않습니다."
                : "연결된 모델별 공식 자료의 검증 메타데이터 확인됨. 실제 장비 상태 검증은 별도입니다."}
            </p>
            <Link
              className="text-link"
              href={`/instruments/${instrumentId}#instrument-evidence`}
            >
              관련 기술 항목과 출처 보기 →
            </Link>
          </div>
        )}
        {graded !== null && (
          <RuleResult result={evaluateSafety(scenario.observations, missing)} />
        )}
        <div className="lesson-navigation">
          <button
            className="text-button"
            disabled={index === 0}
            onClick={() => reset(index - 1)}
          >
            ← 이전 상황
          </button>
          {index < module.scenarios.length - 1 ? (
            <button className="text-button" onClick={() => reset(index + 1)}>
              다음 상황 →
            </button>
          ) : (
            <Link className="text-link" href="/safety/prelab">
              실험 전 학습 체크리스트 →
            </Link>
          )}
        </div>
      </article>
    </>
  );
}
