"use client";
import Link from "next/link";
import { useLearning } from "./learning-provider";
import { instruments, safetyLessons, moduleRegistry } from "@/lib/registry";
export function Dashboard() {
  const { state, ready } = useLearning();
  const complete = safetyLessons.filter((x) =>
    state.completedLessons.includes(x.id),
  ).length;
  const experiment = state.completedExperiments.includes("ideal-dc") ? 1 : 0;
  const count = complete + experiment;
  if (!ready) return <p role="status">학습 기록을 불러오는 중…</p>;
  return (
    <>
      <div className="stats">
        <div className="card">
          <span className="eyebrow">학습 진행률</span>
          <strong>
            {Math.round((count / (safetyLessons.length + 1)) * 100)}
            <small>%</small>
          </strong>
          <progress value={count} max={safetyLessons.length + 1} />
          <p>안전 수업 {safetyLessons.length}개 + 가상 실험 1개 기준</p>
        </div>
        <div className="card">
          <span className="eyebrow">안전 개념 확인</span>
          <strong>
            {complete}
            <small> / {safetyLessons.length}</small>
          </strong>
          <p>정답과 해설을 확인한 학습만 기록</p>
        </div>
        <div className="card">
          <span className="eyebrow">자기 성찰 기록</span>
          <strong>
            {state.reflections.length}
            <small> 개</small>
          </strong>
          <p>기기에 저장한 본인의 기록</p>
        </div>
      </div>
      <section>
        <div className="section-head">
          <h2>이어서 탐구하기</h2>
          <span className="muted">전기·전자공학</span>
        </div>
        <div className="grid three">
          {moduleRegistry.map((m) => (
            <Link href={m.href} className="card" key={m.id}>
              <span className="eyebrow">{m.subject.toUpperCase()}</span>
              <h3>{m.title}</h3>
              <p>
                {m.id === "electrical-safety"
                  ? `${complete}/${safetyLessons.length} 학습 완료`
                  : m.id === "dc-resistor"
                    ? `${experiment}/1 실험 기록`
                    : m.id === "breadboard-tutor"
                      ? "노드·배선·프로브를 단계별로 탐구"
                      : m.id === "prelab-preview"
                        ? "회로 자료의 관찰과 추정을 구분"
                        : `${instruments.length}개 계측기 개념`}
              </p>
              <span className="text-link">학습 열기 →</span>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <p>
          <Link className="text-link" href="/lab/experiments">
            통합 RC·DC 실험 이어하기 →
          </Link>
        </p>
        <h2>이전 성찰 세션</h2>
        {state.reflections.length ? (
          state.reflections.map((s) => (
            <article className="card" key={s.id}>
              <span className="eyebrow">자기 성찰 · AI 평가 아님</span>
              <h3>{s.hypothesis}</h3>
              <p>{s.conclusion}</p>
              <Link href="/reflection" className="text-link">
                기록 보기 →
              </Link>
            </article>
          ))
        ) : (
          <div className="empty">
            아직 저장한 성찰이 없습니다. 실험 후 관찰과 근거를 남겨 보세요.
            <Link href="/reflection">성찰 작성하기 →</Link>
          </div>
        )}
      </section>
    </>
  );
}
