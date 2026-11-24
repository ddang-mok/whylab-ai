import Link from "next/link";
import { learningJourney } from "@/lib/learning/journey";
export function LearningJourney() {
  return (
    <section className="journey-section" aria-labelledby="journey-title">
      <div className="section-head">
        <div>
          <span className="eyebrow">YOUR LEARNING PATH</span>
          <h2 id="journey-title">처음이라면, 이 순서로 배워요</h2>
        </div>
        <span className="pill">모든 단계에서 다시 탐구할 수 있어요</span>
      </div>
      <ol className="learning-path">
        {learningJourney.map((s, i) => (
          <li key={s.href}>
            <Link href={s.href}>
              <span className="path-number" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <strong>{s.title}</strong>
              <span>{s.description}</span>
              <span className="path-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
