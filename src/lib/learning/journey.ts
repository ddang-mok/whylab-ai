import type { LearningState } from "../storage";
import { safetyLessons } from "../safety";
import { decodeExperiment, experimentStorageKey } from "../experiments/storage";
import { experiments } from "../experiments/types";
import { decodeBoard, STORAGE_KEY } from "../breadboard/model";
export const learningJourney = [
  {
    title: "안전 기초",
    description: "전압과 기준점의 의미부터",
    href: "/safety",
  },
  {
    title: "회로 이해",
    description: "회로 자료에서 질문 찾기",
    href: "/prelab",
  },
  {
    title: "브레드보드 연습",
    description: "같은 노드와 다른 노드 구분",
    href: "/lab/breadboard",
  },
  {
    title: "계측기 설정",
    description: "설정이 바꾸는 것 알아보기",
    href: "/lab/instruments",
  },
  {
    title: "가상 실험",
    description: "예측하고 조건을 바꿔 보기",
    href: "/lab/experiments",
  },
  {
    title: "결과 분석",
    description: "관측 차이의 원인 조사",
    href: "/lab/troubleshooting",
  },
  {
    title: "AI 성찰",
    description: "근거로 나의 설명 다듬기",
    href: "/reflection",
  },
] as const;
/** Read-only projection; existing learning namespaces and completion semantics are preserved. */
export function learningOverview(
  state: LearningState,
  storage: Pick<Storage, "getItem">,
) {
  const read = (key: string) => {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  };
  const lessons = safetyLessons.filter((l) =>
    state.completedLessons.includes(l.id),
  ).length;
  const runs = experiments.map((e) => ({
    ...e,
    state: decodeExperiment(e.id, read(experimentStorageKey(e.id))),
  }));
  const board = decodeBoard(read(STORAGE_KEY));
  const completedIds = ["ideal-dc", ...experiments.map((e) => e.id)];
  const completed = completedIds.filter((id) =>
    state.completedExperiments.includes(id),
  ).length;
  const active = runs.find(
    (e) =>
      !e.state.saved && (e.state.step > 0 || e.state.prediction.reason.trim()),
  );
  const next =
    lessons < safetyLessons.length
      ? {
          title: "안전 기초부터 시작해요",
          description: `${safetyLessons.length - lessons}개 수업을 더 살펴보세요. 개념 확인 뒤에도 실제 장비 안전을 인증하지 않습니다.`,
          href: "/safety",
          action: "안전 학습 이어가기",
        }
      : active
        ? {
            title: `${active.title}, 이어서 해볼까요?`,
            description: `저장된 ${["배우기", "예측하기", "설정하기", "실험하기", "분석하기", "성찰하기"][active.state.step]} 단계로 돌아갑니다.`,
            href: `/lab/experiments/${active.id}`,
            action: "실험 학습 이어가기",
          }
        : board.parts.length && board.step < 4
          ? {
              title: "내가 놓은 부품에서 이어가요",
              description: `브레드보드에 ${board.parts.length}개를 배치했습니다. 연결된 노드를 확인해 보세요.`,
              href: "/lab/breadboard",
              action: "브레드보드 이어가기",
            }
          : {
              title: "회로를 이해하는 질문부터",
              description:
                "회로 자료가 있다면 살펴보고, 없다면 RC 조립 연습이나 가상 실험을 선택하세요.",
              href: "/prelab",
              action: "회로 이해 시작하기",
            };
  return {
    lessons,
    completed,
    recordedRuns: runs.filter((e) => e.state.runConfig !== null),
    next,
  };
}
