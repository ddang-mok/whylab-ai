import type { GlossaryTerm } from "./types";
// General educational concepts, not model-specific verified capabilities.
export const glossary: readonly GlossaryTerm[] = [
  {
    id: "voltage",
    english: "Voltage",
    korean: "전압",
    explanationKo: "두 기준점 사이의 전위차입니다.",
    limitationKo: "한 점만으로 전압의 의미나 접촉 안전을 판단하지 않습니다.",
  },
  {
    id: "current",
    english: "Current",
    korean: "전류",
    explanationKo: "전하의 흐름이며 부하와 경로에 의존합니다.",
    limitationKo: "설정 전류가 모든 부하에 강제로 흐르는 것은 아닙니다.",
  },
  {
    id: "cv",
    english: "Constant Voltage (CV)",
    korean: "정전압",
    explanationKo:
      "부하 조건이 허용하는 영역에서 출력 전압을 유지하는 개념입니다.",
    limitationKo: "채널별 동작 범위와 응답은 별도 검증 대상입니다.",
  },
  {
    id: "cc",
    english: "Constant Current (CC)",
    korean: "정전류",
    explanationKo:
      "전류 제한 조건에서 전류를 유지하거나 제한하는 동작 영역입니다.",
    limitationKo: "과전류 보호의 차단 동작과 동일하지 않습니다.",
  },
  {
    id: "rms",
    english: "Root Mean Square (RMS)",
    korean: "실효값",
    explanationKo: "순간값의 제곱을 평균한 뒤 제곱근을 취한 값입니다.",
    limitationKo: "최댓값·단순 평균·장비의 표시 정확도와 다릅니다.",
  },
  {
    id: "vpp",
    english: "Peak-to-Peak Voltage",
    korean: "첨두간 전압",
    explanationKo: "파형의 최댓값과 최솟값의 차이입니다.",
    limitationKo: "RMS와의 변환은 파형에 의존합니다.",
  },
  {
    id: "frequency",
    english: "Frequency",
    korean: "주파수",
    explanationKo: "초당 반복 주기 수이며 단위는 Hz입니다.",
    limitationKo: "지원 범위는 파형과 장비 옵션에 의존할 수 있습니다.",
  },
  {
    id: "vertical",
    english: "Vertical Scale",
    korean: "수직축 눈금",
    explanationKo: "화면 한 눈금에 대응하는 전압을 V/div로 표현합니다.",
    limitationKo: "확대가 물리 신호를 증폭한다는 뜻은 아닙니다.",
  },
  {
    id: "horizontal",
    english: "Time Base",
    korean: "시간축",
    explanationKo: "화면 한 눈금에 대응하는 시간을 s/div로 표현합니다.",
    limitationKo: "시간축·샘플링·기록 길이는 동일한 개념이 아닙니다.",
  },
  {
    id: "trigger",
    english: "Trigger",
    korean: "트리거",
    explanationKo: "관찰의 시간 기준 사건을 정합니다.",
    limitationKo: "지원 모드·옵션·소스는 모델별로 확인합니다.",
  },
  {
    id: "probe",
    english: "Probe Attenuation",
    korean: "프로브 감쇠",
    explanationKo: "프로브가 전달하는 신호의 비율과 표시 보정의 관계입니다.",
    limitationKo:
      "표시 설정 변경만으로 실제 프로브나 입력 한계가 바뀌지 않습니다.",
  },
  {
    id: "coupling",
    english: "Coupling",
    korean: "커플링",
    explanationKo: "신호 성분을 입력에 전달하는 방식을 말합니다.",
    limitationKo: "AC 커플링이 입력 전압의 안전 한계를 없애지 않습니다.",
  },
  {
    id: "input-impedance",
    english: "Input Impedance",
    korean: "입력 임피던스",
    explanationKo: "측정기가 회로에 제공하는 입력 부하의 성질입니다.",
    limitationKo: "함수발생기의 출력 임피던스·부하 기준과 다릅니다.",
  },
  {
    id: "output-impedance",
    english: "Output Impedance",
    korean: "출력 임피던스",
    explanationKo: "신호원 출력단의 소스 임피던스입니다.",
    limitationKo: "부하 표시 설정과 물리적 소스 임피던스를 혼동하지 않습니다.",
  },
  {
    id: "load-reference",
    english: "Output Load Reference",
    korean: "출력 부하 기준",
    explanationKo:
      "예상 부하를 기준으로 출력 진폭 표시를 해석하는 설정 개념입니다.",
    limitationKo:
      "50 Ω 부하 기준은 오실로스코프의 네이티브 50 Ω 입력을 뜻하지 않습니다.",
  },
  {
    id: "offset",
    english: "DC Offset",
    korean: "DC 오프셋",
    explanationKo: "파형 중심의 직류 성분을 표현합니다.",
    limitationKo: "허용 진폭과 오프셋 조합은 서로 제한할 수 있습니다.",
  },
  {
    id: "range",
    english: "Measurement Range",
    korean: "측정 범위",
    explanationKo: "측정과 표시가 적용되는 구간입니다.",
    limitationKo: "자동 범위 선택은 입력 보호 정격을 초과할 허가가 아닙니다.",
  },
  {
    id: "resolution",
    english: "Resolution",
    korean: "분해능",
    explanationKo: "구분하거나 표시할 수 있는 최소 변화와 관련된 성질입니다.",
    limitationKo: "정확도·불확도와 같지 않습니다.",
  },
  {
    id: "accuracy",
    english: "Accuracy",
    korean: "정확도",
    explanationKo: "참값과 측정값이 얼마나 가까운지에 관한 개념입니다.",
    limitationKo: "표시 자릿수만으로 정확도를 결정할 수 없습니다.",
  },
  {
    id: "two-wire",
    english: "2-wire Resistance",
    korean: "2선식 저항",
    explanationKo:
      "일반적으로 시험 전류와 전압 관찰에 같은 리드를 사용하는 개념입니다.",
    limitationKo:
      "리드 저항 영향이 포함될 수 있습니다. 실제 연결 방법은 제공하지 않습니다.",
  },
  {
    id: "four-wire",
    english: "4-wire Resistance",
    korean: "4선식 저항",
    explanationKo: "시험 전류 경로와 전압 감지 경로를 구분하는 개념입니다.",
    limitationKo:
      "리드 영향 감소 개념이지 모든 오차 제거를 뜻하지 않습니다. 모델 지원은 검증 대상입니다.",
  },
  {
    id: "pe",
    english: "Protective Earth (PE)",
    korean: "보호 접지",
    explanationKo: "고장 시 보호를 위한 역할을 가진 접지입니다.",
    limitationKo: "N으로 대체하거나 우회하지 않습니다.",
  },
  {
    id: "reference",
    english: "Circuit Reference",
    korean: "회로 기준점",
    explanationKo: "전압을 비교하는 기준으로 정한 점입니다.",
    limitationKo: "절연·무전위·접촉 안전을 뜻하지 않습니다.",
  },
  {
    id: "enable",
    english: "Output Enable",
    korean: "출력 활성",
    explanationKo: "설정된 출력이 활성화되는 상태를 구분하는 개념입니다.",
    limitationKo: "꺼짐은 저장 에너지 제거를 보장하지 않습니다.",
  },
  {
    id: "protection",
    english: "Protection",
    korean: "보호 기능",
    explanationKo:
      "정해진 조건에서 장비 손상이나 위험을 줄이기 위한 기능입니다.",
    limitationKo: "기능 종류와 임계값·복귀 조건은 모델마다 다릅니다.",
  },
];
