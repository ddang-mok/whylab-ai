import { canonical } from "@/lib/i18n/canonical";
import type { InstrumentSafetyModule } from "./types";
export const safetyModules: readonly InstrumentSafetyModule[] = [
  {
    id: "dc-power-supply",
    title: "DC Power Supply",
    topics: [
      {
        title: canonical("m0999"),
        explanation: canonical("m1000"),
      },
      {
        title: canonical("m1001"),
        explanation: canonical("m1002"),
      },
      {
        title: canonical("m1003"),
        explanation: canonical("m1004"),
      },
      {
        title: canonical("m1005"),
        explanation: canonical("m1006"),
      },
    ],
    scenarios: [
      {
        id: "supply-polarity-v1",
        title: canonical("m1007"),
        situation: canonical("m1008"),
        affected: [
          canonical("m1009"),
          canonical("m1010"),
          canonical("m0546"),
          canonical("m1011"),
        ],
        observations: {
          "active-output-change": "present",
          "polarity-error": "present",
        },
        hazards: [
          {
            id: "active",
            label: canonical("m1012"),
          },
          {
            id: "polarity",
            label: canonical("m1013"),
          },
          {
            id: "none",
            label: canonical("m1014"),
          },
        ],
        correctHazards: ["active", "polarity"],
        reasons: [
          {
            id: "mechanism",
            label: canonical("m1015"),
          },
          {
            id: "display",
            label: canonical("m1016"),
          },
          {
            id: "protection",
            label: canonical("m1017"),
          },
        ],
        correctReason: "mechanism",
        explanation: canonical("m1018"),
        knowledgeFeatures: [
          "voltage-setting",
          "current-limit",
          "output-enable",
        ],
      },
      {
        id: "supply-short-v1",
        title: canonical("m1019"),
        situation: canonical("m1020"),
        affected: [
          canonical("m1009"),
          canonical("m1010"),
          canonical("m0546"),
          canonical("m1011"),
        ],
        observations: {
          "short-circuit": "present",
          "reference-uncertain": "present",
        },
        hazards: [
          {
            id: "short",
            label: canonical("m1021"),
          },
          {
            id: "reference",
            label: canonical("m1022"),
          },
          {
            id: "none",
            label: canonical("m1023"),
          },
        ],
        correctHazards: ["short", "reference"],
        reasons: [
          {
            id: "mechanism",
            label: canonical("m1024"),
          },
          {
            id: "display",
            label: canonical("m1016"),
          },
          {
            id: "protection",
            label: canonical("m1017"),
          },
        ],
        correctReason: "mechanism",
        explanation: canonical("m1025"),
        knowledgeFeatures: [
          "cv-cc",
          "current-setting",
          "output-reference",
          "protection",
        ],
      },
    ],
  },
  {
    id: "oscilloscope",
    title: "Oscilloscope",
    topics: [
      {
        title: canonical("m1026"),
        explanation: canonical("m1027"),
      },
      {
        title: canonical("m1028"),
        explanation: canonical("m1029"),
      },
      {
        title: canonical("m1030"),
        explanation: canonical("m1031"),
      },
    ],
    scenarios: [
      {
        id: "scope-reference-v1",
        title: canonical("m1032"),
        situation: canonical("m1033"),
        affected: [
          canonical("m1009"),
          canonical("m1010"),
          canonical("m0546"),
          canonical("m1011"),
        ],
        observations: {
          "pe-bypass": "present",
          "short-circuit": "present",
          "reference-uncertain": "present",
        },
        hazards: [
          {
            id: "pe",
            label: canonical("m1034"),
          },
          {
            id: "short",
            label: canonical("m1035"),
          },
          {
            id: "none",
            label: canonical("m1036"),
          },
        ],
        correctHazards: ["pe", "short"],
        reasons: [
          {
            id: "mechanism",
            label: canonical("m1037"),
          },
          {
            id: "display",
            label: canonical("m1016"),
          },
          {
            id: "protection",
            label: canonical("m1017"),
          },
        ],
        correctReason: "mechanism",
        explanation: canonical("m1038"),
        knowledgeFeatures: ["input-impedance", "coupling"],
      },
      {
        id: "scope-probe-v1",
        title: canonical("m1039"),
        situation: canonical("m1040"),
        affected: [
          canonical("m1009"),
          canonical("m1010"),
          canonical("m0546"),
          canonical("m1011"),
        ],
        observations: {
          "rating-unknown": "unknown",
          "protection-unknown": "unknown",
        },
        hazards: [
          {
            id: "rating",
            label: canonical("m1041"),
          },
          {
            id: "probe",
            label: canonical("m1042"),
          },
          {
            id: "none",
            label: canonical("m1043"),
          },
        ],
        correctHazards: ["rating", "probe"],
        reasons: [
          {
            id: "mechanism",
            label: canonical("m1044"),
          },
          {
            id: "display",
            label: canonical("m1016"),
          },
          {
            id: "protection",
            label: canonical("m1017"),
          },
        ],
        correctReason: "mechanism",
        explanation: canonical("m1045"),
        knowledgeFeatures: [
          "probe-attenuation",
          "vertical-scale",
          "display-vs-signal",
        ],
      },
    ],
  },
  {
    id: "digital-multimeter",
    title: "Digital Multimeter",
    topics: [
      {
        title: canonical("m1046"),
        explanation: canonical("m1047"),
      },
      {
        title: canonical("m1048"),
        explanation: canonical("m1049"),
      },
      {
        title: canonical("m1050"),
        explanation: canonical("m1051"),
      },
    ],
    scenarios: [
      {
        id: "dmm-mode-v1",
        title: canonical("m1052"),
        situation: canonical("m1053"),
        affected: [
          canonical("m1009"),
          canonical("m1010"),
          canonical("m0546"),
          canonical("m1011"),
        ],
        observations: {
          "incorrect-mode": "present",
          "short-circuit": "present",
          "protection-unknown": "unknown",
        },
        hazards: [
          {
            id: "mode",
            label: canonical("m1054"),
          },
          {
            id: "fuse",
            label: canonical("m1055"),
          },
          {
            id: "none",
            label: canonical("m1056"),
          },
        ],
        correctHazards: ["mode", "fuse"],
        reasons: [
          {
            id: "mechanism",
            label: canonical("m1057"),
          },
          {
            id: "display",
            label: canonical("m1016"),
          },
          {
            id: "protection",
            label: canonical("m1017"),
          },
        ],
        correctReason: "mechanism",
        explanation: canonical("m1058"),
        knowledgeFeatures: [
          "input-terminals",
          "dc-current",
          "ac-current",
          "dc-voltage",
        ],
      },
      {
        id: "dmm-resistance-v1",
        title: canonical("m1059"),
        situation: canonical("m1060"),
        affected: [
          canonical("m1009"),
          canonical("m1010"),
          canonical("m0546"),
          canonical("m1011"),
        ],
        observations: {
          "resistance-energized": "present",
          "category-unknown": "unknown",
        },
        hazards: [
          {
            id: "energy",
            label: canonical("m1061"),
          },
          {
            id: "category",
            label: canonical("m1062"),
          },
          {
            id: "none",
            label: canonical("m1063"),
          },
        ],
        correctHazards: ["energy", "category"],
        reasons: [
          {
            id: "mechanism",
            label: canonical("m1064"),
          },
          {
            id: "display",
            label: canonical("m1016"),
          },
          {
            id: "protection",
            label: canonical("m1017"),
          },
        ],
        correctReason: "mechanism",
        explanation: canonical("m1065"),
        knowledgeFeatures: ["resistance", "safety-limits", "ac-voltage"],
      },
    ],
  },
  {
    id: "function-generator",
    title: "Function Generator",
    topics: [
      {
        title: canonical("m1066"),
        explanation: canonical("m1067"),
      },
      {
        title: canonical("m1068"),
        explanation: canonical("m1069"),
      },
      {
        title: canonical("m1070"),
        explanation: canonical("m1071"),
      },
    ],
    scenarios: [
      {
        id: "generator-level-v1",
        title: canonical("m1072"),
        situation: canonical("m1073"),
        affected: [
          canonical("m1009"),
          canonical("m1010"),
          canonical("m0546"),
          canonical("m1011"),
        ],
        observations: {
          "amplitude-offset-limit": "present",
          "reference-uncertain": "unknown",
        },
        hazards: [
          {
            id: "offset",
            label: canonical("m1074"),
          },
          {
            id: "load",
            label: canonical("m1075"),
          },
          {
            id: "none",
            label: canonical("m1076"),
          },
        ],
        correctHazards: ["offset", "load"],
        reasons: [
          {
            id: "mechanism",
            label: canonical("m1077"),
          },
          {
            id: "display",
            label: canonical("m1016"),
          },
          {
            id: "protection",
            label: canonical("m1017"),
          },
        ],
        correctReason: "mechanism",
        explanation: canonical("m1078"),
        knowledgeFeatures: [
          "amplitude",
          "dc-offset",
          "load-reference",
          "output-impedance",
        ],
      },
      {
        id: "generator-external-v1",
        title: canonical("m1079"),
        situation: canonical("m1080"),
        affected: [
          canonical("m1009"),
          canonical("m1010"),
          canonical("m0546"),
          canonical("m1011"),
        ],
        observations: {
          "external-output-voltage": "present",
          "damaged-equipment": "present",
          "active-output-change": "unknown",
        },
        hazards: [
          {
            id: "external",
            label: canonical("m1081"),
          },
          {
            id: "damage",
            label: canonical("m1082"),
          },
          {
            id: "none",
            label: canonical("m1083"),
          },
        ],
        correctHazards: ["external", "damage"],
        reasons: [
          {
            id: "mechanism",
            label: canonical("m1084"),
          },
          {
            id: "display",
            label: canonical("m1016"),
          },
          {
            id: "protection",
            label: canonical("m1017"),
          },
        ],
        correctReason: "mechanism",
        explanation: canonical("m1085"),
        knowledgeFeatures: ["channel-enable", "output-impedance"],
      },
    ],
  },
];
export const allScenarios = safetyModules.flatMap((m) => m.scenarios);
