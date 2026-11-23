import type { ChecklistId } from "./types";
export const prelabChecklist: readonly {
  id: ChecklistId;
  title: string;
  prompt: string;
}[] = [
  {
    id: "input-rating",
    title: "장비 입력 정격의 의미",
    prompt:
      "공칭 공급과 장비별 허용 입력·주파수·한계가 다른 정보임을 설명할 수 있나요?",
  },
  {
    id: "condition",
    title: "장비와 액세서리 상태",
    prompt:
      "코드·커넥터·프로브의 손상과 불명확한 상태가 중단 사유임을 이해하나요? 외관만으로 건전성을 인증할 수 없습니다.",
  },
  {
    id: "reference",
    title: "접지와 측정 기준",
    prompt:
      "PE·섀시·프로브 및 회로 기준을 구분하고, N이나 다른 기준으로 PE를 대체하지 않아야 함을 설명할 수 있나요?",
  },
  {
    id: "mode",
    title: "측정 모드와 입력 단자",
    prompt:
      "측정 목적에 맞는 모드·단자·보호 조건이 서로 연결된 개념임을 이해하나요?",
  },
  {
    id: "expected-range",
    title: "예상 전압·전류 범위",
    prompt:
      "예측 범위와 부하·입력·출력 정격을 구분하고, 미확인 최대값을 추측해서는 안 됨을 설명할 수 있나요?",
  },
  {
    id: "experiment-risk",
    title: "실험별 위험",
    prompt:
      "극성, 단락, 진폭과 오프셋, 저장 에너지, 기준점 등 이 실험의 위험 요인을 말할 수 있나요?",
  },
  {
    id: "instructor-review",
    title: "강사 검토가 필요한 조건",
    prompt:
      "정격 미확인·손상·기준점 불명확·외부 에너지·보호 상태 의심 시 실습을 멈추고 질문해야 함을 이해하나요?",
  },
];
