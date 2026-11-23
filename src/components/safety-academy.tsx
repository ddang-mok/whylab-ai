"use client";
import { useState } from "react";
import { safetyLessons } from "@/lib/registry";
import { useLearning } from "./learning-provider";
export function SafetyAcademy() {
  const [active, setActive] = useState("110v");
  const [choice, setChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const { state, ready, update } = useLearning();
  const lesson = safetyLessons.find((x) => x.id === active)!;
  function check() {
    if (choice === lesson.answer) {
      update((s) => ({
        ...s,
        completedLessons: Array.from(
          new Set([...s.completedLessons, lesson.id]),
        ),
      }));
      setFeedback(`개념을 확인했습니다. ${lesson.explanation}`);
    } else setFeedback(`다시 생각해 보세요. ${lesson.explanation}`);
  }
  return (
    <>
      <div className="notice">
        학습용 개념 안내입니다. 실제 전기 장비의 안전을 인증하거나 활선 배선
        방법을 제공하지 않습니다. 보호 접지를 우회하지 마세요.
      </div>
      <div className="split">
        <nav className="lesson-list" aria-label="안전 수업">
          {safetyLessons.map((x, i) => (
            <button
              aria-pressed={active === x.id}
              key={x.id}
              onClick={() => {
                setActive(x.id);
                setChoice(null);
                setFeedback("");
              }}
            >
              <span>0{i + 1}</span>
              {x.title}
              <small>
                {ready && state.completedLessons.includes(x.id)
                  ? "확인 완료"
                  : "미완료"}
              </small>
            </button>
          ))}
        </nav>
        <article className="card lesson-content">
          <span className="eyebrow">CONCEPT / {lesson.id.toUpperCase()}</span>
          <h2>{lesson.title}</h2>
          <p className="lesson-text">{lesson.content}</p>
          <hr />
          <fieldset>
            <legend>{lesson.question}</legend>
            {lesson.options.map((o, i) => (
              <label className="option" key={o}>
                <input
                  type="radio"
                  name={lesson.id}
                  checked={choice === i}
                  onChange={() => setChoice(i)}
                />
                {o}
              </label>
            ))}
          </fieldset>
          <button
            className="button"
            disabled={choice === null || !ready}
            onClick={check}
          >
            개념 확인하기
          </button>
          {feedback && (
            <p role="status" className="feedback">
              {feedback}
            </p>
          )}
          <p className="caption">
            완료 표시는 개념 확인 문항에 대한 기록이며 안전 자격·인증이
            아닙니다.
          </p>
        </article>
      </div>
    </>
  );
}
