"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { investigationCases } from "@/lib/investigations/registry";
import {
  decodeInvestigation,
  investigationKey,
} from "@/lib/investigations/state";
export function InvestigationHub() {
  const [status, setStatus] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      setStatus(
        Object.fromEntries(
          investigationCases.map((s) => {
            const d = decodeInvestigation(
              s,
              localStorage.getItem(investigationKey(s.id)),
            );
            return [
              s.id,
              d.attempts.some((a) => a.outcome === "supported")
                ? "근거와 일치하는 성찰 기록됨"
                : d.unlocked
                  ? `진행 중 · 시험 ${d.history.length}회`
                  : "아직 조사하지 않음",
            ];
          }),
        ),
      );
    } catch {
      setError("로컬 조사 기록을 읽지 못했습니다.");
    }
  }, []);
  return (
    <>
      <div className="page-label">MEASUREMENT TROUBLESHOOTING</div>
      <h1>측정값이 다르다면, 무엇부터 의심할까요?</h1>
      <p className="lead">
        예측 → 관찰 → 비교 → 가설 → 한 변수 조사 → 성찰. 답을 고르는 데서 끝나지
        않고 근거로 설명하세요.
      </p>
      <div className="notice">
        모든 수치는 가상 회로·계측 모델로 계산합니다. 임의 오차나 잡음은
        추가하지 않으며 부품 편차는 고정된 교육용 사례입니다. 제조사 정격이나
        실제 장비 상태를 판정하지 않습니다.
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="grid two">
        {investigationCases.map((s, i) => (
          <Link
            className="card"
            href={`/lab/troubleshooting/${s.id}`}
            key={s.id}
          >
            <span className="eyebrow">INVESTIGATION {i + 1}</span>
            <h2>{s.title}</h2>
            <p>{s.question}</p>
            <p>{status[s.id] ?? "기록 확인 중…"}</p>
            <span className="text-link">조사 시작 / 이어하기 →</span>
          </Link>
        ))}
      </div>
      <Link className="text-link" href="/lab/experiments">
        통합 실험으로 돌아가기 →
      </Link>
    </>
  );
}
