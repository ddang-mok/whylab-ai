import type {
  InstrumentKnowledge,
  ReferenceModel,
  AnyTechnicalFact,
} from "./types";
export const knowledgeRegistry = {
  E36312A: {
    referenceModel: "E36312A",
    instrumentId: "dc-power-supply",
    publicCategory: "DC Power Supply",
    facts: [
      {
        id: "E36312A.channels",
        referenceModel: "E36312A",
        feature: "channels",
        labelKo: "출력 채널",
        educationKo:
          "채널은 별도의 출력을 구분하는 단위입니다. 공통 기준점·절연·직렬 및 병렬 가능 여부를 채널 개수만으로 판단할 수 없습니다.",
        sourceId: "E36312A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "E36312A.voltage-setting",
        referenceModel: "E36312A",
        feature: "voltage-setting",
        labelKo: "전압 설정 범위",
        educationKo:
          "설정 전압과 실제 출력 전압은 부하와 제한 조건에 따라 달라질 수 있습니다. 채널별 설정 범위를 확인해야 합니다.",
        sourceId: "E36312A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "E36312A.current-setting",
        referenceModel: "E36312A",
        feature: "current-setting",
        labelKo: "전류 설정 범위",
        educationKo:
          "전류 설정값은 모든 부하에 그 전류를 강제로 흘린다는 의미가 아닙니다. 채널별 설정 조건을 구분해야 합니다.",
        sourceId: "E36312A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "E36312A.current-limit",
        referenceModel: "E36312A",
        feature: "current-limit",
        labelKo: "전류 제한",
        educationKo:
          "전류 제한 설정은 부하 조건에 따른 동작을 이해하기 위한 값입니다. 고장 보호 임계값과 동일하다고 가정하지 않습니다.",
        sourceId: "E36312A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "E36312A.cv-cc",
        referenceModel: "E36312A",
        feature: "cv-cc",
        labelKo: "CV / CC 동작",
        educationKo:
          "일반적으로 CV는 전압을 유지하는 영역, CC는 전류를 제한하는 영역입니다. 전환 조건과 표시·응답은 장비별 자료로 확인해야 합니다.",
        sourceId: "E36312A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "E36312A.output-enable",
        referenceModel: "E36312A",
        feature: "output-enable",
        labelKo: "출력 활성 상태",
        educationKo:
          "설정값 저장과 출력 활성은 서로 다른 상태입니다. 출력 꺼짐도 잔류 에너지가 없음을 보장하지 않습니다.",
        sourceId: "E36312A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "E36312A.protection",
        referenceModel: "E36312A",
        feature: "protection",
        labelKo: "보호 개념",
        educationKo:
          "과전압·과전류 등 보호 기능의 종류·임계값·복귀 조건은 공식 자료로 확인해야 합니다. 보호 기능이 있다고 모든 연결이 안전한 것은 아닙니다.",
        sourceId: "E36312A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "E36312A.output-reference",
        referenceModel: "E36312A",
        feature: "output-reference",
        labelKo: "출력 기준과 접지",
        educationKo:
          "출력 기준점, 섀시, PE의 관계와 부유 허용 범위는 구분해야 합니다. 절연·접지 연결을 추측하지 않습니다.",
        sourceId: "E36312A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
    ],
  },
  DSOX1204G: {
    referenceModel: "DSOX1204G",
    instrumentId: "oscilloscope",
    publicCategory: "Oscilloscope",
    facts: [
      {
        id: "DSOX1204G.vertical-scale",
        referenceModel: "DSOX1204G",
        feature: "vertical-scale",
        labelKo: "수직축 범위",
        educationKo:
          "V/div는 화면 한 눈금에 대응하는 전압입니다. 화면 확대는 물리적 입력 신호 자체를 바꾸지 않습니다.",
        sourceId: "DSOX1204G-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "DSOX1204G.horizontal-scale",
        referenceModel: "DSOX1204G",
        feature: "horizontal-scale",
        labelKo: "수평축 범위",
        educationKo:
          "s/div는 한 눈금에 대응하는 시간입니다. 표시 범위와 샘플링·기록 길이의 관계는 별도로 확인해야 합니다.",
        sourceId: "DSOX1204G-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "DSOX1204G.trigger",
        referenceModel: "DSOX1204G",
        feature: "trigger",
        labelKo: "트리거 설정",
        educationKo:
          "트리거는 신호 관찰의 시간 기준 사건을 정합니다. 지원 종류·소스·레벨 범위와 옵션 여부는 모델별 검증이 필요합니다.",
        sourceId: "DSOX1204G-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "DSOX1204G.probe-attenuation",
        referenceModel: "DSOX1204G",
        feature: "probe-attenuation",
        labelKo: "프로브 감쇠",
        educationKo:
          "프로브 비율과 표시 설정이 맞지 않으면 해석한 전압이 달라질 수 있습니다. 허용 프로브 비율과 입력 한계를 별도로 확인해야 합니다.",
        sourceId: "DSOX1204G-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "DSOX1204G.coupling",
        referenceModel: "DSOX1204G",
        feature: "coupling",
        labelKo: "입력 커플링",
        educationKo:
          "AC/DC 커플링은 입력 성분을 관찰하는 방식과 관련됩니다. 차단 주파수와 지원 모드·입력 조건을 검증해야 합니다.",
        sourceId: "DSOX1204G-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "DSOX1204G.input-impedance",
        referenceModel: "DSOX1204G",
        feature: "input-impedance",
        labelKo: "입력 임피던스",
        educationKo:
          "이 프로젝트의 설계 제약은 DSOX1204G의 1 MΩ 입력을 기준으로 하며 네이티브 50 Ω 전환을 만들지 않습니다. 공식 자료 확인은 아직 보류입니다.",
        sourceId: "DSOX1204G-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "DSOX1204G.measurements",
        referenceModel: "DSOX1204G",
        feature: "measurements",
        labelKo: "측정 기능",
        educationKo:
          "자동 측정 기능은 파형과 취득 조건에 의존합니다. 지원 측정 목록·연산·정확도는 공식 자료를 확인하기 전에는 제공된다고 주장하지 않습니다.",
        sourceId: "DSOX1204G-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "DSOX1204G.display-vs-signal",
        referenceModel: "DSOX1204G",
        feature: "display-vs-signal",
        labelKo: "화면과 물리 신호",
        educationKo:
          "눈금·시간축·표시 설정은 시각화와 취득 조건을 바꿀 수 있습니다. 입력 신호 자체가 설정에 맞추어 바뀌는 것은 아닙니다. 실제 회로에서는 프로브 부하가 신호에 영향을 줄 수도 있습니다.",
        sourceId: "DSOX1204G-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
    ],
  },
  "34461A": {
    referenceModel: "34461A",
    instrumentId: "digital-multimeter",
    publicCategory: "Digital Multimeter",
    facts: [
      {
        id: "34461A.dc-voltage",
        referenceModel: "34461A",
        feature: "dc-voltage",
        labelKo: "DC 전압",
        educationKo:
          "극성이 일정한 전압을 관찰하는 개념입니다. 지원 범위·정확도·단자 조건은 검증 후 등록합니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "34461A.ac-voltage",
        referenceModel: "34461A",
        feature: "ac-voltage",
        labelKo: "AC 전압",
        educationKo:
          "AC 전압 값은 RMS 방식·대역폭·파형 조건과 연결됩니다. AC+DC 포함 여부와 정격은 추측하지 않습니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "34461A.dc-current",
        referenceModel: "34461A",
        feature: "dc-current",
        labelKo: "DC 전류",
        educationKo:
          "전류 측정에는 전용 입력 조건과 보호 정격이 중요합니다. 입력 단자·범위·퓨즈 조건을 확인해야 합니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "34461A.ac-current",
        referenceModel: "34461A",
        feature: "ac-current",
        labelKo: "AC 전류",
        educationKo:
          "AC 전류의 RMS·주파수 범위·파형 조건과 입력 보호는 별도 항목입니다. 전압 측정 단자 조건을 그대로 적용할 수 없습니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "34461A.resistance",
        referenceModel: "34461A",
        feature: "resistance",
        labelKo: "저항",
        educationKo:
          "저항 측정은 장비의 시험 신호와 측정 경로에 영향을 받습니다. 범위·시험 조건·안전 조건은 공식 자료가 필요합니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "34461A.input-terminals",
        referenceModel: "34461A",
        feature: "input-terminals",
        labelKo: "입력 단자",
        educationKo:
          "전압·저항·전류·감지 단자의 역할과 한계는 다를 수 있습니다. 실제 연결 지침이나 허용 전위를 이 소개만으로 결정하지 않습니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "34461A.range",
        referenceModel: "34461A",
        feature: "range",
        labelKo: "측정 범위",
        educationKo:
          "범위 선택은 측정 가능한 구간과 표시·정확도 조건에 영향을 줍니다. 자동 범위는 모든 입력의 안전을 보장하지 않습니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "34461A.resolution",
        referenceModel: "34461A",
        feature: "resolution",
        labelKo: "분해능",
        educationKo:
          "분해능은 구별하거나 표시할 수 있는 최소 변화와 관련되며 정확도와 같지 않습니다. 적분 시간·설정과의 관계를 확인해야 합니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "34461A.two-four-wire",
        referenceModel: "34461A",
        feature: "two-four-wire",
        labelKo: "2선 / 4선 저항",
        educationKo:
          "일반적인 2선 측정은 리드 저항의 영향을 포함할 수 있습니다. 4선 방식은 전류 경로와 전압 감지를 분리하는 개념입니다. 실제 지원·범위·단자는 검증 전입니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "34461A.safety-limits",
        referenceModel: "34461A",
        feature: "safety-limits",
        labelKo: "측정 안전 한계",
        educationKo:
          "측정 범주·최대 입력·대지 기준 전압·단자별 퓨즈·액세서리 조건을 구분해야 합니다. 하나의 최대값으로 모든 상황을 허용하지 않습니다.",
        sourceId: "34461A-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
    ],
  },
  "33512B": {
    referenceModel: "33512B",
    instrumentId: "function-generator",
    publicCategory: "Function Generator",
    facts: [
      {
        id: "33512B.waveform",
        referenceModel: "33512B",
        feature: "waveform",
        labelKo: "파형 종류",
        educationKo:
          "사인파·구형파 등은 일반적인 파형 개념입니다. 이 모델의 지원 목록·옵션·파형별 제한은 검증 후 등록합니다.",
        sourceId: "33512B-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "33512B.frequency",
        referenceModel: "33512B",
        feature: "frequency",
        labelKo: "주파수 범위",
        educationKo:
          "반복 속도입니다. 가능한 범위는 파형·옵션·출력 조건에 따라 달라질 수 있으므로 하나의 최대값으로 일반화하지 않습니다.",
        sourceId: "33512B-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "33512B.amplitude",
        referenceModel: "33512B",
        feature: "amplitude",
        labelKo: "진폭 범위",
        educationKo:
          "진폭은 Vpp·Vrms 등 표현 방식과 부하 기준을 함께 읽어야 합니다. 주파수·오프셋과 연동된 허용 범위를 확인해야 합니다.",
        sourceId: "33512B-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "33512B.dc-offset",
        referenceModel: "33512B",
        feature: "dc-offset",
        labelKo: "DC 오프셋",
        educationKo:
          "파형의 중심 전압을 옮기는 개념입니다. 진폭과 오프셋의 조합에는 제한이 있을 수 있으며 독립적인 최대값을 동시에 적용하지 않습니다.",
        sourceId: "33512B-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "33512B.load-reference",
        referenceModel: "33512B",
        feature: "load-reference",
        labelKo: "출력 부하 기준",
        educationKo:
          "50 Ω 부하 기준은 예상 부하를 바탕으로 표시 진폭을 해석하는 개념입니다. 오실로스코프 입력 임피던스 설정과 다른 항목입니다. 실제 지원 선택·범위는 미검증입니다.",
        sourceId: "33512B-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "33512B.output-impedance",
        referenceModel: "33512B",
        feature: "output-impedance",
        labelKo: "출력 임피던스",
        educationKo:
          "출력단의 소스 임피던스는 실제 전압 분배에 영향을 줍니다. 부하 기준 표시를 바꾼다고 물리적 출력 임피던스가 같은 방식으로 바뀐다고 가정하지 않습니다. 정확한 소스 임피던스는 검증 전입니다.",
        sourceId: "33512B-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
      {
        id: "33512B.channel-enable",
        referenceModel: "33512B",
        feature: "channel-enable",
        labelKo: "채널 활성 상태",
        educationKo:
          "파형 설정과 채널의 출력 활성은 별도 상태입니다. 채널 수·활성 제어·동기화 기능은 공식 자료 확인 전에는 실제 기능으로 노출하지 않습니다.",
        sourceId: "33512B-discovery",
        simulationLimitations:
          "일반 원리 설명만 제공합니다. 이 모델의 실제 버튼·운전 범위·보호 동작·정확도는 시뮬레이션에 적용하지 않습니다.",
        sourceSection: null,
        conditions:
          "검증 대기: 채널·파형·부하·주파수·액세서리·옵션 및 적용 조건을 공식 자료로 특정해야 합니다.",
        verificationStatus: "unverified",
        verificationDate: null,
        value: null,
        reason:
          "공식 원문 접근 차단: CONNECT 403. 수치 범위와 모델별 지원 여부를 확인하지 못했습니다.",
      },
    ],
  },
} as const satisfies { [M in ReferenceModel]: InstrumentKnowledge<M> };
export const allFacts: readonly AnyTechnicalFact[] = Object.values(
  knowledgeRegistry,
).flatMap((x) => [...x.facts] as AnyTechnicalFact[]);
export function knowledgeForInstrument(id: string) {
  return Object.values(knowledgeRegistry).find((x) => x.instrumentId === id);
}
