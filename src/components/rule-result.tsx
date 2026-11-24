import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import { outcomeLabels } from "@/lib/instrument-safety/rules";
import type { RuleResult as Result } from "@/lib/instrument-safety/types";
export function RuleResult({ result }: { result: Result }) {
  return (
    <LocaleAttributes>
      <section
        className="notice"
        aria-label={canonical("m0674")}
        aria-live="polite"
      >
        <strong>
          <LocaleText>{outcomeLabels[result.outcome]}</LocaleText>
        </strong>
        <ul>
          <LocaleText>
            {result.messages.map((m) => (
              <li key={m}>
                <LocaleText>{m}</LocaleText>
              </li>
            ))}
          </LocaleText>
        </ul>
        <p className="caption">
          <LocaleText>{canonical("m0675")}</LocaleText>
        </p>
      </section>
    </LocaleAttributes>
  );
}
