import { canonical } from "@/lib/i18n/canonical";
import type { ChecklistId } from "./types";
export const prelabChecklist: readonly {
  id: ChecklistId;
  title: string;
  prompt: string;
}[] = [
  {
    id: "input-rating",
    title: canonical("m0985"),
    prompt: canonical("m0986"),
  },
  {
    id: "condition",
    title: canonical("m0987"),
    prompt: canonical("m0988"),
  },
  {
    id: "reference",
    title: canonical("m0989"),
    prompt: canonical("m0990"),
  },
  {
    id: "mode",
    title: canonical("m0991"),
    prompt: canonical("m0992"),
  },
  {
    id: "expected-range",
    title: canonical("m0993"),
    prompt: canonical("m0994"),
  },
  {
    id: "experiment-risk",
    title: canonical("m0995"),
    prompt: canonical("m0996"),
  },
  {
    id: "instructor-review",
    title: canonical("m0997"),
    prompt: canonical("m0998"),
  },
];
