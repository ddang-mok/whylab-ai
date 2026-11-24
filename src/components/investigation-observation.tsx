"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import {
  observeCase,
  formatField,
  type Parameters,
} from "@/lib/investigations/model";
import type { InvestigationCase } from "@/lib/investigations/registry";
import { ExperimentPlot } from "./experiment-plot";
export function InvestigationObservation({
  scenario,
  parameters,
}: {
  scenario: InvestigationCase;
  parameters: Parameters;
}) {
  const o = observeCase(scenario, parameters);
  return (
    <LocaleAttributes>
      <section aria-label={canonical("m0456")}>
        <div className="virtual-metrics">
          <LocaleText>
            {o.fields.map((f) => (
              <div key={f.id}>
                <dt>
                  <LocaleText>{f.label}</LocaleText>
                </dt>
                <dd data-testid={`observation-${f.id}`}>
                  <LocaleText>{formatField(f)}</LocaleText>
                </dd>
              </div>
            ))}
          </LocaleText>
        </div>
        <LocaleText>
          {o.points && <ExperimentPlot points={o.points} />}
        </LocaleText>
        <LocaleText> </LocaleText>
        <LocaleText>
          {o.warning && (
            <LocaleAttributes>
              <p
                role="status"
                aria-label={canonical("m0457")}
                className="notice"
              >
                <LocaleText>{o.warning}</LocaleText>
              </p>
            </LocaleAttributes>
          )}
        </LocaleText>
        <p className="caption">
          <LocaleText>{canonical("m0458")}</LocaleText>
        </p>
      </section>
    </LocaleAttributes>
  );
}
