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
    throw new RangeError("허용되지 않은 조사 변수");
  if (p[t.variable] === t.value)
    throw new RangeError("현재와 다른 값을 선택하세요.");
  return { ...p, [t.variable]: t.value };
}
export function resolveParameters(
  s: InvestigationCase,
  history: readonly Trial[],
) {
  return history.reduce((p, t) => applyTrial(s, p, t), { ...s.initial });
}
export function caseConfig(
  s: InvestigationCase,
  p: Parameters,
): ExperimentConfig {
  if (
    Object.keys(p).length !== s.controls.length ||
    s.controls.some((c) => !c.values.some((o) => o.value === p[c.id]))
  )
    throw new RangeError("조사 조건 범위");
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
      throw new RangeError("알 수 없는 사례");
  }
  return c;
}
export function referenceParameters(s: InvestigationCase): Parameters {
  const p = { ...s.initial };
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
        label: "회로 출력 물리 Vpp",
        value: 2 * r.physical.output.peak,
        unit: "V",
      },
      {
        id: "reading",
        label: s.id === "case-02" ? "입력 전압 읽기 Vpp" : "출력 전압 읽기 Vpp",
        value:
          s.id === "case-02"
            ? r.acquisition.inputMetrics.vpp
            : r.acquisition.outputMetrics.vpp,
        unit: "V",
      },
      {
        id: "frequency",
        label: "물리 주파수",
        value: r.acquisition.outputMetrics.frequency,
        unit: "Hz",
      },
      {
        id: "span",
        label: "화면 파형 높이",
        value: r.acquisition.outputMetrics.vpp / config.scope.voltsDiv,
        unit: "div",
      },
      {
        id: "periodDiv",
        label: "한 주기의 화면 길이",
        value:
          r.acquisition.outputMetrics.period === null
            ? null
            : r.acquisition.outputMetrics.period / config.scope.timeDiv,
        unit: "div",
      },
      {
        id: "trigger",
        label: "트리거",
        value: r.acquisition.triggered ? "검출" : "미검출",
        unit: "",
      },
      {
        id: "gain",
        label: "출력/입력 이득",
        value: r.observedGain,
        unit: "V/V",
      },
      {
        id: "cutoff",
        label: "회로 모델 차단 주파수",
        value: r.theory.cutoff,
        unit: "Hz",
      },
    ];
    return {
      config,
      fields,
      points: r.acquisition.points,
      warning: r.acquisition.points.some((p) => Math.abs(p.output) > 4)
        ? "파형이 ±4 div 표시 창에서 잘립니다. 물리 전압과 구분하세요."
        : null,
    };
  }
  const r = runDC(config);
  const fields: ObservationField[] = [
    {
      id: "physical",
      label: "회로 실제 출력 전압",
      value: r.physical.voltage,
      unit: "V",
    },
    {
      id: "reading",
      label: "DMM 읽기",
      value: r.meter.value,
      unit: r.meter.unit,
    },
    {
      id: "current",
      label: "회로 실제 전류",
      value: r.physical.current * 1000,
      unit: "mA",
    },
    { id: "state", label: "전원 상태", value: r.physical.state, unit: "" },
  ];
  return { config, fields, points: null, warning: r.meter.warning };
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
  let p = { ...s.initial };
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
    ? "정보 부족 / 측정 차단"
    : `${typeof f.value === "number" ? Number(f.value.toPrecision(7)) : f.value}${f.unit ? " " + f.unit : ""}`;
}
