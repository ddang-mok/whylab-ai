import { canonical } from "@/lib/i18n/canonical";
export const hypotheses = [
  {
    id: "physical",
    label: canonical("m1126"),
  },
  {
    id: "source",
    label: canonical("m1127"),
  },
  {
    id: "measurement",
    label: canonical("m1128"),
  },
  {
    id: "display",
    label: canonical("m1129"),
  },
  {
    id: "component",
    label: canonical("m1130"),
  },
  {
    id: "insufficient",
    label: canonical("m1131"),
  },
] as const;
export type HypothesisId = (typeof hypotheses)[number]["id"];
export type ControlValue = string | number;
export interface InvestigationCase {
  id: string;
  title: string;
  question: string;
  kind: "rc" | "dc";
  primary: string;
  expected: HypothesisId;
  controls: readonly {
    id: string;
    label: string;
    values: readonly {
      value: ControlValue;
      label: string;
    }[];
  }[];
  initial: Record<string, ControlValue>;
  hints: readonly string[];
  mechanism: string;
}
const options = (v: readonly number[], suffix: string) =>
  v.map((value) => ({
    value,
    label: `${value}${suffix}`,
  }));
export const investigationCases: readonly InvestigationCase[] = [
  {
    id: "case-01",
    title: canonical("m1132"),
    question: canonical("m1133"),
    kind: "rc",
    primary: "reading",
    expected: "measurement",
    controls: [
      {
        id: "probe",
        label: canonical("m0862"),
        values: options([1, 10], "×"),
      },
    ],
    initial: {
      probe: 1,
    },
    hints: [canonical("m1134"), canonical("m1135"), canonical("m1136")],
    mechanism: canonical("m1137"),
  },
  {
    id: "case-02",
    title: canonical("m1138"),
    question: canonical("m1139"),
    kind: "rc",
    primary: "reading",
    expected: "source",
    controls: [
      {
        id: "reference",
        label: canonical("m1140"),
        values: [
          {
            value: "high-z",
            label: canonical("m0840"),
          },
          {
            value: "50-ohm",
            label: canonical("m0841"),
          },
        ],
      },
    ],
    initial: {
      reference: "50-ohm",
    },
    hints: [canonical("m1141"), canonical("m1142"), canonical("m1143")],
    mechanism: canonical("m1144"),
  },
  {
    id: "case-03",
    title: canonical("m1145"),
    question: canonical("m1146"),
    kind: "rc",
    primary: "span",
    expected: "display",
    controls: [
      {
        id: "voltsDiv",
        label: "Volts/div",
        values: options([0.1, 0.5, 1, 2], " V/div"),
      },
    ],
    initial: {
      voltsDiv: 0.1,
    },
    hints: [canonical("m1147"), canonical("m1148"), canonical("m1149")],
    mechanism: canonical("m1150"),
  },
  {
    id: "case-04",
    title: canonical("m1151"),
    question: canonical("m1152"),
    kind: "rc",
    primary: "periodDiv",
    expected: "display",
    controls: [
      {
        id: "timeDiv",
        label: "Time/div",
        values: options([0.0001, 0.001, 0.002], " s/div"),
      },
    ],
    initial: {
      timeDiv: 0.0001,
    },
    hints: [canonical("m1153"), canonical("m1154"), canonical("m1155")],
    mechanism: canonical("m1156"),
  },
  {
    id: "case-05",
    title: canonical("m1157"),
    question: canonical("m1158"),
    kind: "rc",
    primary: "trigger",
    expected: "display",
    controls: [
      {
        id: "level",
        label: canonical("m1159"),
        values: options([0, 0.5, 2, 5], " V"),
      },
    ],
    initial: {
      level: 5,
    },
    hints: [canonical("m1160"), canonical("m1161"), canonical("m1162")],
    mechanism: canonical("m1163"),
  },
  {
    id: "case-06",
    title: canonical("m1164"),
    question: canonical("m1165"),
    kind: "dc",
    primary: "reading",
    expected: "source",
    controls: [
      {
        id: "limit",
        label: canonical("m1166"),
        values: options([0.001, 0.002, 0.01, 0.05], " A"),
      },
    ],
    initial: {
      limit: 0.002,
    },
    hints: [canonical("m1167"), canonical("m1168"), canonical("m1169")],
    mechanism: canonical("m1170"),
  },
  {
    id: "case-07",
    title: canonical("m1171"),
    question: canonical("m1172"),
    kind: "dc",
    primary: "reading",
    expected: "measurement",
    controls: [
      {
        id: "mode",
        label: canonical("m1173"),
        values: [
          {
            value: "ACV",
            label: "AC Voltage",
          },
          {
            value: "DCV",
            label: "DC Voltage",
          },
          {
            value: "DCI",
            label: canonical("m1174"),
          },
        ],
      },
    ],
    initial: {
      mode: "ACV",
    },
    hints: [canonical("m1175"), canonical("m1176"), canonical("m1177")],
    mechanism: canonical("m1178"),
  },
  {
    id: "case-08",
    title: canonical("m1179"),
    question: canonical("m1180"),
    kind: "rc",
    primary: "gain",
    expected: "component",
    controls: [
      {
        id: "rPercent",
        label: canonical("m1181"),
        values: options([-5, 0, 5], " %"),
      },
      {
        id: "cPercent",
        label: canonical("m1182"),
        values: options([-10, 0, 10], " %"),
      },
    ],
    initial: {
      rPercent: 5,
      cPercent: 10,
    },
    hints: [canonical("m1183"), canonical("m1184"), canonical("m1185")],
    mechanism: canonical("m1186"),
  },
];
export const caseById = (id: string) =>
  investigationCases.find((s) => s.id === id);
