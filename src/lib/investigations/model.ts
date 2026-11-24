import { canonical } from "@/lib/i18n/canonical";
import { defaultConfig, runRC, runDC } from "../experiments/run";
import type { ExperimentConfig } from "../experiments/types";
import {
  type InvestigationCase,
  type ControlValue,
  type HypothesisId,
} from "./registry";
export interface ObservationField {
  id: string;
  label: string;
  value: number | string | null;
  unit: string;
}
export interface Trial {
  variable: string;
  value: ControlValue;
  hypothesis: HypothesisId;
  reason: string;
  date: string;
}
export type Parameters = Record<string, ControlValue>;
export function applyTrial(
  s: InvestigationCase,
  p: Parameters,
  t: Trial,
): Parameters {
  const control = s.controls.find((c) => c.id === t.variable);
  if (!control || !control.values.some((o) => o.value === t.value))
    throw new RangeError(canonical("m1105"));
  if (p[t.variable] === t.value) throw new RangeError(canonical("m1106"));
  return {
    ...p,
    [t.variable]: t.value,
  };
}
export function resolveParameters(
  s: InvestigationCase,
  history: readonly Trial[],
) {
  return history.reduce((p, t) => applyTrial(s, p, t), {
    ...s.initial,
  });
}
export function caseConfig(
  s: InvestigationCase,
  p: Parameters,
): ExperimentConfig {
  if (
    Object.keys(p).length !== s.controls.length ||
    s.controls.some((c) => !c.values.some((o) => o.value === p[c.id]))
  )
    throw new RangeError(canonical("m1107"));
  const c = defaultConfig();
  switch (s.id) {
    case "case-01":
      c.scope.actualProbe = 10;
      c.scope.configuredProbe = p.probe as 1 | 10;
      break;
    case "case-02":
      c.sourceResistance = 50;
      c.scopeLoading = true;
      c.loadReference = p.reference as "high-z" | "50-ohm";
      break;
    case "case-03":
      c.scope.voltsDiv = Number(p.voltsDiv);
      break;
    case "case-04":
      c.scope.timeDiv = Number(p.timeDiv);
      break;
    case "case-05":
      c.trigger.level = Number(p.level);
      break;
    case "case-06":
      c.currentLimit = Number(p.limit);
      break;
    case "case-07":
      c.meter.mode = p.mode as "ACV" | "DCV" | "DCI";
      break;
    case "case-08":
      c.resistance = 1000 * (1 + Number(p.rPercent) / 100);
      c.capacitance = 1e-6 * (1 + Number(p.cPercent) / 100);
      break;
    default:
      throw new RangeError(canonical("m1108"));
  }
  return c;
}
export function referenceParameters(s: InvestigationCase): Parameters {
  const p = {
    ...s.initial,
  };
  switch (s.id) {
    case "case-01":
      p.probe = 10;
      break;
    case "case-02":
      p.reference = "high-z";
      break;
    case "case-03":
      p.voltsDiv = 1;
      break;
    case "case-04":
      p.timeDiv = 0.001;
      break;
    case "case-05":
      p.level = 0;
      break;
    case "case-06":
      p.limit = 0.05;
      break;
    case "case-07":
      p.mode = "DCV";
      break;
    case "case-08":
      p.rPercent = 0;
      p.cPercent = 0;
      break;
  }
  return p;
}
export function observeCase(s: InvestigationCase, p: Parameters) {
  const config = caseConfig(s, p);
  if (s.kind === "rc") {
    const r = runRC(config);
    const fields: ObservationField[] = [
      {
        id: "physical",
        label: canonical("m1109"),
        value: 2 * r.physical.output.peak,
        unit: "V",
      },
      {
        id: "reading",
        label: s.id === "case-02" ? canonical("m1110") : canonical("m1111"),
        value:
          s.id === "case-02"
            ? r.acquisition.inputMetrics.vpp
            : r.acquisition.outputMetrics.vpp,
        unit: "V",
      },
      {
        id: "frequency",
        label: canonical("m1112"),
        value: r.acquisition.outputMetrics.frequency,
        unit: "Hz",
      },
      {
        id: "span",
        label: canonical("m1113"),
        value: r.acquisition.outputMetrics.vpp / config.scope.voltsDiv,
        unit: "div",
      },
      {
        id: "periodDiv",
        label: canonical("m1114"),
        value:
          r.acquisition.outputMetrics.period === null
            ? null
            : r.acquisition.outputMetrics.period / config.scope.timeDiv,
        unit: "div",
      },
      {
        id: "trigger",
        label: canonical("m1115"),
        value: r.acquisition.triggered
          ? canonical("m1116")
          : canonical("m1117"),
        unit: "",
      },
      {
        id: "gain",
        label: canonical("m1118"),
        value: r.observedGain,
        unit: "V/V",
      },
      {
        id: "cutoff",
        label: canonical("m1119"),
        value: r.theory.cutoff,
        unit: "Hz",
      },
    ];
    return {
      config,
      fields,
      points: r.acquisition.points,
      warning: r.acquisition.points.some((p) => Math.abs(p.output) > 4)
        ? canonical("m1120")
        : null,
    };
  }
  const r = runDC(config);
  const fields: ObservationField[] = [
    {
      id: "physical",
      label: canonical("m1121"),
      value: r.physical.voltage,
      unit: "V",
    },
    {
      id: "reading",
      label: canonical("m1122"),
      value: r.meter.value,
      unit: r.meter.unit,
    },
    {
      id: "current",
      label: canonical("m1123"),
      value: r.physical.current * 1000,
      unit: "mA",
    },
    {
      id: "state",
      label: canonical("m1124"),
      value: r.physical.state,
      unit: "",
    },
  ];
  return {
    config,
    fields,
    points: null,
    warning: r.meter.warning,
  };
}
export function materiallyDifferent(
  a: number | string | null,
  b: number | string | null,
) {
  if (a === null || b === null) return false;
  return typeof a === "number" && typeof b === "number"
    ? Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))
    : a !== b;
}
export function evidenceSupports(
  s: InvestigationCase,
  history: readonly Trial[],
  inspected: boolean,
) {
  if (!inspected || !history.length) return false;
  const initial = observeCase(s, s.initial).fields.find(
    (f) => f.id === s.primary,
  )!.value;
  let p = {
    ...s.initial,
  };
  return history.some((t) => {
    p = applyTrial(s, p, t);
    const next = observeCase(s, p).fields.find(
      (f) => f.id === s.primary,
    )!.value;
    return materiallyDifferent(initial, next);
  });
}
export function formatField(f: ObservationField) {
  return f.value === null
    ? canonical("m1125")
    : `${typeof f.value === "number" ? Number(f.value.toPrecision(7)) : f.value}${f.unit ? " " + f.unit : ""}`;
}
