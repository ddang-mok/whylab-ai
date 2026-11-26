import { z } from "zod";
import { conductorConnectivity } from "./connectivity";
import { defaultConfig, runRC, validateConfig } from "../experiments/run";
import type { ExperimentConfig } from "../experiments/types";
const id = z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,31}$/);
const value = z.number().finite().nullable();
export const sourceSchema = z.object({
  waveform: z.enum(["sine", "square", "unknown"]),
  frequencyHz: value,
  vpp: value,
  offsetV: value,
  resistanceOhm: value,
  loadReference: z.enum(["high-z", "50-ohm", "unknown"])
}).strict();
export const topologySchema = z.object({
  version: z.literal(1),
  nodes: z.array(z.object({
    id,
    label: z.string().max(40),
    evidence: z.enum(["label", "junction-dot", "wire", "uncertain"]),
    uncertain: z.boolean()
  }).strict()).max(24),
  components: z.array(z.object({
    id,
    kind: z.enum(["resistor", "capacitor", "source", "wire", "led", "button", "unknown"]),
    a: id.nullable(),
    b: id.nullable(),
    valueSI: value,
    source: sourceSchema.nullable(),
    uncertain: z.boolean()
  }).strict()).max(30),
  roles: z.object({
    input: id.nullable(),
    output: id.nullable(),
    ground: id.nullable()
  }).strict(),
  ambiguities: z.array(z.object({
    id,
    kind: z.enum(["crossing", "junction", "terminal", "value", "other"]),
    description: z.string().max(180),
    resolved: z.boolean()
  }).strict()).max(16)
}).strict();
export type Topology = z.infer<typeof topologySchema>;
export const emptyTopology = (): Topology => ({
  version: 1,
  nodes: [],
  components: [],
  roles: {
    input: null,
    output: null,
    ground: null
  },
  ambiguities: []
});
export const IMPORT_STORAGE_KEY = "whylab.circuit-import.v1";
export const importRecordSchema = z.object({
  version: z.literal(1),
  name: z.string().max(180),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  origin: z.enum(["manual", "vision-candidate"]),
  candidate: topologySchema.nullable(),
  graph: topologySchema,
  reviewNote: z.string().max(2000),
  prediction: z.string().max(2000)
}).strict();
export type ImportIssueCode = "structure" | "uncertain" | "reference" | "short" | "same" | "open" | "unsupported" | "values" | "range";
export interface ImportIssue {
  code: ImportIssueCode;
  nodes: string[];
  parts: string[];
}
/** No trust is placed in AI circuit category, prose or a confirmation checkbox. */
export function inspectTopology(input: unknown): {
  issues: ImportIssue[];
  config: ExperimentConfig | null;
} {
  const parsed = topologySchema.safeParse(input);
  const issues: ImportIssue[] = [];
  const add = (code: ImportIssueCode, nodes: string[] = [], parts: string[] = []) => issues.push({
    code,
    nodes,
    parts
  });
  if (!parsed.success) return {
    issues: [{
      code: "structure",
      nodes: [],
      parts: []
    }],
    config: null
  };
  const g = parsed.data,
    ids = g.nodes.map(n => n.id),
    components = g.components;
  if (!ids.length || new Set(ids).size !== ids.length || new Set(components.map(c => c.id)).size !== components.length || new Set(g.ambiguities.map(a => a.id)).size !== g.ambiguities.length) add("structure");
  if (g.nodes.some(n => n.uncertain || n.evidence === "uncertain") || components.some(c => c.uncertain) || g.ambiguities.some(a => !a.resolved)) add("uncertain");
  const endpoints = components.flatMap(c => [c.a, c.b]);
  if (endpoints.some(n => n === null || !ids.includes(n))) add("open");
  if (Object.values(g.roles).some(n => n === null || !ids.includes(n))) add("reference");
  if (issues.some(i => ["structure", "open", "reference"].includes(i.code))) return {
    issues,
    config: null
  };
  const net = conductorConnectivity(ids, components.filter(c => c.kind === "wire").map(c => [c.a!, c.b!] as const));
  const inputNode = g.roles.input!,
    output = g.roles.output!,
    ground = g.roles.ground!;
  for (const [a, b] of [[inputNode, output], [inputNode, ground], [output, ground]]) if (net(a) === net(b)) add("short", [a, b], components.filter(c => c.kind === "wire" && net(c.a!) === net(a)).map(c => c.id));
  for (const c of components) if (c.kind !== "wire" && net(c.a!) === net(c.b!)) add("same", [c.a!, c.b!], [c.id]);
  const unsupported = components.filter(c => !["wire", "resistor", "capacitor", "source"].includes(c.kind));
  if (unsupported.length) add("unsupported", [], unsupported.map(c => c.id));
  const resistors = components.filter(c => c.kind === "resistor"),
    caps = components.filter(c => c.kind === "capacitor"),
    sources = components.filter(c => c.kind === "source");
  if (resistors.length !== 1 || caps.length !== 1 || sources.length !== 1) {
    if (!unsupported.length) add("unsupported", [], components.map(c => c.id));
    return {
      issues,
      config: null
    };
  }
  const [r, c, s] = [resistors[0], caps[0], sources[0]];
  const between = (part: typeof r, a: string, b: string) => net(part.a!) === net(a) && net(part.b!) === net(b) || net(part.a!) === net(b) && net(part.b!) === net(a);
  if (!between(r, inputNode, output) || !between(c, output, ground)) add("open", [inputNode, output, ground], [r.id, c.id]);
  // Source polarity/reference is meaningful, unlike the nonpolar R/C terminals.
  if (net(s.a!) !== net(inputNode) || net(s.b!) !== net(ground)) add("reference", [s.a!, s.b!], [s.id]);
  const allowedNets = new Set([net(inputNode), net(output), net(ground)]);
  if (ids.some(n => !allowedNets.has(net(n)))) add("open", ids.filter(n => !allowedNets.has(net(n))));
  const src = s.source;
  if (r.valueSI === null || c.valueSI === null || !src || [src.frequencyHz, src.vpp, src.offsetV, src.resistanceOhm].some(v => v === null) || src.loadReference === "unknown") add("values", [], [r.id, c.id, s.id]);
  if (src?.waveform !== "sine") add("unsupported", [], [s.id]);
  if (issues.length) return {
    issues,
    config: null
  };
  const config: ExperimentConfig = {
    ...defaultConfig(),
    resistance: r.valueSI!,
    capacitance: c.valueSI!,
    frequency: src!.frequencyHz!,
    vpp: src!.vpp!,
    offset: src!.offsetV!,
    sourceResistance: src!.resistanceOhm as 0 | 50,
    loadReference: src!.loadReference as "high-z" | "50-ohm",
    scopeLoading: false
  };
  try {
    validateConfig(config);
  } catch {
    add("range");
    return {
      issues,
      config: null
    };
  }
  return {
    issues,
    config
  };
}
export function simulateConfirmedTopology(graph: unknown, confirmed: boolean) {
  const checked = inspectTopology(graph);
  if (!confirmed || !checked.config || checked.issues.length) throw new Error("IMPORT_NOT_VALIDATED");
  return runRC(checked.config);
}
