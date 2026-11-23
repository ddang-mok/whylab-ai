"use client";
import { useState } from "react";
import { useLearning } from "./learning-provider";
export function Reflection() {
  const { state, ready, update } = useLearning();
  const [observation, setObservation] = useState("");
  const [hypothesis, setHypothesis] = useState("");
  const [evidence, setEvidence] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [saved, setSaved] = useState(false);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    update((s) => ({
      ...s,
      reflections: [
        {
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
          observation,
          hypothesis,
          evidence,
          conclusion,
          source: "self",
        },
        ...s.reflections,
      ],
    }));
    setSaved(true);
    setObservation("");
    setHypothesis("");
    setEvidence("");
    setConclusion("");
  }
  return (
    <>
      <div className="notice">
        이 페이지는 자기 성찰 노트입니다. 별도의 튜터 페이지에서 실험 기록에
        연결된 질문을 연습할 수 있습니다. 아래 질문은 고정된 안내이며 AI 평가가
        아닙니다.
      </div>
      <div className="grid two">
        <form className="card" onSubmit={submit}>
          <span className="eyebrow">YOUR SCIENTIFIC NOTEBOOK</span>
          <h2>나의 생각을 근거와 연결하기</h2>
          <label>
            관찰한 결과
            <textarea
              required
              maxLength={2000}
              value={observation}
              onChange={(e) => {
                setObservation(e.target.value);
                setSaved(false);
              }}
              placeholder="설정 조건과 관찰한 값을 함께 적어 보세요."
            />
          </label>
          <label>
            처음의 가설
            <textarea
              required
              maxLength={2000}
              value={hypothesis}
              onChange={(e) => setHypothesis(e.target.value)}
            />
          </label>
          <label>
            근거 비교
            <textarea
              required
              maxLength={2000}
              value={evidence}
              onChange={(e) => setEvidence(e.target.value)}
              placeholder="예측과 관찰이 어떻게 같거나 달랐나요?"
            />
          </label>
          <label>
            최종 성찰
            <textarea
              required
              maxLength={2000}
              value={conclusion}
              onChange={(e) => setConclusion(e.target.value)}
              placeholder="다음에는 어떤 조건을 바꾸어 확인하고 싶나요?"
            />
          </label>
          <button
            className="button"
            disabled={
              !ready ||
              ![observation, hypothesis, evidence, conclusion].every((x) =>
                x.trim(),
              )
            }
          >
            자기 성찰 저장하기
          </button>
          {saved && <p role="status">이 기기에 자기 성찰을 저장했습니다.</p>}
          <p className="caption">
            브라우저에만 저장됩니다. 민감한 개인정보를 적지 마세요.
            기기·브라우저 간 동기화와 AI 전송은 없습니다.
          </p>
        </form>
        <aside>
          <article className="card">
            <span className="eyebrow">REFLECTION PROMPTS / 고정 안내</span>
            <h2>답보다 좋은 질문</h2>
            <ul className="prompt-list">
              <li>어떤 관찰이 가설을 지지하나요?</li>
              <li>사용한 모델에서 생략한 조건은 무엇인가요?</li>
              <li>하나의 조건만 바꾼다면 어떤 결과를 예상하나요?</li>
            </ul>
            <p className="caption">점수나 자동 평가를 생성하지 않습니다.</p>
          </article>
          <h2>이전 성찰 세션</h2>
          {ready && state.reflections.length === 0 && (
            <div className="empty">저장된 세션이 없습니다.</div>
          )}
          {state.reflections.map((s) => (
            <details className="card" key={s.id}>
              <summary>{s.hypothesis}</summary>
              <span className="eyebrow">자기 성찰 · AI 평가 아님</span>
              <p>
                <b>관찰</b> {s.observation}
              </p>
              <p>
                <b>근거</b> {s.evidence}
              </p>
              <p>
                <b>성찰</b> {s.conclusion}
              </p>
              <button
                className="text-button"
                onClick={() =>
                  update((v) => ({
                    ...v,
                    reflections: v.reflections.filter((x) => x.id !== s.id),
                  }))
                }
              >
                이 기록 삭제
              </button>
            </details>
          ))}
        </aside>
      </div>
    </>
  );
}
