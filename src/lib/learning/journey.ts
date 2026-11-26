import { canonical } from "@/lib/i18n/canonical";
import type { LearningState } from "../storage";
import { safetyLessons } from "../safety";
import { decodeExperiment, experimentStorageKey } from "../experiments/storage";
import { experiments } from "../experiments/types";
import { decodeBoard, STORAGE_KEY } from "../breadboard/model";
export const learningJourney = [
  {
    title: canonical("m1322"),
    description: canonical("m1323"),
    href: "/safety",
  },
  {
    title: canonical("m1324"),
    description: canonical("m1325"),
    href: "/prelab",
  },
  {
    title: canonical("m0713"),
    description: canonical("m1326"),
    href: "/lab/breadboard",
  },
  {
    title: canonical("m1327"),
    description: canonical("m1328"),
    href: "/lab/instruments",
  },
  {
    title: canonical("m1329"),
    description: canonical("m1330"),
    href: "/lab/experiments",
  },
  {
    title: canonical("m1331"),
    description: canonical("m1332"),
    href: "/lab/troubleshooting",
  },
  {
    title: canonical("m0716"),
    description: canonical("m1333"),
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
          title: canonical("m1334"),
          description: canonical("m1335", {
            p0: safetyLessons.length - lessons,
          }),
          href: "/safety",
          action: canonical("m1336"),
        }
      : active
        ? {
            title: canonical("m1337", {
              p0: active.title,
            }),
            description: canonical("m1338", {
              p0: [
                canonical("m0273"),
                canonical("m0274"),
                canonical("m0275"),
                canonical("m0276"),
                canonical("m0277"),
                canonical("m0278"),
              ][active.state.step],
            }),
            href: `/lab/experiments/${active.id}`,
            action: canonical("m1339"),
          }
        : board.parts.length && board.step < 4
          ? {
              title: canonical("m1340"),
              description: canonical("m1341", {
                p0: board.parts.length,
              }),
              href: "/lab/breadboard",
              action: canonical("m1342"),
            }
          : {
              title: canonical("m1343"),
              description: canonical("m1344"),
              href: "/prelab",
              action: canonical("m1345"),
            };
  // Resume is independent of the safety-first recommendation. Both are read-only
  // projections of validated records; neither asserts permission for real work.
  const storedRun = active ?? runs.find(e => e.state.runConfig !== null);
  const resume = storedRun
    ? {href: `/lab/experiments/${storedRun.id}`, description: storedRun.title}
    : board.parts.length || Object.values(board.nodes).some(Boolean)
      ? {href: "/lab/breadboard", description: canonical("m1340")}
      : null;
  return {
    resume,
    lessons,
    completed,
    recordedRuns: runs.filter((e) => e.state.runConfig !== null),
    next,
  };
}
