import { z } from "zod";
import { rcTransfer } from "../experiments/circuits";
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
    Array.from({ length: rows }, (_, i) => `${board}.${track}${i + 1}`),
  ),
);
const holeSet = new Set(holes);
export function holeInfo(h: string) {
  const match = /^([AB])\.(TP|TN|BP|BN|[a-j])(\d+)$/.exec(h);
  if (!match || !holeSet.has(h)) throw new Error("INVALID_HOLE");
  return { board: match[1], track: match[2], column: Number(match[3]) };
}
const hole = z.string().refine((v) => holeSet.has(v), "없는 구멍입니다.");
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
  resistor: "저항 R · 1 kΩ",
  capacitor: "무극성 커패시터 C · 1 μF",
  led: "LED · A → K",
  wire: "점퍼선",
  button: "버튼 · 교육용 2단자 SPST",
  generator: "발생기 · 신호 → 기준",
  "probe-input": "CH1 프로브 · 팁 → 기준",
  "probe-output": "CH2 프로브 · 팁 → 기준",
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
  nodes: { input: null, output: null, ground: null },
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
  const parent = new Map(holes.map((h) => [strip(h), strip(h)]));
  function find(n: string): string {
    const p = parent.get(n)!;
    if (p === n) return n;
    const root = find(p);
    parent.set(n, root);
    return root;
  }
  for (const p of parts)
    if (p.kind === "wire" || (p.kind === "button" && p.closed))
      parent.set(find(strip(p.a)), find(strip(p.b)));
  return (h: string) => find(strip(h));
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
}
export function inspectBoard(s: BoardState): Issue[] {
  const node = connectivity(s.parts),
    issues: Issue[] = [];
  const add = (code: string, message: string, step: number) =>
    issues.push({ code, message, step });
  const roles = ["input", "output", "ground"] as const;
  const net = (r: Role) => (s.nodes[r] ? node(s.nodes[r]!) : null);
  const on = (h: string, r: Role) => net(r) !== null && node(h) === net(r);
  for (const r of roles)
    if (!s.nodes[r])
      add(
        "missing-node",
        `${r === "input" ? "입력" : r === "output" ? "출력" : "기준"} 노드를 표시하세요. 회로도의 같은 선은 하나의 전기적 노드입니다.`,
        0,
      );
  if (
    roles.some((r, i) =>
      roles
        .slice(i + 1)
        .some((other) => net(r) !== null && net(r) === net(other)),
    )
  )
    add(
      "short-circuit",
      "입력·출력·기준 중 서로 다른 노드가 도선으로 합쳐졌습니다. 저항이나 커패시터가 우회되는 경로를 살펴보세요.",
      0,
    );
  for (const p of s.parts) {
    if (
      ["resistor", "capacitor", "led"].includes(p.kind) &&
      node(p.a) === node(p.b)
    )
      add(
        "same-node",
        `${labels[p.kind]}의 두 다리가 같은 노드입니다. 양단 전압이 같아져 의도한 소자로 동작하지 않습니다.`,
        1,
      );
    if (
      p.kind === "led" &&
      on(p.a, "ground") &&
      (on(p.b, "input") || on(p.b, "output"))
    )
      add(
        "incorrect-polarity",
        "LED의 A가 기준, K가 신호 쪽입니다. A/K 방향을 확인하세요. AC에서는 반주기마다 극성이 바뀌므로 이 RC 실험에는 LED를 사용하지 않습니다.",
        1,
      );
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
        `${kind === "resistor" ? "R의 입력–출력 경로" : "C의 출력–기준 경로"}가 완성되지 않았습니다. 외형의 거리보다 연결된 노드를 비교하세요.`,
        1,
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
        `${labels[kind]} 위치를 확인하세요. 첫 단자는 ${role === "input" ? "입력" : "출력"}, 두 번째 단자는 공통 기준을 관찰해야 합니다.`,
        kind === "generator" ? 2 : 3,
      );
  }
  // Rail names are labels, never voltage sources. Detect an intended ground rail with an isolated segment in use.
  if (s.nodes.ground && holeInfo(s.nodes.ground).track.endsWith("N")) {
    for (const p of s.parts)
      for (const h of [p.a, p.b])
        if (holeInfo(h).track.endsWith("N") && !on(h, "ground"))
          add(
            "power-rail",
            "이 교육 모델의 − 레일은 31–32열에서 끊겨 있습니다. 같은 색이나 기호만으로 연결되지 않습니다. 기준 노드를 강조해 실제로 이어진 구간을 확인하세요.",
            1,
          );
  }
  if (s.parts.some((p) => p.kind === "led" || p.kind === "button"))
    add(
      "unsupported-topology",
      "LED와 버튼의 배치·버튼 접점은 탐구할 수 있지만, RC 계산은 R 하나와 무극성 C 하나만 지원합니다. 추가 소자를 제거한 뒤 RC를 확인하세요.",
      1,
    );
  return issues;
}
export function simulateBoard(s: BoardState, frequency: number) {
  if (inspectBoard(s).length || !s.explanation.trim())
    throw new Error("ASSEMBLY_INCOMPLETE");
  if (!Number.isFinite(frequency) || frequency < 1 || frequency > 10000)
    throw new Error("INVALID_FREQUENCY");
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
  "노드 구분",
  "R·C 배치",
  "가상 신호원",
  "프로브 기준",
  "이유와 관찰",
];
export const hints = [
  [
    "회로도에서 끊기지 않은 선을 따라가 보세요.",
    "a–e와 f–j는 각 보드의 같은 열 번호끼리 연결됩니다. 중앙 홈은 절연됩니다.",
    "입력은 R 앞, 출력은 R과 C의 접점, 기준은 C의 반대쪽입니다. 서로 다른 세 노드를 골라 보세요.",
  ],
  [
    "두 다리가 같은 금속 스트립에 있으면 양단 전압은 어떻게 될까요?",
    "R은 두 신호 노드 사이, C는 관찰 노드와 기준 사이에 있어야 합니다.",
    "노드 강조로 R이 입력–출력, C가 출력–기준을 잇는지 확인하세요. − 레일은 중앙에서 끊겨 있습니다.",
  ],
  [
    "전압은 두 점의 차이입니다. 신호선만으로는 기준이 정해질까요?",
    "발생기의 신호와 기준을 각각 구분하세요.",
    "발생기 첫 단자는 입력, 두 번째는 C와 공유하는 기준 노드여야 합니다. 모든 연결은 가상입니다.",
  ],
  [
    "프로브의 팁과 기준 클립은 서로 다른 역할입니다.",
    "CH1은 입력, CH2는 출력을 같은 기준과 비교합니다.",
    "기준 클립을 신호 노드에 놓으면 신호를 공통 기준과 합칠 위험이 있습니다. 이 모듈은 위치만 검사하며 실제 접지를 변경하지 않습니다.",
  ],
  [
    "주파수가 올라가면 커패시터 임피던스는 어떻게 바뀔까요?",
    "출력 전압을 C 양단에서 보는 이유를 설명해 보세요.",
    "R이 직렬, C가 기준으로 이어져 주파수에 따른 분압을 만듭니다. 출력/입력 이득과 위상차를 예측해 보세요.",
  ],
];
