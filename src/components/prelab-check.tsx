"use client";
import Link from "next/link";
import { prelabChecklist } from "@/lib/instrument-safety/checklist";
import { evaluateSafety } from "@/lib/instrument-safety/rules";
import { useSafetyTraining } from "./use-safety-training";
import { RuleResult } from "./rule-result";
export function PrelabCheck() {
  const { state, setState, ready, error } = useSafetyTraining();
  const understood = prelabChecklist.filter(
    (c) => state.checklist[c.id] === "understood",
  ).length;
  const review =
    Object.values(state.checklist).some((a) => a === "uncertain") ||
    !!state.instructorNotes.trim();
  // Self-reported understanding never turns missing physical evidence into verified ratings.
  const result = evaluateSafety({ "rating-unknown": "unknown" }, true, review);
  return (
    <>
      <div className="page-label">PRE-LAB / LEARNING CHECKLIST</div>
      <h1>실험 전, 설명할 수 있는지 확인하세요.</h1>
      <p className="lead">
        자기 이해를 정리하는 체크리스트입니다. 장비 상태를 시험하거나 실험을
        허가하지 않습니다.
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="notice">
        체크 완료는 실제 장비 안전 검증·운전 가능 판정이 아닙니다. 모든 항목을
        이해했다고 선택해도 모델별 공식 정격과 현장 검토는 별도입니다. 보호
        접지와 장비 정격을 우회하지 마세요.
      </div>
      <p>
        이해 확인 {ready ? understood : 0} / {prelabChecklist.length}
      </p>
      <progress
        aria-label="체크리스트 이해 진행"
        value={ready ? understood : 0}
        max={prelabChecklist.length}
      />
      <div className="grid two">
        {prelabChecklist.map((c) => (
          <fieldset className="card prelab-item" key={c.id} disabled={!ready}>
            <legend>{c.title}</legend>
            <p>{c.prompt}</p>
            {(
              [
                ["not-reviewed", "아직 검토하지 않음"],
                ["understood", "개념을 설명할 수 있음"],
                ["uncertain", "불확실함 · 강사에게 질문 필요"],
              ] as const
            ).map(([value, label]) => (
              <label className="option" key={value}>
                <input
                  type="radio"
                  name={c.id}
                  checked={state.checklist[c.id] === value}
                  onChange={() =>
                    setState((s) => ({
                      ...s,
                      checklist: { ...s.checklist, [c.id]: value },
                    }))
                  }
                />
                {label}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
      <article className="card">
        <label>
          내가 예상한 실험별 위험
          <textarea
            maxLength={2000}
            value={state.riskNotes}
            onChange={(e) =>
              setState((s) => ({ ...s, riskNotes: e.target.value }))
            }
            placeholder="극성, 기준점, 저장 에너지 등 어떤 조건이 불명확한가요?"
          />
        </label>
        <label>
          강사에게 확인할 질문
          <textarea
            maxLength={2000}
            value={state.instructorNotes}
            onChange={(e) =>
              setState((s) => ({ ...s, instructorNotes: e.target.value }))
            }
            placeholder="질문이 남아 있으면 강사 검토 필요로 표시합니다."
          />
        </label>
        <p className="caption">
          이 기기의 로컬 학습 기록입니다. 강사에게 자동 전송되지 않으며 승인이나
          검토 완료를 기록하지 않습니다. 민감한 개인정보를 작성하지 마세요.
        </p>
      </article>
      <RuleResult result={result} />
      <div className="actions">
        <Link href="/safety/instruments" className="button">
          계측기별 상황 복습 →
        </Link>
        <Link href="/lab" className="text-link">
          교육용 가상 DC 실험 보기 →
        </Link>
      </div>
    </>
  );
}
