import { z } from "zod";
import {
  contextSchema,
  decisionSchema,
  type ContextInput,
  type TutorResponse,
  type TutorRequest,
} from "./contracts";
import { buildContext } from "./context";
import { validateDecision } from "./engine";
import { stages, questions } from "./bank";
export const TUTOR_KEY = "whylab.tutor.v1";
export interface TutorSession {
  id: string;
  createdAt: string;
  title: string;
  context: ContextInput;
  answers: TutorRequest["answers"];
  responses: (TutorResponse & { afterAnswers: number })[];
  hintLevel: number;
}
export function decodeTutorSessions(raw: string | null): TutorSession[] {
  try {
    const base = z
      .array(
        z
          .object({
            id: z.string().uuid(),
            createdAt: z.string().datetime(),
            title: z.string().max(200),
            context: contextSchema,
            answers: z
              .array(
                z
                  .object({
                    stage: z.enum(stages),
                    questionId: z.string(),
                    text: z.string().min(1).max(2000),
                  })
                  .strict(),
              )
              .max(30),
            responses: z
              .array(
                z
                  .object({
                    afterAnswers: z.number().int().min(0).max(30),
                    mode: z.enum(["online", "offline"]),
                    reason: z.string().max(100).nullable(),
                    decision: decisionSchema,
                  })
                  .strict(),
              )
              .min(1)
              .max(50),
            hintLevel: z.number().int().min(0).max(3),
          })
          .strict(),
      )
      .max(20)
      .parse(JSON.parse(raw || "[]"));
    // Validate source snapshots and all stored decisions against their declared stages and available facts.
    for (const session of base) {
      const context = buildContext(session.context);
      for (const a of session.answers)
        if (
          !questions[a.questionId as keyof typeof questions] ||
          questions[a.questionId as keyof typeof questions].stage !== a.stage
        )
          throw new Error("INVALID_HISTORY");
      let previousCount = 0;
      for (const r of session.responses) {
        if (
          r.afterAnswers < previousCount ||
          r.afterAnswers > session.answers.length
        )
          throw new Error("INVALID_ORDER");
        previousCount = r.afterAnswers;
        const d = r.decision;
        if (
          d.evidenceIds.some((id) => !context.facts.some((f) => f.id === id)) ||
          d.referenceIds.some(
            (id) => !context.references.some((f) => f.id === id),
          ) ||
          questions[d.questionId].stage !== d.stage
        )
          throw new Error("INVALID_GROUNDING");
      }
    }
    return base;
  } catch {
    return [];
  }
}
