import { canonical } from "@/lib/i18n/canonical";
import { z } from "zod";
import { topologySchema } from "../circuit-import/model";
export const circuitIds = [
  "unknown",
  "rc-low-pass",
  "divider",
  "led-resistor",
  "dc-load",
] as const;
export type CircuitId = (typeof circuitIds)[number];
export const circuitNames: Record<CircuitId, string> = {
  unknown: canonical("m1346"),
  "rc-low-pass": canonical("m0981"),
  divider: canonical("m1347"),
  "led-resistor": canonical("m1348"),
  "dc-load": canonical("m1349"),
};
export const componentNames = {
  resistor: canonical("m0909"),
  capacitor: canonical("m1350"),
  led: "LED",
  source: canonical("m1351"),
  button: canonical("m1352"),
  unknown: canonical("m1353"),
} as const;
export const questionBank = {
  topology: canonical("m1354"),
  values: canonical("m1355"),
  reference: canonical("m1356"),
  polarity: canonical("m1357"),
  rails: canonical("m1358"),
  energy: canonical("m1359"),
} as const;
export const extractionSchema = z
  .object({
    topology: topologySchema.nullable().optional(),
    circuit: z.enum(circuitIds),
    components: z
      .array(
        z.enum(
          Object.keys(componentNames) as [
            keyof typeof componentNames,
            ...(keyof typeof componentNames)[],
          ],
        ),
      )
      .max(12),
    visibleValues: z
      .array(
        z
          .string()
          .max(50)
          .regex(/^[0-9.,+\- μµunpMkΩΩohmVFHzAmWkKΩΩ/\s]+$/),
      )
      .max(12),
    nodes: z
      .object({
        input: z.boolean(),
        output: z.boolean(),
        ground: z.boolean(),
      })
      .strict(),
    ambiguous: z.boolean(),
    highEnergyConcern: z.boolean(),
    questions: z
      .array(
        z.enum(
          Object.keys(questionBank) as [
            keyof typeof questionBank,
            ...(keyof typeof questionBank)[],
          ],
        ),
      )
      .max(6),
  })
  .strict();
export const visualExtractionSchema = extractionSchema.extend({topology:topologySchema.nullable()});
/** Provider review claims and unexplained global uncertainty cannot become confirmation. */
export function parseVisualExtraction(value:unknown) {
  const result=visualExtractionSchema.parse(value), g=result.topology;
  if(g?.ambiguities.some(a=>a.resolved)) throw new Error("INVALID_PROVIDER_REVIEW");
  if(g && result.ambiguous && !g.ambiguities.length && !g.nodes.some(n=>n.uncertain||n.evidence==="uncertain") && !g.components.some(c=>c.uncertain))
    throw new Error("UNEXPLAINED_AMBIGUITY");
  return result;
}
export type Extraction = z.infer<typeof extractionSchema>;
export const emptyExtraction = (): Extraction => ({
  circuit: "unknown",
  components: [],
  visibleValues: [],
  nodes: {
    input: false,
    output: false,
    ground: false,
  },
  ambiguous: true,
  highEnergyConcern: false,
  questions: ["topology", "values", "reference", "rails", "energy"],
});
export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const uploadSchema = z
  .object({
    name: z.string().min(1).max(180),
    mime: z.enum(["application/pdf", "image/png", "image/jpeg", "image/webp"]),
    data: z.string().max(2800000),
    notes: z.string().max(2000),
    consent: z.literal(true),
  })
  .strict();
export type UploadInput = z.infer<typeof uploadSchema>;
export function safetyCautions(notes: string, concern = false) {
  const instructor =
    concern ||
    /(mains|high[-\s]*voltage|live\s*(circuit|mains)|protective\s*(earth|ground).*(bypass|remove)|bypass.*protective|unknown\s*(source|supply)|uncertain\s*(source|supply)|outlet.*rewir|110\s*v|120\s*v|220\s*v|230\s*v|240\s*v|고전압|활선|콘센트|상용\s*전원|보호\s*접지.*(우회|제거)|전원.*불명)/i.test(
      notes,
    );
  return {
    instructor,
    messages: [
      canonical("m1360"),
      canonical("m1361"),
      canonical("m1362"),
      ...(instructor ? [canonical("m1363")] : [canonical("m1364")]),
    ],
  };
}
export const guidance: Record<
  CircuitId,
  {
    behavior: string;
    equipment: string[];
    points: string[];
    equations: string[];
  }
> = {
  unknown: {
    behavior: canonical("m1365"),
    equipment: [],
    points: [],
    equations: [],
  },
  "rc-low-pass": {
    behavior: canonical("m1366"),
    equipment: ["Function Generator", "Oscilloscope"],
    points: [canonical("m1367"), canonical("m1368")],
    equations: ["H(jω)=1/(1+jωRC)", "fc=1/(2πRC)", "τ=RC"],
  },
  divider: {
    behavior: canonical("m1369"),
    equipment: ["DC Power Supply", "Digital Multimeter"],
    points: [canonical("m1370"), canonical("m1371")],
    equations: [canonical("m1372")],
  },
  "led-resistor": {
    behavior: canonical("m1373"),
    equipment: ["DC Power Supply", "Digital Multimeter"],
    points: [canonical("m1374"), canonical("m1375")],
    equations: [canonical("m1376")],
  },
  "dc-load": {
    behavior: canonical("m1377"),
    equipment: ["DC Power Supply", "Digital Multimeter"],
    points: [canonical("m1378"), canonical("m1379")],
    equations: ["V=IR", canonical("m1380")],
  },
};
