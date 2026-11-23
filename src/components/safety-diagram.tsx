"use client";
import { useState } from "react";
import { sineSamples } from "@/lib/simulation/dc";
import type { SafetyLesson } from "@/lib/domain";
export function SafetyDiagram({ lesson }: { lesson: SafetyLesson }) {
  const [selected, setSelected] = useState(0);
  const concept = lesson.concepts[selected];
  return (
    <section className="safety-diagram" aria-label="대화형 개념도">
      <h3>개념을 선택해 관계 살펴보기</h3>
      <p>{lesson.visual}</p>
      <svg
        viewBox={`0 0 600 ${lesson.concepts.length > 3 ? 150 : 80}`}
        className="concept-svg"
        role="img"
        aria-label={`${lesson.title} 개념 지도. 선택: ${concept.label}. 실제 배선도가 아닙니다.`}
      >
        {lesson.concepts.map((c, i) => {
          const x = (i % 3) * 200 + 5;
          const y = Math.floor(i / 3) * 74 + 5;
          return (
            <g key={c.label}>
              <rect
                x={x}
                y={y}
                width="188"
                height="60"
                rx="8"
                fill={i === selected ? "var(--soft)" : "var(--surface)"}
                stroke={i === selected ? "var(--accent)" : "var(--border)"}
                strokeWidth="2"
              />
              <text
                x={x + 94}
                y={y + 35}
                textAnchor="middle"
                fill="var(--ink)"
                fontSize="13"
              >
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>
      {lesson.id === "110v-r2" && (
        <figure className="ac-concept">
          <svg
            viewBox="0 0 600 180"
            role="img"
            aria-label={
              selected === 2
                ? "일정한 극성의 이상적 DC 개념 파형"
                : selected === 1
                  ? "사인파의 순간값과 양의 RMS 수준 비교"
                  : "방향과 크기가 바뀌는 이상적 AC 개념 파형"
            }
          >
            <path d="M35 85H570M35 20V150" stroke="var(--muted)" fill="none" />
            <text x="40" y="17" fontSize="12" fill="var(--ink)">
              정규화 전압
            </text>
            <text x="510" y="165" fontSize="12" fill="var(--ink)">
              상대 시간
            </text>
            <text x="18" y="89" fontSize="12" fill="var(--ink)">
              0
            </text>
            <polyline
              points={
                selected === 2
                  ? "35,50 570,50"
                  : sineSamples(1, 200)
                      .map(
                        (v) => `${35 + v.time * 53.5},${85 - v.voltage * 50}`,
                      )
                      .join(" ")
              }
              fill="none"
              stroke="var(--accent)"
              strokeWidth="3"
            />
            {selected === 1 && (
              <>
                <path
                  d="M35 49.645H570"
                  stroke="var(--ink)"
                  strokeDasharray="6 4"
                />
                <text x="380" y="39" fill="var(--ink)" fontSize="12">
                  RMS = 최댓값 / √2
                </text>
              </>
            )}
          </svg>
          <figcaption className="caption">
            크기와 시간은 개념 비교를 위해 정규화했습니다. 실제 110 V 전원이나
            특정 장비의 측정값이 아닙니다. RMS는 순간값이나 단순 평균과
            다릅니다.
          </figcaption>
        </figure>
      )}
      <div className="concept-buttons" aria-label="개념 선택">
        {lesson.concepts.map((c, i) => (
          <button
            type="button"
            key={c.label}
            aria-pressed={selected === i}
            aria-controls="concept-explanation"
            onClick={() => setSelected(i)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div
        id="concept-explanation"
        className="concept-explanation"
        aria-live="polite"
      >
        <strong>{concept.label}</strong>
        <p>{concept.description}</p>
      </div>
      <p className="caption">
        개념 관계만 표현합니다. 실제 배선·접속·측정 위치를 지시하는 도면이
        아닙니다.
      </p>
    </section>
  );
}
