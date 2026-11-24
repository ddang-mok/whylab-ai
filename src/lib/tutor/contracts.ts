import { z } from "zod";
import {
  stages,
  questions,
  hints,
  misconceptions,
  feedbackText,
  axes,
} from "./bank";
const number = z.number().finite();
const config = z
  .object({
    resistance: number,
    capacitance: number,
    frequency: number,
    vpp: number,
    offset: number,
    enabled: z.boolean(),
    loadReference: z.enum(["high-z", "50-ohm"]),
    sourceResistance: z.union([z.literal(0), z.literal(50)]),
    scopeLoading: z.boolean(),
    voltage: number,
    currentLimit: number,
    scope: z
      .object({
        voltsDiv: number,
        timeDiv: number,
        verticalPosition: number,
        horizontalPosition: number,
        coupling: z.enum(["AC", "DC"]),
        actualProbe: z.union([z.literal(1), z.literal(10)]),
        configuredProbe: z.union([z.literal(1), z.literal(10)]),
      })
      .strict(),
    trigger: z
      .object({
        source: z.union([z.literal(0), z.literal(1)]),
        level: number,
        slope: z.enum(["rising", "falling"]),
      })
      .strict(),
    meter: z
      .object({
        mode: z.enum(["DCV", "ACV", "DCI", "ACI", "RES"]),
        terminal: z.enum(["VΩ", "A", "4W"]),
        range: z.union([z.literal("auto"), number]),
        wires: z.union([z.literal(2), z.literal(4)]),
        leadOhm: number,
        energized: z.boolean(),
      })
      .strict(),
  })
  .strict();
const text = z.string().trim().min(1).max(2000);
const hypothesis = z.enum([
  "physical",
  "source",
  "measurement",
  "display",
  "component",
  "insufficient",
]);
const trial = z
  .object({
    variable: z.string().max(80),
    value: z.union([number, z.string().max(80)]),
    hypothesis,
    reason: text,
    date: z.string().datetime(),
  })
  .strict();
export const contextSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("experiment"),
      id: z.enum(["rc-low-pass", "dc-ohms-law"]),
      config,
      studentReflection: z
        .object({
          hypothesis: z.string().max(2000),
          evidence: z.string().max(2000),
          explanation: z.string().max(2000),
          nextTest: z.string().max(2000),
        })
        .strict()
        .optional(),
      prediction: z
        .object({ first: text, second: text, reason: text })
        .strict(),
    })
    .strict(),
  z
    .object({
      kind: z.literal("investigation"),
      id: z.string().max(40),
      prediction: text,
      predictionReason: text,
      initialHypothesis: z.object({ id: hypothesis, reason: text }).strict(),
      workingHypothesis: hypothesis,
      workingReason: text,
      history: z.array(trial).min(1).max(20),
      inspected: z.boolean(),
      studentReflection: z
        .object({
          hypothesis: z.string().max(2000),
          evidence: z.string().max(2000),
          explanation: z.string().max(2000),
          nextTest: z.string().max(2000),
        })
        .strict()
        .optional(),
    })
    .strict(),
]);
export const decisionSchema = z
  .object({
    stage: z.enum(stages),
    questionId: z.enum(
      Object.keys(questions) as [
        keyof typeof questions,
        ...(keyof typeof questions)[],
      ],
    ),
    hintId: z
      .enum(
        Object.keys(hints) as [keyof typeof hints, ...(keyof typeof hints)[]],
      )
      .nullable(),
    misconceptionId: z
      .enum(
        Object.keys(misconceptions) as [
          keyof typeof misconceptions,
          ...(keyof typeof misconceptions)[],
        ],
      )
      .nullable(),
    feedback: z
      .object(
        Object.fromEntries(
          axes.map((k) => [
            k,
            z.enum(
              Object.keys(feedbackText) as [
                keyof typeof feedbackText,
                ...(keyof typeof feedbackText)[],
              ],
            ),
          ]),
        ) as Record<
          (typeof axes)[number],
          z.ZodEnum<{ [K in keyof typeof feedbackText]: K }>
        >,
      )
      .strict(),
    evidenceIds: z.array(z.string().max(100)).max(5),
    referenceIds: z.array(z.string().max(100)).max(3),
  })
  .strict();
export const requestSchema = z
  .object({
    locale: z.enum(["ko", "en"]).optional(),
    context: contextSchema,
    stage: z.enum(stages),
    intent: z.enum(["start", "reply", "hint", "advance"]),
    hintLevel: z.number().int().min(0).max(3),
    answers: z
      .array(
        z
          .object({
            stage: z.enum(stages),
            questionId: z.string().max(100),
            text,
          })
          .strict(),
      )
      .max(30),
  })
  .strict();
export type ContextInput = z.infer<typeof contextSchema>;
export type TutorRequest = z.infer<typeof requestSchema>;
export type TutorDecision = z.infer<typeof decisionSchema>;
export type TutorResponse = {
  mode: "online" | "offline";
  reason: string | null;
  decision: TutorDecision;
};
