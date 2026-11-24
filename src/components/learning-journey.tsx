import { ArrowUpRight } from "lucide-react";
import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
import Link from "next/link";
import { learningJourney } from "@/lib/learning/journey";
export function LearningJourney() {
  return (
    <section className="journey-section" aria-labelledby="journey-title">
      <div className="section-head">
        <div>
          <span className="eyebrow">
            <LocaleText>{canonical("qa0033")}</LocaleText>
          </span>
          <h2 id="journey-title">
            <LocaleText>{canonical("m0561")}</LocaleText>
          </h2>
        </div>
        <span className="pill">
          <LocaleText>{canonical("m0562")}</LocaleText>
        </span>
      </div>
      <ol className="learning-path">
        <LocaleText>
          {learningJourney.map((s, i) => (
            <li key={s.href}>
              <Link href={s.href}>
                <span className="path-number" aria-hidden="true">
                  <LocaleText>{String(i + 1).padStart(2, "0")}</LocaleText>
                </span>
                <strong>
                  <LocaleText>{s.title}</LocaleText>
                </strong>
                <span>
                  <LocaleText>{s.description}</LocaleText>
                </span>
                <span className="path-arrow" aria-hidden="true">
                  <ArrowUpRight size={16} />
                </span>
              </Link>
            </li>
          ))}
        </LocaleText>
      </ol>
    </section>
  );
}
