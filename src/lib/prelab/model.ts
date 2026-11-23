import { z } from "zod";
export const circuitIds = [
  "unknown",
  "rc-low-pass",
  "divider",
  "led-resistor",
  "dc-load",
] as const;
export type CircuitId = (typeof circuitIds)[number];
export const circuitNames: Record<CircuitId, string> = {
  unknown: "아직 판단할 수 없음",
  "rc-low-pass": "RC 저역통과 필터",
  divider: "저항 분압기",
  "led-resistor": "LED + 직렬 저항",
  "dc-load": "DC 전원 + 저항 부하",
};
export const componentNames = {
  resistor: "저항",
  capacitor: "커패시터",
  led: "LED",
  source: "전원·신호원",
  button: "버튼",
  unknown: "식별 불가 소자",
} as const;
export const questionBank = {
  topology:
    "각 소자의 두 단자가 어떤 노드에 연결되는지 설명할 수 있나요? 선의 교차에 접점 표시가 있나요?",
  values:
    "소자값과 단위, 전원·신호원의 종류 및 범위를 읽을 수 있나요? 흐린 부분은 원본 자료나 강사에게 확인하세요.",
  reference: "입력·출력은 어느 두 점 사이 전압이며 공통 기준은 무엇인가요?",
  polarity:
    "LED A/K 또는 커패시터 극성이 명시되어 있나요? 표시를 추측하지 마세요.",
  rails:
    "브레드보드 내부 연결과 전원 레일 단절 위치가 문서로 확인되었나요? 사진만으로 도통을 확정할 수 없습니다.",
  energy:
    "외부 전압이나 저장 에너지가 있는 회로인가요? 불명확하면 실제 연결을 멈추고 강사에게 확인하세요.",
} as const;
export const extractionSchema = z
  .object({
    circuit: z.enum(circuitIds),
    components: z
      .array(
        z.enum(
          Object.keys(componentNames) as [
            keyof typeof componentNames,
            ...(keyof typeof componentNames)[],
          ],
        ),
      )
      .max(12),
    visibleValues: z
      .array(
        z
          .string()
          .max(50)
          .regex(/^[0-9.,+\- μµunpMkΩΩohmVFHzAmWkKΩΩ/\s]+$/),
      )
      .max(12),
    nodes: z
      .object({ input: z.boolean(), output: z.boolean(), ground: z.boolean() })
      .strict(),
    ambiguous: z.boolean(),
    highEnergyConcern: z.boolean(),
    questions: z
      .array(
        z.enum(
          Object.keys(questionBank) as [
            keyof typeof questionBank,
            ...(keyof typeof questionBank)[],
          ],
        ),
      )
      .max(6),
  })
  .strict();
export type Extraction = z.infer<typeof extractionSchema>;
export const emptyExtraction = (): Extraction => ({
  circuit: "unknown",
  components: [],
  visibleValues: [],
  nodes: { input: false, output: false, ground: false },
  ambiguous: true,
  highEnergyConcern: false,
  questions: ["topology", "values", "reference", "rails", "energy"],
});
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const uploadSchema = z
  .object({
    name: z.string().min(1).max(180),
    mime: z.enum(["application/pdf", "image/png", "image/jpeg", "image/webp"]),
    data: z.string().max(2800000),
    notes: z.string().max(2000),
    consent: z.literal(true),
  })
  .strict();
export type UploadInput = z.infer<typeof uploadSchema>;
export function safetyCautions(notes: string, concern = false) {
  const instructor =
    concern ||
    /(mains|110\s*v|220\s*v|230\s*v|고전압|활선|콘센트|상용\s*전원|보호\s*접지.*(우회|제거)|전원.*불명)/i.test(
      notes,
    );
  return {
    instructor,
    messages: [
      "교육용 사전 검토이며 실제 장비 안전 확인·인증·실험 허가가 아닙니다.",
      "명판·공식 입력/출력 정격, 액세서리 상태, 측정 모드·단자·기준점을 강사와 확인하세요. 사진으로 보호 접지 건전성을 검증할 수 없습니다.",
      "전원 OFF도 저장 에너지 제거를 보장하지 않습니다. 불명확한 상태에서 실제 연결로 시험하지 마세요.",
      ...(instructor
        ? [
            "강사 검토 필요: 상용 전원·고에너지 또는 불명확한 전원 조건이 포함될 수 있습니다. 이 화면은 실제 연결·측정 절차를 제공하지 않습니다.",
          ]
        : [
            "모델에서 추가 경고를 발견하지 못해도 실제 사용 가능 판정이 아닙니다. 입력하지 않은 위험은 탐지할 수 없습니다.",
          ]),
    ],
  };
}
export const guidance: Record<
  CircuitId,
  {
    behavior: string;
    equipment: string[];
    points: string[];
    equations: string[];
  }
> = {
  unknown: {
    behavior:
      "연결 관계가 불명확하여 동작을 단정하지 않습니다. 회로도와 단자 정보를 먼저 확인하세요.",
    equipment: [],
    points: [],
    equations: [],
  },
  "rc-low-pass": {
    behavior:
      "R이 입력–출력 사이, C가 출력–기준 사이인 이상 회로라면 고주파 출력 진폭이 감소하고 위상이 지연됩니다. R/C 위치가 다르면 다른 회로일 수 있습니다.",
    equipment: ["Function Generator", "Oscilloscope"],
    points: ["가상 CH1: 입력–공통 기준", "가상 CH2: R·C 접점인 출력–공통 기준"],
    equations: ["H(jω)=1/(1+jωRC)", "fc=1/(2πRC)", "τ=RC"],
  },
  divider: {
    behavior:
      "두 저항이 직렬이고 출력이 접점이라면 무부하 DC 분압을 예상할 수 있습니다. 계측기·부하가 병렬로 붙으면 출력이 달라집니다.",
    equipment: ["DC Power Supply", "Digital Multimeter"],
    points: ["가상 입력: 두 저항 전체 양단", "가상 출력: 접점–하단 기준"],
    equations: ["Vout=Vin·Rbottom/(Rtop+Rbottom) · 무부하 가정"],
  },
  "led-resistor": {
    behavior:
      "LED와 저항이 직렬이고 순방향 바이어스라면 저항이 전류를 제한합니다. LED 순방향 전압과 전원 정보 없이는 전류·밝기를 수치로 예측할 수 없습니다.",
    equipment: ["DC Power Supply", "Digital Multimeter"],
    points: [
      "가상 LED A/K와 기준 노드 구분",
      "가상 저항 양단 전압으로 전류 추론",
    ],
    equations: ["I≈(Vs−Vf)/R · LED 도통 및 Vf 근사 조건"],
  },
  "dc-load": {
    behavior:
      "이상적인 저항 부하에서 V=IR입니다. 전원 전류 제한이 걸리면 CC에서 출력 전압이 낮아질 수 있으며 출력 OFF는 설정값과 다릅니다.",
    equipment: ["DC Power Supply", "Digital Multimeter"],
    points: ["가상 저항 양단 전압", "가상 전류 모드는 전압 모드·단자와 구분"],
    equations: ["V=IR", "I=min(Vset/R,Ilimit) · 출력 ON 가정"],
  },
};
