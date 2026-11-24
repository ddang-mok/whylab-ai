"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import { useState } from "react";
import { sineSamples } from "@/lib/simulation/dc";
import type { SafetyLesson } from "@/lib/domain";
export function SafetyDiagram({ lesson }: { lesson: SafetyLesson }) {
  const [selected, setSelected] = useState(0);
  const concept = lesson.concepts[selected];
  return (
    <LocaleAttributes>
      <section className="safety-diagram" aria-label={canonical("m0691")}>
        <h3>
          <LocaleText>{canonical("m0692")}</LocaleText>
        </h3>
        <p>
          <LocaleText>{lesson.visual}</LocaleText>
        </p>
        <LocaleText>
          {lesson.id === "110v-r2" && (
            <figure className="ac-concept">
              <LocaleAttributes>
                <svg
                  viewBox="0 0 600 180"
                  role="img"
                  aria-label={
                    selected === 2
                      ? canonical("m0694")
                      : selected === 1
                        ? canonical("m0695")
                        : canonical("m0696")
                  }
                >
                  <path
                    d="M35 85H570M35 20V150"
                    stroke="var(--muted)"
                    fill="none"
                  />
                  <text x="40" y="17" fontSize="12" fill="var(--ink)">
                    <LocaleText>{canonical("m0697")}</LocaleText>
                  </text>
                  <text
                    x="570"
                    y="165"
                    textAnchor="end"
                    fontSize="12"
                    fill="var(--ink)"
                  >
                    <LocaleText>{canonical("m0698")}</LocaleText>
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
                              (v) =>
                                `${35 + v.time * 53.5},${85 - v.voltage * 50}`,
                            )
                            .join(" ")
                    }
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="3"
                  />
                  <LocaleText>
                    {selected === 1 && (
                      <>
                        <path
                          d="M35 49.645H570"
                          stroke="var(--ink)"
                          strokeDasharray="6 4"
                        />
                        <text
                          x="570"
                          y="39"
                          textAnchor="end"
                          fill="var(--ink)"
                          fontSize="12"
                        >
                          <LocaleText>{canonical("m0699")}</LocaleText>
                        </text>
                      </>
                    )}
                  </LocaleText>
                </svg>
              </LocaleAttributes>
              <figcaption className="caption">
                <LocaleText>{canonical("m0700")}</LocaleText>
              </figcaption>
            </figure>
          )}
        </LocaleText>
        <LocaleAttributes>
          <div
            className="concept-buttons"
            role="group"
            aria-label={canonical("m0701")}
          >
            <LocaleText>
              {lesson.concepts.map((c, i) => (
                <button
                  type="button"
                  key={c.label}
                  aria-pressed={selected === i}
                  aria-controls="concept-explanation"
                  onClick={() => setSelected(i)}
                >
                  <span className="concept-selected" aria-hidden="true">
                    {selected === i ? "✓" : String(i + 1).padStart(2, "0")}
                  </span>
                  <LocaleText>{c.label}</LocaleText>
                </button>
              ))}
            </LocaleText>
          </div>
        </LocaleAttributes>
        <div
          id="concept-explanation"
          className="concept-explanation"
          aria-live="polite"
        >
          <strong>
            <LocaleText>{concept.label}</LocaleText>
          </strong>
          <p>
            <LocaleText>{concept.description}</LocaleText>
          </p>
        </div>
        <p className="caption">
          <LocaleText>{canonical("m0702")}</LocaleText>
        </p>
      </section>
    </LocaleAttributes>
  );
}
