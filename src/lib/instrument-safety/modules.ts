import type { InstrumentSafetyModule } from "./types";
export const safetyModules: readonly InstrumentSafetyModule[] = [
  {
    id: "dc-power-supply",
    title: "DC Power Supply",
    topics: [
      {
        title: "출력 한계와 극성",
        explanation:
          "부하의 허용 전압·전류·극성을 먼저 이해합니다. 설정값이 부하의 허용값과 같다는 보장은 없습니다.",
      },
      {
        title: "출력 ON/OFF",
        explanation:
          "출력 설정과 활성 상태는 다릅니다. 출력 OFF가 잔류 에너지 제거를 보장하지 않습니다.",
      },
      {
        title: "전류 제한과 CV/CC",
        explanation:
          "CV와 CC는 전압 유지와 전류 제한의 서로 다른 영역입니다. 전류 제한은 모든 단락이나 부하 손상을 방지하지 않습니다.",
      },
      {
        title: "단락·접지·기준점",
        explanation:
          "낮은 저항 경로는 큰 전류를 유발할 수 있습니다. 출력 기준과 섀시·PE의 관계, 부유 허용 조건은 공식 자료 확인이 필요합니다.",
      },
    ],
    scenarios: [
      {
        id: "supply-polarity-v1",
        title: "출력 표시와 부하 조건",
        situation:
          "가상 실험에서 출력이 활성화된 상태이고 부하의 표시 극성이 설정 의도와 반대입니다. 학생이 전류 제한이 있으니 상관없다고 판단합니다.",
        affected: ["학생 본인", "주변 사람", "계측기", "측정 대상 장치"],
        observations: {
          "active-output-change": "present",
          "polarity-error": "present",
        },
        hazards: [
          {
            id: "active",
            label: "활성 출력 상태를 고려하지 않은 설정 변경",
          },
          {
            id: "polarity",
            label: "부하 극성과 의도한 극성의 불일치",
          },
          {
            id: "none",
            label: "전류 제한만 있으면 위험이 없다",
          },
        ],
        correctHazards: ["active", "polarity"],
        reasons: [
          {
            id: "mechanism",
            label: "전류 제한은 극성 오류나 부하 손상을 모두 막지 못한다",
          },
          {
            id: "display",
            label: "화면의 표시나 설정 이름만으로 실제 상태와 안전이 증명된다",
          },
          {
            id: "protection",
            label:
              "보호 기능이 있으므로 부하와 사람의 위험은 고려하지 않아도 된다",
          },
        ],
        correctReason: "mechanism",
        explanation:
          "활성 상태와 극성 오류가 함께 있으면 부하 손상과 주변 사람의 위험으로 이어질 수 있습니다. 설정·상태·부하 한계는 별도 조건이며, 물리 연결 방법 대신 실습을 멈추고 강사의 지침을 확인합니다.",
        knowledgeFeatures: [
          "voltage-setting",
          "current-limit",
          "output-enable",
        ],
      },
      {
        id: "supply-short-v1",
        title: "CC 표시를 안전 보증으로 해석",
        situation:
          "가상 부하에 의도하지 않은 낮은 저항 경로가 표시되고 CC 상태가 나타납니다. 출력 기준점과 섀시의 관계는 확인되지 않았습니다.",
        affected: ["학생 본인", "주변 사람", "계측기", "측정 대상 장치"],
        observations: {
          "short-circuit": "present",
          "reference-uncertain": "present",
        },
        hazards: [
          {
            id: "short",
            label: "의도하지 않은 저저항 경로",
          },
          {
            id: "reference",
            label: "출력 기준점 관계가 불명확함",
          },
          {
            id: "none",
            label: "CC 표시는 장비와 부하의 안전 인증이다",
          },
        ],
        correctHazards: ["short", "reference"],
        reasons: [
          {
            id: "mechanism",
            label: "CC는 전류 제한 영역이며 단락과 기준점 위험을 없애지 않는다",
          },
          {
            id: "display",
            label: "화면의 표시나 설정 이름만으로 실제 상태와 안전이 증명된다",
          },
          {
            id: "protection",
            label:
              "보호 기능이 있으므로 부하와 사람의 위험은 고려하지 않아도 된다",
          },
        ],
        correctReason: "mechanism",
        explanation:
          "CC 표시만으로 발열·저장 에너지·부하 허용 조건을 보증할 수 없습니다. 접지·출력 기준의 불명확성도 별도 검토가 필요합니다. 실제 장비의 CV/CC 경계와 보호 동작은 공식 검증 전입니다.",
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
        title: "PE·섀시·프로브 기준",
        explanation:
          "보호 접지와 섀시, 프로브 기준점은 장비 내부에서 연결될 수 있습니다. 기준점 연결이 의도하지 않은 단락을 만들 수 있으며 PE를 우회해서는 안 됩니다.",
      },
      {
        title: "입력 정격",
        explanation:
          "장비 입력·대지 기준 한계·프로브 정격은 서로 다릅니다. DSOX1204G에 네이티브 50 Ω 입력 전환을 만들지 않습니다.",
      },
      {
        title: "감쇠·보상",
        explanation:
          "프로브 감쇠 설정은 표시 해석과 관련되고 보상은 파형 재현과 관련됩니다. 감쇠 표시나 보상 상태가 입력 보호 정격을 높이거나 절연을 증명하지 않습니다. 실제 보상 절차는 제공하지 않습니다.",
      },
    ],
    scenarios: [
      {
        id: "scope-reference-v1",
        title: "떠 있는 기준점이라는 추측",
        situation:
          "학생이 가상 회로의 두 기준점을 비교하며 프로브 기준점은 항상 독립적이라고 추측합니다. 차이를 없애기 위해 PE를 우회하자는 의견도 나옵니다.",
        affected: ["학생 본인", "주변 사람", "계측기", "측정 대상 장치"],
        observations: {
          "pe-bypass": "present",
          "short-circuit": "present",
          "reference-uncertain": "present",
        },
        hazards: [
          {
            id: "pe",
            label: "PE 우회를 제안함",
          },
          {
            id: "short",
            label: "기준점 관계를 추측해 의도하지 않은 단락 위험을 만듦",
          },
          {
            id: "none",
            label: "프로브 기준점은 언제나 절연되어 있다",
          },
        ],
        correctHazards: ["pe", "short"],
        reasons: [
          {
            id: "mechanism",
            label: "PE는 유지해야 하며 기준점은 절연되었다고 가정할 수 없다",
          },
          {
            id: "display",
            label: "화면의 표시나 설정 이름만으로 실제 상태와 안전이 증명된다",
          },
          {
            id: "protection",
            label:
              "보호 기능이 있으므로 부하와 사람의 위험은 고려하지 않아도 된다",
          },
        ],
        correctReason: "mechanism",
        explanation:
          "PE 우회는 허용되지 않습니다. 프로브 기준과 섀시·대지의 관계에 따라 의도하지 않은 전류 경로가 생길 수 있으므로 추측으로 물리 연결하지 않고 강사 검토를 요청합니다. 이 화면은 활선 측정 방법을 안내하지 않습니다.",
        knowledgeFeatures: ["input-impedance", "coupling"],
      },
      {
        id: "scope-probe-v1",
        title: "감쇠 설정만으로 한계를 판단",
        situation:
          "가상 프로브의 감쇠 표시를 바꿨지만 실제 프로브 비율과 보상 상태는 확인하지 않았습니다. 측정 대상의 전압과 입력 정격도 불명확합니다.",
        affected: ["학생 본인", "주변 사람", "계측기", "측정 대상 장치"],
        observations: {
          "rating-unknown": "unknown",
          "protection-unknown": "unknown",
        },
        hazards: [
          {
            id: "rating",
            label: "장비와 프로브의 적용 정격이 불명확함",
          },
          {
            id: "probe",
            label: "감쇠 표시와 실제 프로브 조건의 일치가 미확인임",
          },
          {
            id: "none",
            label: "화면 표시를 바꾸면 입력 한계가 자동으로 높아진다",
          },
        ],
        correctHazards: ["rating", "probe"],
        reasons: [
          {
            id: "mechanism",
            label: "표시 보정·파형 보상·허용 입력은 서로 다른 조건이다",
          },
          {
            id: "display",
            label: "화면의 표시나 설정 이름만으로 실제 상태와 안전이 증명된다",
          },
          {
            id: "protection",
            label:
              "보호 기능이 있으므로 부하와 사람의 위험은 고려하지 않아도 된다",
          },
        ],
        correctReason: "mechanism",
        explanation:
          "감쇠 설정은 전압 해석에 영향을 주지만 물리 입력의 허용 한계를 바꾸지 않습니다. 보상 상태는 파형 정확성과 관련되며 안전 인증이 아닙니다. 정격·실제 비율·기준점을 확인하기 전에는 적합성을 판단하지 않습니다.",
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
        title: "전압·전류 모드와 단자",
        explanation:
          "전압 관찰과 전류 관찰은 입력 경로와 구성 조건이 다릅니다. 모드만 바꾸거나 표시만 읽어 단자 상태를 추정하면 위험합니다.",
      },
      {
        title: "전류 입력 보호·퓨즈",
        explanation:
          "전류 입력 보호와 퓨즈의 종류·정격·상태는 모델별 확인 대상입니다. 보호가 있다고 오설정이 허용되지 않습니다.",
      },
      {
        title: "측정 범주와 저항 측정",
        explanation:
          "측정 범주와 단자별 전압 조건, 액세서리 정격을 함께 봅니다. 저항 측정은 외부 에너지의 영향을 고려해야 하며 실제 연결 절차는 제공하지 않습니다.",
      },
    ],
    scenarios: [
      {
        id: "dmm-mode-v1",
        title: "전압 모드와 전류 입력의 혼동",
        situation:
          "가상 DMM에서 전압을 관찰하려 하지만 입력 단자 표시가 전류 입력을 가리킵니다. 학생은 화면 모드 이름만 보고 퓨즈 조건은 확인하지 않았습니다.",
        affected: ["학생 본인", "주변 사람", "계측기", "측정 대상 장치"],
        observations: {
          "incorrect-mode": "present",
          "short-circuit": "present",
          "protection-unknown": "unknown",
        },
        hazards: [
          {
            id: "mode",
            label: "측정 목적과 입력 단자·모드 조합이 맞지 않음",
          },
          {
            id: "fuse",
            label: "전류 입력 보호와 퓨즈 조건이 미확인임",
          },
          {
            id: "none",
            label: "화면 모드 이름만 맞으면 단자는 중요하지 않다",
          },
        ],
        correctHazards: ["mode", "fuse"],
        reasons: [
          {
            id: "mechanism",
            label:
              "입력 경로가 달라 단락과 손상 위험이 있으며 퓨즈는 만능 보호가 아니다",
          },
          {
            id: "display",
            label: "화면의 표시나 설정 이름만으로 실제 상태와 안전이 증명된다",
          },
          {
            id: "protection",
            label:
              "보호 기능이 있으므로 부하와 사람의 위험은 고려하지 않아도 된다",
          },
        ],
        correctReason: "mechanism",
        explanation:
          "전류 입력 경로와 전압 입력 경로는 다릅니다. 의도와 맞지 않는 구성은 과도한 전류와 장비·측정 대상 손상, 주변 사람의 위험을 만들 수 있습니다. 단자·모드·퓨즈를 추측하지 말고 중단 후 강사에게 확인합니다.",
        knowledgeFeatures: [
          "input-terminals",
          "dc-current",
          "ac-current",
          "dc-voltage",
        ],
      },
      {
        id: "dmm-resistance-v1",
        title: "저항 측정과 남은 에너지",
        situation:
          "가상 회로에 저장 에너지가 남아 있을 수 있는데 저항 측정을 선택했습니다. 측정 환경 범주와 액세서리 정격도 확인하지 않았습니다.",
        affected: ["학생 본인", "주변 사람", "계측기", "측정 대상 장치"],
        observations: {
          "resistance-energized": "present",
          "category-unknown": "unknown",
        },
        hazards: [
          {
            id: "energy",
            label: "저항 측정 대상에 외부·저장 에너지가 있을 수 있음",
          },
          {
            id: "category",
            label: "측정 범주와 액세서리 조건을 모름",
          },
          {
            id: "none",
            label: "자동 범위이면 모든 입력을 안전하게 처리한다",
          },
        ],
        correctHazards: ["energy", "category"],
        reasons: [
          {
            id: "mechanism",
            label:
              "저항 측정의 시험 신호와 외부 에너지가 충돌할 수 있고 범주 조건도 필요하다",
          },
          {
            id: "display",
            label: "화면의 표시나 설정 이름만으로 실제 상태와 안전이 증명된다",
          },
          {
            id: "protection",
            label:
              "보호 기능이 있으므로 부하와 사람의 위험은 고려하지 않아도 된다",
          },
        ],
        correctReason: "mechanism",
        explanation:
          "외부·저장 에너지는 저항 관찰을 왜곡하거나 장비 손상과 사람의 위험을 만들 수 있습니다. 자동 범위는 정격 초과를 허용하지 않습니다. 에너지 처리나 고전압 절차는 안내하지 않으며 불확실하면 강사의 검토가 필요합니다.",
        knowledgeFeatures: ["resistance", "safety-limits", "ac-voltage"],
      },
    ],
  },
  {
    id: "function-generator",
    title: "Function Generator",
    topics: [
      {
        title: "진폭과 DC 오프셋",
        explanation:
          "파형의 최댓값·최솟값은 진폭과 DC 오프셋을 함께 고려해야 합니다. 부하의 입력 허용 조건과 비교하기 전에는 적합성을 말할 수 없습니다.",
      },
      {
        title: "부하 기준과 출력 활성",
        explanation:
          "부하 기준 표시와 실제 부하는 다를 수 있습니다. 50 Ω 출력 부하 기준은 오실로스코프 입력 임피던스 전환과 별개입니다. 설정과 출력 활성도 구분합니다.",
      },
      {
        title: "커넥터·외부 전압",
        explanation:
          "출력 커넥터는 임의의 외부 전압을 받아도 되는 입력 단자가 아닙니다. 역방향 전압과 허용 조건은 장비별 공식 자료로 확인해야 합니다.",
      },
    ],
    scenarios: [
      {
        id: "generator-level-v1",
        title: "진폭만 읽고 오프셋을 놓침",
        situation:
          "가상 신호원에서 진폭만 확인했고 DC 오프셋은 부하 입력 범위를 벗어나게 설정되어 있습니다. 부하 기준 표시와 실제 부하도 일치하는지 확인되지 않았습니다.",
        affected: ["학생 본인", "주변 사람", "계측기", "측정 대상 장치"],
        observations: {
          "amplitude-offset-limit": "present",
          "reference-uncertain": "unknown",
        },
        hazards: [
          {
            id: "offset",
            label: "진폭과 오프셋 조합이 부하의 허용 입력을 넘음",
          },
          {
            id: "load",
            label: "부하 기준 표시와 실제 부하 관계가 미확인임",
          },
          {
            id: "none",
            label: "부하 기준은 오실로스코프의 입력 저항을 바꾸는 기능이다",
          },
        ],
        correctHazards: ["offset", "load"],
        reasons: [
          {
            id: "mechanism",
            label:
              "오프셋과 부하 조건을 함께 보아야 실제 입력 범위를 해석할 수 있다",
          },
          {
            id: "display",
            label: "화면의 표시나 설정 이름만으로 실제 상태와 안전이 증명된다",
          },
          {
            id: "protection",
            label:
              "보호 기능이 있으므로 부하와 사람의 위험은 고려하지 않아도 된다",
          },
        ],
        correctReason: "mechanism",
        explanation:
          "부하의 허용 범위를 넘는 파형은 측정 대상과 장비를 손상시킬 수 있습니다. 표시 진폭의 부하 기준과 물리적 소스 임피던스는 별개이며, 범위는 파형·오프셋·주파수 조건까지 검증해야 합니다.",
        knowledgeFeatures: [
          "amplitude",
          "dc-offset",
          "load-reference",
          "output-impedance",
        ],
      },
      {
        id: "generator-external-v1",
        title: "출력 단자와 외부 전압",
        situation:
          "가상 출력 단자에 다른 전압원의 영향이 표시되고 출력 활성 상태도 확인되지 않습니다. 커넥터 손상 경고가 함께 표시됩니다.",
        affected: ["학생 본인", "주변 사람", "계측기", "측정 대상 장치"],
        observations: {
          "external-output-voltage": "present",
          "damaged-equipment": "present",
          "active-output-change": "unknown",
        },
        hazards: [
          {
            id: "external",
            label: "출력 단자에 외부 전압의 영향이 있음",
          },
          {
            id: "damage",
            label: "커넥터 손상과 출력 상태 불명확성을 무시함",
          },
          {
            id: "none",
            label: "출력 단자는 모든 외부 전압을 허용한다",
          },
        ],
        correctHazards: ["external", "damage"],
        reasons: [
          {
            id: "mechanism",
            label:
              "출력단의 허용 역방향 조건과 상태를 모르면 손상·사람의 위험이 생길 수 있다",
          },
          {
            id: "display",
            label: "화면의 표시나 설정 이름만으로 실제 상태와 안전이 증명된다",
          },
          {
            id: "protection",
            label:
              "보호 기능이 있으므로 부하와 사람의 위험은 고려하지 않아도 된다",
          },
        ],
        correctReason: "mechanism",
        explanation:
          "손상 경고와 외부 전압 영향은 중단 및 강사 검토 사유입니다. 출력 OFF 여부만으로 보호나 저장 에너지 제거를 보장할 수 없습니다. 실제 허용 외부 전압과 커넥터 한계는 공식 검증 전이므로 추정하지 않습니다.",
        knowledgeFeatures: ["channel-enable", "output-impedance"],
      },
    ],
  },
];
export const allScenarios = safetyModules.flatMap((m) => m.scenarios);
