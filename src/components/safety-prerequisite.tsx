"use client";
import Link from "next/link";
import { useLearning } from "./learning-provider";
import { safetyCompletion, safetyLessons } from "@/lib/safety";
export function SafetyPrerequisite() {
  const { state, ready } = useLearning();
  const count = safetyCompletion(state.completedLessons);
  return (
    <div className="notice">
      <strong>조작 학습 전 필수: 전기전자 실험실 기초 안전교육</strong>
      <p>
        {ready
          ? `${count} / ${safetyLessons.length} 수업 학습 완료`
          : "기록 불러오는 중…"}
        .{" "}
        {count === safetyLessons.length
          ? "이 기록은 실제 장비 안전 검증이나 실험 허가가 아닙니다."
          : "계측기 조작 학습에 앞서 안전 기초를 먼저 학습하세요."}
      </p>
      <Link className="text-link" href="/safety">
        안전 기초 학습 열기 →
      </Link>
      <p>
        <Link className="text-link" href="/safety/instruments">
          계측기별 안전 시나리오 →
        </Link>{" "}
        ·{" "}
        <Link className="text-link" href="/safety/prelab">
          실험 전 학습 체크리스트 →
        </Link>
      </p>
      <p className="caption">
        현재 계측기 페이지는 일반 원리 소개입니다. 실제 장비 조작 수업은 아직
        제공하지 않습니다.
      </p>
    </div>
  );
}
