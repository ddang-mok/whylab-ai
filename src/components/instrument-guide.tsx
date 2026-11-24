export const controlHelp: Record<string, string> = {
  "설정 전압 (V)":
    "목표 전압이에요. 전류 제한이 걸리면 실제 출력 모사값은 낮아질 수 있어요.",
  "전류 제한 (A)":
    "허용할 전류의 상한이에요. CC에서는 전류를 제한하도록 전압이 낮아져요.",
  "가상 부하 (Ω)": "같은 전압에서 저항이 작아지면 더 큰 전류를 요구해요.",
  "발생 주파수 (Hz)": "초당 반복 횟수예요. 값이 클수록 파형의 주기가 짧아져요.",
  "설정 Vpp (V)": "파형의 최댓값과 최솟값 차이예요. 실효값과는 달라요.",
  "DC 오프셋 (V)": "파형 전체를 위·아래로 옮기는 평균 전압이에요.",
  "발생기 가상 부하 (Ω)":
    "소스 저항과 나누어 갖는 전압이 달라져요. 무부하와 비교해 보세요.",
  "수직 위치 (div)": "화면 위치만 바꿔요. 회로의 물리 전압은 바뀌지 않아요.",
  "수평 위치 (ms)": "관찰하는 시간 위치만 옮겨요. 신호 주파수는 그대로예요.",
  "트리거 레벨 (V)":
    "파형을 정렬할 전압 기준이에요. 신호 범위 밖이면 검출되지 않아요.",
  "Volts/div":
    "세로 눈금 한 칸의 전압이에요. 화면 크기를 바꾸며 실제 신호는 유지돼요.",
  "Time/div": "가로 눈금 한 칸의 시간이에요. 더 넓은 시간 구간을 볼 수 있어요.",
  "출력 부하 기준": "입력한 진폭을 어느 부하에서의 목표값으로 해석할지 정해요.",
  커플링: "DC는 평균을 포함해요. 이 교육 모델의 AC는 평균만 제거해요.",
  "트리거 소스": "어느 채널 파형을 화면 정렬의 기준으로 쓸지 선택해요.",
  "트리거 기울기": "기준 전압을 올라가며 지날지, 내려가며 지날지 선택해요.",
  "가상 프로브 실제 비율":
    "신호에 적용되는 가상 감쇠비예요. 표시 보정과 비교하세요.",
  "프로브 표시 보정": "실제 감쇠비와 다르면 읽기값의 배율이 달라져요.",
  "측정 기능": "먼저 측정할 양을 골라요. 전압·전류·저항은 다른 기능이에요.",
  "가상 단자":
    "측정 기능과 맞지 않으면 읽기를 차단해요. 실제 연결 지침은 아니에요.",
  "측정 범위":
    "표시 가능한 범위를 정해요. 범위를 넘으면 숫자 대신 OL을 보여줘요.",
};
const guides: Record<
  string,
  { purpose: string; question: string; reason: string }
> = {
  "dc-power-supply": {
    purpose:
      "목표 전압을 정하고, 부하와 전류 제한에 따라 출력이 어떻게 달라지는지 살펴봐요.",
    question: "설정한 전압과 읽기값이 다를 수 있나요?",
    reason:
      "부하가 요구하는 전류가 상한을 넘으면 CC(정전류) 상태로 바뀌어요. 전압과 전류를 함께 비교해 보세요.",
  },
  "function-generator": {
    purpose:
      "원하는 파형을 만들고, 주파수·진폭·부하가 출력에 미치는 영향을 살펴봐요.",
    question: "같은 진폭 설정인데 왜 출력이 달라지나요?",
    reason:
      "발생기 소스 저항과 연결된 부하 사이에서 전압이 나뉘어요. 부하 기준과 가상 부하를 구분해서 바꿔 보세요.",
  },
  oscilloscope: {
    purpose: "입력 파형을 눈금·시간·프로브 설정과 연결해서 읽어 봐요.",
    question: "눈금을 바꾸면 실제 전압도 바뀌나요?",
    reason:
      "눈금은 표시 방법이에요. 회로의 물리값, 측정 읽기값, 화면 좌표를 나눠 비교해 보세요. 프로브 보정은 읽기값에 영향을 줄 수 있어요.",
  },
  "digital-multimeter": {
    purpose:
      "전압·전류·저항 중 측정할 양을 고르고, 기능·단자·범위가 맞는지 확인해요.",
    question: "숫자가 나오지 않으면 회로가 잘못된 건가요?",
    reason:
      "측정 기능과 단자가 맞지 않거나 범위를 넘으면 읽기가 차단돼요. 회로 값과 계측기 설정을 따로 확인해 보세요.",
  },
};
export function InstrumentGuide({
  id,
  settings,
}: {
  id: string;
  settings: string;
}) {
  const guide = guides[id];
  return (
    <div className="instrument-guide">
      <p className="instrument-purpose">{guide.purpose}</p>
      <div className="setting-summary">
        <span className="pill">현재 설정</span>
        <strong>{settings}</strong>
      </div>
      <details className="why-hint">
        <summary>왜 중요할까요? · {guide.question}</summary>
        <p>{guide.reason}</p>
      </details>
    </div>
  );
}
export function EngineeringTerms() {
  return (
    <details className="term-guide">
      <summary>처음 보는 용어가 있나요?</summary>
      <dl>
        <div>
          <dt>Vpp · 피크 대 피크</dt>
          <dd>파형의 최댓값과 최솟값 차이예요.</dd>
        </div>
        <div>
          <dt>Vrms · 실효값</dt>
          <dd>
            같은 저항에서 같은 평균 전력을 만드는 DC 전압과 연결되는 값이에요.
            안전 임계값은 아니에요.
          </dd>
        </div>
        <div>
          <dt>CV / CC</dt>
          <dd>
            각각 정전압 / 정전류 상태예요. 전류 제한에서도 옴의 법칙은 유지돼요.
          </dd>
        </div>
        <div>
          <dt>기준점 · GND</dt>
          <dd>
            전압을 비교하는 기준이에요. 보호 접지와 같거나 안전하다고 가정하지
            않아요.
          </dd>
        </div>
      </dl>
    </details>
  );
}
