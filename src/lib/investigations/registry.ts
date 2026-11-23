export const hypotheses = [
  { id: "physical", label: "회로 연결 또는 실제 신호 주파수가 바뀌었다" },
  { id: "source", label: "신호원·전원의 조건이 실제 출력을 바꿨다" },
  { id: "measurement", label: "측정 기능·보정이 읽기값을 바꿨다" },
  { id: "display", label: "물리 신호는 같고 화면 표현이 달라졌다" },
  { id: "component", label: "실제 부품값이 공칭값과 다르다" },
  { id: "insufficient", label: "추가 정보 없이는 원인을 단정할 수 없다" },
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
    values: readonly { value: ControlValue; label: string }[];
  }[];
  initial: Record<string, ControlValue>;
  hints: readonly string[];
  mechanism: string;
}
const options = (v: readonly number[], suffix: string) =>
  v.map((value) => ({ value, label: `${value}${suffix}` }));
export const investigationCases: readonly InvestigationCase[] = [
  {
    id: "case-01",
    title: "같은 회로, 다른 전압 읽기",
    question:
      "R=1 kΩ, C=1 μF, 100 Hz, 2 Vpp 사인파의 RC 출력을 관찰합니다. 명목 회로와 일치하는 전압 읽기를 예상했지만 표시가 다릅니다. 무엇을 먼저 비교할까요?",
    kind: "rc",
    primary: "reading",
    expected: "measurement",
    controls: [
      { id: "probe", label: "프로브 표시 보정", values: options([1, 10], "×") },
    ],
    initial: { probe: 1 },
    hints: [
      "물리 전압과 계측기의 읽기값을 구분해 보세요.",
      "회로를 바꾸지 않고 읽기값의 배율만 바꿀 수 있는 조건을 조사하세요.",
      "실제 10:1 프로브와 표시 보정이 다르면 측정 전압에 configured/actual 비율이 곱해집니다. 이득 비에서는 공통 오류가 상쇄될 수 있습니다.",
    ],
    mechanism:
      "가상 프로브 실제 비율은 10:1입니다. 보정 비율만 바꾸면 물리 회로는 같지만 전압 읽기가 달라집니다. 양 채널에 같은 비율을 적용하므로 이득 비는 변하지 않을 수 있습니다.",
  },
  {
    id: "case-02",
    title: "설정한 진폭과 관찰한 입력",
    question:
      "RC 실험의 발생기 목표값은 2 Vpp입니다. 소스 저항이 있는 회로에서 예상보다 큰 입력 진폭이 관찰됩니다. 진폭 숫자만으로 비교할 수 있을까요?",
    kind: "rc",
    primary: "reading",
    expected: "source",
    controls: [
      {
        id: "reference",
        label: "발생기 출력 부하 기준",
        values: [
          { value: "high-z", label: "High-Z 기준" },
          { value: "50-ohm", label: "50 Ω 기준" },
        ],
      },
    ],
    initial: { reference: "50-ohm" },
    hints: [
      "발생기 목표값의 기준과 실제 회로의 부하를 분리하세요.",
      "같은 Vpp 숫자라도 예상 부하 기준이 달라지면 어떤 소스 전압을 뜻하나요?",
      "교육 모델은 50 Ω 기준의 목표를 무부하 소스의 두 배로 해석합니다. 실제 장비의 설정 유지 방식은 검증된 것이 아닙니다.",
    ],
    mechanism:
      "이 교육 모델은 입력 Vpp·오프셋을 선택한 부하 기준의 목표값으로 재해석합니다. 기준을 바꾸면 소스 및 물리 전압이 바뀌지만 RC 입력 기준 이득과 신호 주파수는 같을 수 있습니다. 이는 실제 장비 조작 방식의 재현이 아닙니다.",
  },
  {
    id: "case-03",
    title: "화면 밖으로 사라진 파형",
    question:
      "RC 출력 파형의 일부가 화면 밖에 있습니다. 화면에 크게 보인다는 사실이 실제 전압 증가를 뜻할까요? 예상 파형 높이를 div 단위로 적어 보세요.",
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
    initial: { voltsDiv: 0.1 },
    hints: [
      "읽기값과 화면 좌표를 따로 비교하세요.",
      "같은 전압을 더 작은 V/div로 나누면 높이는 어떻게 되나요?",
      "표시 높이(div)=측정 Vpp/(V/div)입니다. ±4 div 창 밖의 파형은 잘리지만 전체 이상 파형 측정값은 유지됩니다.",
    ],
    mechanism:
      "V/div는 측정 전압을 화면 좌표로 바꾸는 눈금입니다. 화면의 확대·잘림은 물리 전압이나 전체 주기의 Vpp 증가가 아닙니다. 이 모델은 화면에서 잘린 일부만으로 Vpp를 추정하지 않습니다.",
  },
  {
    id: "case-04",
    title: "거의 움직이지 않는 긴 주기",
    question:
      "100 Hz 신호인데 화면에서 한 주기를 모두 볼 수 없습니다. 예상 주기의 화면 길이를 div로 적고 물리 주파수와 표시 시간을 구분해 보세요.",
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
    initial: { timeDiv: 0.0001 },
    hints: [
      "물리 주기와 표시되는 시간 창을 비교하세요.",
      "10 div 창에 포함되는 시간은 10×Time/div입니다.",
      "주기(div)=1/(frequency×Time/div)입니다. 시간축 변경은 소스 주파수를 바꾸지 않습니다.",
    ],
    mechanism:
      "시간축은 관찰 시간 창의 길이를 바꿉니다. 동일한 100 Hz 신호도 창이 짧으면 주기의 작은 부분만 보입니다. 주기가 길게 그려지는 것과 실제 주파수 감소는 다릅니다.",
  },
  {
    id: "case-05",
    title: "기준 사건이 잡히지 않는 화면",
    question:
      "RC 신호는 존재하지만 화면이 자유 실행으로 표시됩니다. 어떤 관찰 기준이 충족되어야 할지 예측하세요.",
    kind: "rc",
    primary: "trigger",
    expected: "display",
    controls: [
      {
        id: "level",
        label: "트리거 레벨",
        values: options([0, 0.5, 2, 5], " V"),
      },
    ],
    initial: { level: 5 },
    hints: [
      "파형의 존재와 트리거 사건의 존재는 다른 문제입니다.",
      "트리거 레벨이 선택한 신호의 최솟값과 최댓값 사이에 있나요?",
      "이상적 신호가 임계값을 지정 방향으로 가로질러야 트리거가 검출됩니다. 범위를 벗어난 레벨은 물리 신호를 없애지 않습니다.",
    ],
    mechanism:
      "선택 신호가 레벨을 교차하지 않으면 이 모델은 트리거 미검출을 표시합니다. 유효 교차를 만들면 취득 기준 시점만 바뀌며 신호 크기·주파수는 유지됩니다. 자유 실행은 고장이나 신호 소실의 증거가 아닙니다.",
  },
  {
    id: "case-06",
    title: "목표 전압과 실제 출력의 차이",
    question:
      "5 V 설정, 1 kΩ 부하에서 실제 출력 전압이 예상과 다릅니다. 출력과 전류 제한의 관계를 가설로 세워 보세요.",
    kind: "dc",
    primary: "reading",
    expected: "source",
    controls: [
      {
        id: "limit",
        label: "전류 제한",
        values: options([0.001, 0.002, 0.01, 0.05], " A"),
      },
    ],
    initial: { limit: 0.002 },
    hints: [
      "부하 요구 전류와 전원이 허용하는 전류를 비교하세요.",
      "5 V / 1 kΩ가 제한 전류보다 큰지 확인하세요.",
      "요구 전류가 제한을 넘으면 CC에서 Vactual=Ilimit×R로 낮아집니다. V=IR 자체가 깨지는 것은 아닙니다.",
    ],
    mechanism:
      "부하가 요구하는 Vset/R보다 전류 제한이 작으면 실제 출력이 CC 영역에서 낮아집니다. 제한을 바꾸면 회로의 실제 전압·전류가 변합니다. 이는 표시 눈금 오류가 아닙니다.",
  },
  {
    id: "case-07",
    title: "전원이 켜져 있는데 0에 가까운 읽기",
    question:
      "5 V DC를 공급하는 1 kΩ 가상 부하에서 DMM 읽기값이 예상과 다릅니다. 회로의 상태와 측정 기능을 어떻게 구분할까요?",
    kind: "dc",
    primary: "reading",
    expected: "measurement",
    controls: [
      {
        id: "mode",
        label: "DMM 측정 기능",
        values: [
          { value: "ACV", label: "AC Voltage" },
          { value: "DCV", label: "DC Voltage" },
          { value: "DCI", label: "DC Current · 단자 조건 추가 확인" },
        ],
      },
    ],
    initial: { mode: "ACV" },
    hints: [
      "어떤 물리량과 성분을 읽는지 확인하세요.",
      "이 모델의 AC 읽기는 DC 평균을 제거한 실효값입니다.",
      "일정한 DC 전압의 AC 성분은 0입니다. 전류 모드를 고르면 전용 가상 단자 조건도 필요하므로 정보 부족으로 측정이 차단될 수 있습니다.",
    ],
    mechanism:
      "이 교육용 DMM의 AC 기능은 DC를 제외한 RMS입니다. DCV로 바꾸면 같은 회로의 평균 전압을 읽습니다. DCI와 VΩ 단자의 불일치는 측정을 차단하며 새로운 전류 수치를 만들어 내지 않습니다. 실제 장비의 대역폭·AC+DC 지원은 별도 검증 대상입니다.",
  },
  {
    id: "case-08",
    title: "공칭값으로 계산한 응답과 다른 곡선",
    question:
      "공칭 R=1 kΩ, C=1 μF의 RC 응답을 예상했습니다. 소스와 계측 조건을 고정했는데 응답이 다릅니다. 부품 정보가 얼마나 필요한가요?",
    kind: "rc",
    primary: "gain",
    expected: "component",
    controls: [
      {
        id: "rPercent",
        label: "공칭 대비 실제 저항 편차",
        values: options([-5, 0, 5], " %"),
      },
      {
        id: "cPercent",
        label: "공칭 대비 실제 커패시턴스 편차",
        values: options([-10, 0, 10], " %"),
      },
    ],
    initial: { rPercent: 5, cPercent: 10 },
    hints: [
      "공칭값과 실제로 회로에 들어간 값이 같은지 확인하세요.",
      "RC의 곱이 달라지면 시정수와 차단 주파수가 어떻게 바뀌나요?",
      "이 가상 부품은 고정 편차 R +5%, C +10%로 시작합니다. 실제값을 회로식에 대입해 계산하며 무작위 잡음은 없습니다. 두 변수를 한 번에 바꾸지 마세요.",
    ],
    mechanism:
      "고정된 실제 R·C를 사용하므로 공칭 예측과 물리 응답이 달라집니다. 한 부품씩 공칭값으로 되돌려 RC와 차단 주파수의 변화를 비교할 수 있습니다. 선택 편차는 교육용 예시이며 제조사 공차나 확률 분포를 뜻하지 않습니다.",
  },
];
export const caseById = (id: string) =>
  investigationCases.find((s) => s.id === id);
