"use client";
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
    <section aria-label="시뮬레이션 관찰">
      <div className="virtual-metrics">
        {o.fields.map((f) => (
          <div key={f.id}>
            <dt>{f.label}</dt>
            <dd data-testid={`observation-${f.id}`}>{formatField(f)}</dd>
          </div>
        ))}
      </div>
      {o.points && <ExperimentPlot points={o.points} />}{" "}
      {o.warning && (
        <p role="status" aria-label="조사 측정 한계" className="notice">
          {o.warning}
        </p>
      )}
      <p className="caption">
        모든 값은 결정론적 가상 모델에서 계산합니다. 화면은 ±4 div이며 읽기값은
        전체 이상 파형 기준입니다.
      </p>
    </section>
  );
}
