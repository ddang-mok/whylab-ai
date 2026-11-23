import { runExperiment } from "../experiments/run";
import { experiments } from "../experiments/types";
import { caseById, hypotheses } from "../investigations/registry";
import { observeCase, resolveParameters } from "../investigations/model";
import { allFacts } from "../knowledge/registry";
import { hasVerifiedEvidence } from "../knowledge/verification";
import { sourceRegistry } from "../knowledge/sources";
import type { ContextInput } from "./contracts";
export interface TutorContext {
  title: string;
  objectives: string;
  equations: string[];
  settings: unknown;
  facts: {
    id: string;
    label: string;
    value: number | string | null;
    unit: string;
    basis: "simulation" | "theory";
  }[];
  studentClaims: unknown;
  investigations: unknown;
  references: {
    id: string;
    label: string;
    url: string;
    section: string | null;
  }[];
  assumptions: string[];
}
export function buildContext(input: ContextInput): TutorContext {
  let facts: TutorContext["facts"] = [],
    settings: unknown,
    title: string,
    objectives: string,
    studentClaims: unknown,
    investigations: unknown = null;
  let rc = true;
  if (input.kind === "experiment") {
    const r = runExperiment(input.id, input.config);
    const e = experiments.find((e) => e.id === input.id)!;
    title = e.title;
    objectives = e.objective;
    settings = input.config;
    studentClaims = {
      prediction: input.prediction,
      reflection: input.studentReflection ?? null,
    };
    rc = r.kind === "rc";
    if (r.kind === "rc")
      facts = [
        {
          id: "rc.gain",
          label: "입출력 관찰 이득",
          value: r.observedGain,
          unit: "V/V",
          basis: "simulation",
        },
        {
          id: "rc.output",
          label: "출력 전압 읽기",
          value: r.acquisition.outputMetrics.vpp,
          unit: "Vpp",
          basis: "simulation",
        },
        {
          id: "rc.phase",
          label: "관찰 위상차",
          value: r.observedPhaseDeg,
          unit: "°",
          basis: "simulation",
        },
        {
          id: "rc.idealGain",
          label: "부하 없는 이상 RC 이론 이득",
          value: r.theory.gain,
          unit: "V/V",
          basis: "theory",
        },
        {
          id: "rc.idealPhase",
          label: "부하 없는 이상 RC 이론 위상차",
          value: r.theory.phaseDeg,
          unit: "°",
          basis: "theory",
        },
        {
          id: "rc.physicalOutput",
          label: "회로 출력의 물리 전압 모사",
          value: 2 * r.physical.output.peak,
          unit: "Vpp",
          basis: "simulation",
        },
        {
          id: "rc.cutoff",
          label: "이상 RC 차단 주파수",
          value: r.theory.cutoff,
          unit: "Hz",
          basis: "theory",
        },
        {
          id: "rc.tau",
          label: "RC 시정수",
          value: r.theory.tau,
          unit: "s",
          basis: "theory",
        },
      ];
    else
      facts = [
        {
          id: "dc.voltage",
          label: "실제 출력 전압 모사",
          value: r.physical.voltage,
          unit: "V",
          basis: "simulation",
        },
        {
          id: "dc.current",
          label: "실제 출력 전류 모사",
          value: r.physical.current,
          unit: "A",
          basis: "simulation",
        },
        {
          id: "dc.state",
          label: "전원 상태",
          value: r.physical.state,
          unit: "",
          basis: "simulation",
        },
        {
          id: "dc.meter",
          label: "DMM 읽기",
          value: r.meter.value,
          unit: r.meter.unit,
          basis: "simulation",
        },
        {
          id: "dc.idealCurrent",
          label: "제한 없는 ON 이론 전류",
          value: r.theory.current,
          unit: "A",
          basis: "theory",
        },
      ];
  } else {
    const s = caseById(input.id);
    if (!s) throw new Error("MISSING_CONTEXT");
    const p = resolveParameters(s, input.history);
    const o = observeCase(s, p);
    title = s.title;
    objectives = "물리량, 읽기값, 표시와 정보 부족을 통제 실험으로 구분합니다.";
    settings = o.config;
    rc = s.kind === "rc";
    facts = o.fields.map((f) => ({
      id: `case.${f.id}`,
      label: f.label,
      value: f.value,
      unit: f.unit,
      basis: f.id === "cutoff" ? ("theory" as const) : ("simulation" as const),
    }));
    studentClaims = {
      prediction: input.prediction,
      predictionReason: input.predictionReason,
      initialHypothesis: input.initialHypothesis,
      currentHypothesis: hypotheses.find(
        (h) => h.id === input.workingHypothesis,
      )?.label,
      reason: input.workingReason,
    };
    investigations = input.history.map((t, i) => ({
      variable: t.variable,
      value: t.value,
      hypothesis: t.hypothesis,
      reason: t.reason,
      observations: observeCase(
        s,
        resolveParameters(s, input.history.slice(0, i + 1)),
      ).fields,
    }));
  }
  const models = rc ? ["DSOX1204G", "33512B"] : ["E36312A", "34461A"];
  const references = allFacts
    .filter((f) => models.includes(f.referenceModel) && hasVerifiedEvidence(f))
    .map((f) => {
      const s = sourceRegistry.find((s) => s.id === f.sourceId)!;
      return {
        id: f.id,
        label: f.labelKo,
        url: s.officialURL,
        section: f.sourceSection,
      };
    });
  return {
    title,
    objectives,
    equations: rc
      ? [
          "fc = 1/(2*pi*R*C)",
          "tau = R*C",
          "H(jw) = 1/(1+j*w*R*C)",
          "Magnitude = 1/sqrt(1+(w*R*C)^2)",
          "Phase = -atan(w*R*C)",
        ]
      : ["V = I*R", "I = min(Vset/R, Ilimit)", "Vactual = I*R"],
    settings,
    facts,
    studentClaims,
    investigations,
    references,
    assumptions: [
      ...(rc
        ? [
            "표시된 RC 전달함수·차단 주파수·시정수는 부하 없는 이상 RC 기준입니다. 관측값은 선택한 소스 저항과 입력·출력 프로브 부하를 반영한 별도 회로 모델로 계산합니다.",
            "회로의 물리 전압과 프로브 설정을 반영한 읽기값은 구분합니다. 화면 눈금은 물리 전압이나 주파수를 바꾸지 않습니다.",
          ]
        : [
            "표시된 전류 제한 식은 출력 ON 조건입니다. 출력 OFF에서는 출력 전압과 전류를 영으로 모사합니다.",
          ]),
      "교육용 결정론적 정상상태 모델이며 실제 장비 안전이나 정격을 인증하지 않습니다.",
      "학생 예측과 설명은 검증된 측정값이 아닌 주장입니다.",
      "공식 기술 검증을 통과한 출처만 전달하며 미검증 사양은 제공하지 않습니다.",
      "부하·프로브·양자화 등 선택된 가정만 적용하며 임의 잡음이나 측정 오차를 추가하지 않습니다.",
    ],
  };
}
