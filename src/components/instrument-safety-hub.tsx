"use client";
import Link from "next/link";
import { safetyModules } from "@/lib/instrument-safety/modules";
import { useSafetyTraining } from "./use-safety-training";
export function InstrumentSafetyHub() {
  const { state, ready, error } = useSafetyTraining();
  return (
    <>
      <div className="page-label">INSTRUMENT SAFETY ACADEMY</div>
      <h1>계측기 안전, 상황 속에서 이해하기</h1>
      <p className="lead">
        학생 본인·주변 사람·계측기·측정 대상을 함께 생각하며 위험과 이유를
        설명하세요.
      </p>
      <div className="notice">
        기초 안전교육을 먼저 학습하세요. 이 모듈은 가상 상황의 이해 확인이며
        실제 장비 안전 검증이나 운전 허가가 아닙니다. 모델별 공식 정격은 검증
        대기 상태입니다.
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <Link className="text-link" href="/safety">
          기초 안전교육 →
        </Link>
        <Link className="button" href="/safety/prelab">
          실험 전 학습 체크리스트 →
        </Link>
      </div>
      <section className="grid two safety-module-grid">
        {safetyModules.map((m) => (
          <Link
            className="card"
            key={m.id}
            href={`/safety/instruments/${m.id}`}
          >
            <span className="eyebrow">VIRTUAL SCENARIO</span>
            <h2>{m.title}</h2>
            <p>{m.topics.map((t) => t.title).join(" · ")}</p>
            <p>
              학습 완료{" "}
              {ready
                ? m.scenarios.filter((s) =>
                    state.completedScenarios.includes(s.id),
                  ).length
                : 0}{" "}
              / {m.scenarios.length}
            </p>
            <span className="text-link">위험과 이유 탐구 →</span>
          </Link>
        ))}
      </section>
    </>
  );
}
