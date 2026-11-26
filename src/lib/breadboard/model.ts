import { canonical } from "@/lib/i18n/canonical";
import { z } from "zod";
import { conductorConnectivity } from "../circuit-import/connectivity";
import { rcTransfer } from "../experiments/circuits";
import { runRC } from "../experiments/run";
import type { ExperimentConfig } from "../experiments/types";
export const rows = 63;
export const columns = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
] as const;
export const boards = ["A", "B"] as const;
export const tracks = ["TP", "TN", ...columns, "BP", "BN"] as const;
export const holes = boards.flatMap((board) =>
  tracks.flatMap((track) =>
    Array.from(
      {
        length: rows,
      },
      (_, i) => `${board}.${track}${i + 1}`,
    ),
  ),
);
const holeSet = new Set(holes);
export function holeInfo(h: string) {
  const match = /^([AB])\.(TP|TN|BP|BN|[a-j])(\d+)$/.exec(h);
  if (!match || !holeSet.has(h)) throw new Error("INVALID_HOLE");
  return {
    board: match[1],
    track: match[2],
    column: Number(match[3]),
  };
}
const hole = z.string().refine((v) => holeSet.has(v), canonical("m0930"));
export const kinds = [
  "resistor",
  "capacitor",
  "led",
  "wire",
  "button",
  "generator",
  "probe-input",
  "probe-output",
] as const;
export type Kind = (typeof kinds)[number];
export const labels: Record<Kind, string> = {
  resistor: canonical("m0931"),
  capacitor: canonical("m0932"),
  led: "LED · A → K",
  wire: canonical("m0933"),
  button: canonical("m0934"),
  generator: canonical("m0935"),
  "probe-input": canonical("m0936"),
  "probe-output": canonical("m0937"),
};
export const partSchema = z
  .object({
    id: z.string().uuid(),
    kind: z.enum(kinds),
    a: hole,
    b: hole,
    closed: z.boolean(),
  })
  .strict();
export type Part = z.infer<typeof partSchema>;
export const stateSchema = z
  .object({
    version: z.literal(1),
    step: z.number().int().min(0).max(4),
    nodes: z
      .object({
        input: hole.nullable(),
        output: hole.nullable(),
        ground: hole.nullable(),
      })
      .strict(),
    parts: z.array(partSchema).max(30),
    explanation: z.string().max(2000),
    hints: z.array(z.number().int().min(0).max(3)).length(5),
  })
  .strict();
export type BoardState = z.infer<typeof stateSchema>;
export type Role = keyof BoardState["nodes"];
export const STORAGE_KEY = "whylab.breadboard.v1";
export const emptyBoard = (): BoardState => ({
  version: 1,
  step: 0,
  nodes: {
    input: null,
    output: null,
    ground: null,
  },
  parts: [],
  explanation: "",
  hints: [0, 0, 0, 0, 0],
});
/** Photo-inspired dual board: five-hole column groups. Rail split is an explicit teaching assumption. */
export function strip(h: string): string {
  const { board, track, column } = holeInfo(h);
  if (track.length === 2)
    return `${board}:${track}:${column <= 31 ? "left" : "right"}`;
  return `${board}:${columns.indexOf(track as (typeof columns)[number]) < 5 ? "upper" : "lower"}:${column}`;
}
export function connectivity(parts: readonly Part[]) {
  const node = conductorConnectivity(
    [...new Set(holes.map(strip))],
    parts.filter(p => p.kind === "wire" || (p.kind === "button" && p.closed))
      .map(p => [strip(p.a),strip(p.b)] as const),
  );
  return (h: string) => node(strip(h));
}
export function decodeBoard(raw: string | null): BoardState {
  try {
    const s = stateSchema.parse(JSON.parse(raw || "null"));
    const terminals = s.parts.flatMap((p) => [p.a, p.b]);
    if (
      new Set(terminals).size !== terminals.length ||
      new Set(s.parts.map((p) => p.id)).size !== s.parts.length
    )
      return emptyBoard();
    return s;
  } catch {
    return emptyBoard();
  }
}
export interface Issue {
  code: string;
  message: string;
  step: number;
  relatedHoles: string[];
}
export function inspectBoard(s: BoardState): Issue[] {
  const node = connectivity(s.parts),
    issues: Issue[] = [];
  const add = (code: string, message: string, step: number, relatedHoles: string[] = []) =>
    issues.push({
      code,
      message,
      step,
      relatedHoles: [...new Set(relatedHoles)],
    });
  const roles = ["input", "output", "ground"] as const;
  const net = (r: Role) => (s.nodes[r] ? node(s.nodes[r]!) : null);
  const on = (h: string, r: Role) => net(r) !== null && node(h) === net(r);
  for (const r of roles)
    if (!s.nodes[r])
      add(
        "missing-node",
        canonical("m0938", {
          p0:
            r === "input"
              ? canonical("m0327")
              : r === "output"
                ? canonical("m0328")
                : canonical("m0633"),
        }),
        0,
      );
  if (
    roles.some((r, i) =>
      roles
        .slice(i + 1)
        .some((other) => net(r) !== null && net(r) === net(other)),
    )
  )
    add("short-circuit", canonical("m0939"), 0, roles.flatMap(r => s.nodes[r] ? [s.nodes[r]!] : []));
  for (const p of s.parts) {
    if (
      ["resistor", "capacitor", "led"].includes(p.kind) &&
      node(p.a) === node(p.b)
    )
      add(
        "same-node",
        canonical("m0940", {
          p0: labels[p.kind],
        }),
        1,
        [p.a, p.b],
      );
    if (
      p.kind === "led" &&
      on(p.a, "ground") &&
      (on(p.b, "input") || on(p.b, "output"))
    )
      add("incorrect-polarity", canonical("m0941"), 1, [p.a, p.b]);
  }
  const between = (p: Part, x: Role, y: Role) =>
    (on(p.a, x) && on(p.b, y)) || (on(p.b, x) && on(p.a, y));
  for (const [kind, x, y] of [
    ["resistor", "input", "output"],
    ["capacitor", "output", "ground"],
  ] as const) {
    const ps = s.parts.filter((p) => p.kind === kind);
    if (ps.length !== 1 || !ps.some((p) => between(p, x, y)))
      add(
        "open-circuit",
        canonical("m0942", {
          p0: kind === "resistor" ? canonical("m0943") : canonical("m0944"),
        }),
        1,
        [...ps.flatMap(p => [p.a,p.b]), ...[s.nodes[x],s.nodes[y]].filter((h): h is string => !!h)],
      );
  }
  for (const [kind, role] of [
    ["generator", "input"],
    ["probe-input", "input"],
    ["probe-output", "output"],
  ] as const) {
    const ps = s.parts.filter((p) => p.kind === kind);
    if (ps.length !== 1 || !ps.some((p) => on(p.a, role) && on(p.b, "ground")))
      add(
        kind === "generator" ? "source-reference" : "probe-reference",
        canonical("m0945", {
          p0: labels[kind],
          p1: role === "input" ? canonical("m0327") : canonical("m0328"),
        }),
        kind === "generator" ? 2 : 3,
        [...ps.flatMap(p => [p.a,p.b]), ...[s.nodes[role],s.nodes.ground].filter((h): h is string => !!h)],
      );
  }
  // Rail markings do not determine signal role. Diagnose an isolated rail only
  // where this RC exercise actually requires the component's reference endpoint.
  if (s.nodes.ground) {
    const references = s.parts.flatMap(p => {
      if (["generator", "probe-input", "probe-output"].includes(p.kind)) return [p.b];
      if (p.kind === "capacitor") {
        if (on(p.a, "output")) return [p.b];
        if (on(p.b, "output")) return [p.a];
      }
      return [];
    });
    for (const h of references)
      if (holeInfo(h).track.endsWith("N") && !on(h, "ground"))
        add("power-rail", canonical("m0946"), 1, [h,s.nodes.ground]);
  }
  if (s.parts.some((p) => p.kind === "led" || p.kind === "button"))
    add("unsupported-topology", canonical("m0947"), 1, s.parts.filter(p => p.kind === "led" || p.kind === "button").flatMap(p => [p.a,p.b]));
  return issues;
}
export function simulateBoard(s: BoardState, frequency: number, importedConfig?: ExperimentConfig) {
  if (inspectBoard(s).length || !s.explanation.trim())
    throw new Error("ASSEMBLY_INCOMPLETE");
  if (!Number.isFinite(frequency) || frequency < 1 || frequency > 10000)
    throw new Error("INVALID_FREQUENCY");
  if(importedConfig) {
    const r=runRC({...importedConfig,frequency});
    return {cutoff:r.theory.cutoff,tau:r.theory.tau,gain:r.physical.gain,phaseDeg:r.physical.phaseDeg,outputVpp:r.acquisition.outputMetrics.vpp};
  }
  const h = rcTransfer(1000, 1e-6, frequency);
  return {
    cutoff: h.cutoff,
    tau: h.tau,
    gain: h.idealGain,
    phaseDeg: (h.idealPhase * 180) / Math.PI,
    outputVpp: 2 * h.idealGain,
  };
}
export const steps = [
  canonical("m0948"),
  canonical("m0949"),
  canonical("m0950"),
  canonical("m0951"),
  canonical("m0952"),
];
export const hints = [
  [canonical("m0953"), canonical("m0954"), canonical("m0955")],
  [canonical("m0956"), canonical("m0957"), canonical("m0958")],
  [canonical("m0959"), canonical("m0960"), canonical("m0961")],
  [canonical("m0962"), canonical("m0963"), canonical("m0964")],
  [canonical("m0965"), canonical("m0966"), canonical("m0967")],
];
