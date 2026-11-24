"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Plus,
  FileUp,
  FlaskConical,
  BookOpen,
  ShieldCheck,
} from "lucide-react";
import { useLearning } from "./learning-provider";
import { learningOverview } from "@/lib/learning/journey";
import { safetyLessons, moduleRegistry } from "@/lib/registry";
import { LearningJourney } from "./learning-journey";
export function Dashboard() {
  const { state, ready } = useLearning();
  const [overview, setOverview] = useState<ReturnType<
    typeof learningOverview
  > | null>(null);
  useEffect(() => {
    if (ready)
      setOverview(
        learningOverview(state, {
          getItem: (key) => localStorage.getItem(key),
        }),
      );
  }, [state, ready]);
  if (!ready || !overview) return <p role="status">학습 기록을 불러오는 중…</p>;
  const count = overview.lessons + overview.completed;
  return (
    <>
      <section className="continue-card" aria-labelledby="continue-title">
        <div>
          <span className="eyebrow">CONTINUE LEARNING · 다음 한 걸음</span>
          <h2 id="continue-title">{overview.next.title}</h2>
          <p>{overview.next.description}</p>
          <Link className="button" href={overview.next.href}>
            {overview.next.action}
            <ArrowRight size={17} />
          </Link>
        </div>
        <div className="continue-art" aria-hidden="true">
          <FlaskConical size={52} />
          <span>예측 → 관찰 → 이해</span>
          <div className="continue-wave">∿∿∿</div>
        </div>
      </section>
      <div className="quick-actions">
        <Link className="quick-action" href="/lab/experiments">
          <Plus />
          <span>
            <strong>새 실험 시작</strong>
            <small>RC 필터 또는 옴의 법칙</small>
          </span>
          <ArrowRight />
        </Link>
        <Link className="quick-action" href="/prelab">
          <FileUp />
          <span>
            <strong>회로 자료 올리기</strong>
            <small>관찰과 추정을 구분해요</small>
          </span>
          <ArrowRight />
        </Link>
      </div>
      <section aria-label="실제 학습 기록">
        <div className="section-head">
          <h2>내가 쌓은 학습 기록</h2>
          <span className="muted">이 브라우저에 저장된 기록</span>
        </div>
        <div className="stats student-stats">
          <div className="card">
            <ShieldCheck size={20} />
            <span className="eyebrow">안전 개념 확인</span>
            <strong>
              {overview.lessons}
              <small> / {safetyLessons.length}</small>
            </strong>
            <p>성공한 개념 확인만 집계합니다.</p>
          </div>
          <div className="card">
            <FlaskConical size={20} />
            <span className="eyebrow">통합 실험 실행</span>
            <strong>
              {overview.recordedRuns.length}
              <small> / 2</small>
            </strong>
            <p>RC·DC의 저장된 실행 조건 기준</p>
          </div>
          <div className="card">
            <BookOpen size={20} />
            <span className="eyebrow">나의 성찰</span>
            <strong>
              {state.reflections.length}
              <small> 개</small>
            </strong>
            <p>본인이 작성하고 저장한 노트</p>
          </div>
        </div>
        <div className="progress-summary">
          <label htmlFor="learning-progress">
            기록된 학습 완료 {count} / {safetyLessons.length + 3}
          </label>
          <progress
            id="learning-progress"
            value={count}
            max={safetyLessons.length + 3}
          />
          <p className="caption">
            안전 수업 6개 + 기초·통합 실험 3개 기준입니다. 탐색한 페이지나
            배치한 부품을 완료로 세지 않습니다. 실제 장비 안전 승인이나 성적이
            아닙니다.
          </p>
        </div>
      </section>
      <LearningJourney />
      <section>
        <div className="section-head">
          <h2>필요한 학습 바로 찾기</h2>
          <Link className="text-link" href="/reflection">
            AI 성찰·나의 노트 →
          </Link>
        </div>
        <div className="grid three module-cards">
          {moduleRegistry.map((m) => (
            <Link className="card" href={m.href} key={m.id}>
              <span className="eyebrow">
                {m.id === "electrical-safety"
                  ? "먼저 이해하기"
                  : m.id === "prelab-preview"
                    ? "자료와 질문"
                    : "직접 탐구하기"}
              </span>
              <h3>{m.title}</h3>
              <p>
                {m.id === "electrical-safety"
                  ? `${overview.lessons}/6 학습 완료`
                  : m.id === "dc-resistor"
                    ? "예측부터 성찰까지 가상으로"
                    : m.id === "breadboard-tutor"
                      ? "연결을 확인하며 RC 회로 조립"
                      : m.id === "prelab-preview"
                        ? "PDF·이미지에서 보이는 정보 확인"
                        : "네 계측기의 설정과 관측 비교"}
              </p>
              <span className="text-link">학습 열기 →</span>
            </Link>
          ))}
        </div>
      </section>
      {overview.recordedRuns.length > 0 && (
        <section>
          <h2>다시 살펴볼 실험</h2>
          <div className="grid two">
            {overview.recordedRuns.map((e) => (
              <Link
                className="card"
                href={`/lab/experiments/${e.id}`}
                key={e.id}
              >
                <span className="pill">시뮬레이션 실행 기록</span>
                <h3>{e.title}</h3>
                <p>
                  {e.state.saved
                    ? "학생 성찰 저장됨"
                    : "실행 결과를 분석하고 나의 설명을 남겨 보세요."}
                </p>
                <span className="text-link">기록 이어보기 →</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <section>
        <h2>이전 성찰 세션</h2>
        {state.reflections.length ? (
          state.reflections.slice(0, 3).map((s) => (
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
