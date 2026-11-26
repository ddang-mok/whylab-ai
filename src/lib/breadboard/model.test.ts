import { describe, it, expect } from "vitest";
import {
  connectivity,
  strip,
  holes,
  emptyBoard,
  inspectBoard,
  simulateBoard,
  decodeBoard,
  type Part,
  type BoardState,
} from "./model";
const id = (i: number) =>
  `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
export function assembled(): BoardState {
  const s = emptyBoard();
  s.nodes = { input: "A.a5", output: "A.a12", ground: "A.BN5" };
  s.step = 4;
  s.explanation =
    "R이 직렬이고 C는 출력과 기준 사이이며 고주파에서 출력이 감소한다.";
  s.parts = (
    [
      ["resistor", "A.b5", "A.a12"],
      ["capacitor", "A.b12", "A.BN1"],
      ["generator", "A.c5", "A.BN2"],
      ["probe-input", "A.d5", "A.BN3"],
      ["probe-output", "A.c12", "A.BN4"],
    ] as const
  ).map(([kind, a, b], i) => ({ id: id(i), kind, a, b, closed: false }));
  return s;
}
const wire = (a: string, b: string): Part => ({
  id: id(99),
  kind: "wire",
  a,
  b,
  closed: false,
});
describe("photo-inspired dual breadboard topology", () => {
  it("has two isolated 63-column boards with five-hole strips and explicit split rails", () => {
    expect(holes).toHaveLength(1764);
    expect(strip("A.a5")).toBe(strip("A.e5"));
    expect(strip("A.e5")).not.toBe(strip("A.f5"));
    expect(strip("A.a5")).not.toBe(strip("A.a6"));
    expect(strip("A.a5")).not.toBe(strip("B.a5"));
    expect(strip("A.BN1")).toBe(strip("A.BN31"));
    expect(strip("A.BN31")).not.toBe(strip("A.BN32"));
    expect(strip("A.TN1")).not.toBe(strip("A.BN1"));
    expect(() => strip("A.a64")).toThrow();
  });
  it("merges only ideal wires and closed SPST contacts, including cross-board bridges", () => {
    const s = assembled();
    expect(connectivity(s.parts)("A.a5")).not.toBe(
      connectivity(s.parts)("A.a12"),
    );
    const button = { ...wire("A.e5", "B.e8"), kind: "button" as const };
    expect(connectivity([button])("A.a5")).not.toBe(
      connectivity([button])("B.a8"),
    );
    expect(connectivity([{ ...button, closed: true }])("A.a5")).toBe(
      connectivity([{ ...button, closed: true }])("B.a8"),
    );
  });
  it("validates an electrically complete assembly and computes exact cutoff behavior", () => {
    const s = assembled();
    expect(inspectBoard(s)).toEqual([]);
    const r = simulateBoard(s, 1 / (2 * Math.PI * 0.001));
    expect(r.gain).toBeCloseTo(1 / Math.SQRT2, 12);
    expect(r.phaseDeg).toBeCloseTo(-45, 12);
    expect(r.tau).toBe(0.001);
    expect(() => simulateBoard(s, NaN)).toThrow();
    expect(() => simulateBoard({ ...s, explanation: "" }, 100)).toThrow();
  });
  it("detects same-node placement, open circuits, bypass shorts and incorrect rail assumptions", () => {
    const s = assembled();
    expect(
      inspectBoard({
        ...s,
        parts: s.parts.map((p, i) => (i === 0 ? { ...p, b: "A.e5" } : p)),
      }).map((i) => i.code),
    ).toContain("same-node");
    expect(
      inspectBoard({
        ...s,
        parts: s.parts.filter((p) => p.kind !== "capacitor"),
      }).map((i) => i.code),
    ).toContain("open-circuit");
    expect(
      inspectBoard({ ...s, parts: [...s.parts, wire("A.e5", "A.e12")] }).map(
        (i) => i.code,
      ),
    ).toContain("short-circuit");
    const split = {
      ...s,
      parts: s.parts.map((p) =>
        p.kind === "capacitor" ? { ...p, b: "A.BN40" } : p,
      ),
    };
    expect(inspectBoard(split).map((i) => i.code)).toContain("power-rail");
    expect(
      inspectBoard({
        ...split,
        parts: [...split.parts, wire("A.BN10", "A.BN50")],
      }),
    ).toEqual([]);
  });
  it("detects reversed source/probe references, LED polarity and unsupported added branches", () => {
    const s = assembled();
    expect(
      inspectBoard({
        ...s,
        parts: s.parts.map((p) =>
          p.kind === "probe-output" ? { ...p, a: p.b, b: p.a } : p,
        ),
      }).map((i) => i.code),
    ).toContain("probe-reference");
    expect(
      inspectBoard({
        ...s,
        parts: s.parts.map((p) =>
          p.kind === "generator" ? { ...p, a: p.b, b: p.a } : p,
        ),
      }).map((i) => i.code),
    ).toContain("source-reference");
    const led = { ...wire("A.BN8", "A.e5"), kind: "led" as const };
    expect(
      inspectBoard({ ...s, parts: [...s.parts, led] }).map((i) => i.code),
    ).toEqual(
      expect.arrayContaining(["incorrect-polarity", "unsupported-topology"]),
    );
    expect(() =>
      simulateBoard({ ...s, parts: [...s.parts, led] }, 100),
    ).toThrow();
  });
  it("restores validated progress and rejects malformed or occupied-hole records", () => {
    const s = assembled();
    expect(decodeBoard(JSON.stringify(s))).toEqual(s);
    for (const raw of [
      "{",
      JSON.stringify({ ...s, version: 2 }),
      JSON.stringify({ ...s, parts: [...s.parts, wire("A.b5", "B.a1")] }),
    ])
      expect(decodeBoard(raw)).toEqual(emptyBoard());
  });
});

it("diagnostics identify existing hole anchors for eight assembly cases without changing connectivity", () => {
  const correct = assembled();
  expect(inspectBoard(correct)).toEqual([]);
  const cases: [BoardState, string][] = [
    [{...correct,parts:correct.parts.map(p=>p.kind==="resistor"?{...p,b:"A.e5"}:p)},"same-node"],
    [{...correct,parts:correct.parts.filter(p=>p.kind!=="capacitor")},"open-circuit"],
    [{...correct,parts:[...correct.parts,wire("A.e5","A.e12")]},"short-circuit"],
    [{...correct,nodes:{...correct.nodes,ground:"B.BN1"}},"source-reference"],
    [{...correct,parts:correct.parts.map(p=>p.kind==="capacitor"?{...p,b:"A.BN40"}:p)},"power-rail"],
    [{...correct,nodes:{...correct.nodes,input:"A.a12",output:"A.a5"}},"open-circuit"],
    [{...correct,parts:correct.parts.map(p=>p.kind==="probe-output"?{...p,a:"A.e5"}:p)},"probe-reference"],
  ];
  for(const [state,code] of cases) {
    const original=JSON.stringify(state);
    const issue=inspectBoard(state).find(v=>v.code===code)!;
    expect(issue).toBeDefined();
    expect(issue.relatedHoles.length).toBeGreaterThan(0);
    expect(issue.relatedHoles.every(h=>holes.includes(h))).toBe(true);
    expect(JSON.stringify(state)).toBe(original);
    expect(()=>simulateBoard(state,100)).toThrow("ASSEMBLY_INCOMPLETE");
  }
});

it("accepts an electrically equivalent input on a minus-labelled rail without treating its marking as a voltage source", () => {
  const original = assembled();
  const relocated: BoardState = {
    ...original,
    nodes: {...original.nodes, input:"A.TN5"},
    parts:original.parts.map(p => ({...p,a:p.kind==="resistor"?"A.TN6":p.kind==="generator"?"A.TN7":p.kind==="probe-input"?"A.TN8":p.a})),
  };
  expect(inspectBoard(relocated)).toEqual([]);
  expect(simulateBoard(relocated,100)).toEqual(simulateBoard(original,100));
});

it("rejects the manually mapped Schematic 02 W1 output-to-ground bypass without emitting a normal RC result", () => {
  const normal = assembled();
  const snapshot = JSON.stringify(normal);
  const fault: BoardState = {
    ...normal,
    parts: [...normal.parts, wire("A.e12", "A.BN6")],
  };
  const net = connectivity(fault.parts);
  expect(net(normal.nodes.output!)).toBe(net(normal.nodes.ground!));
  expect(net(normal.nodes.input!)).not.toBe(net(normal.nodes.ground!));
  const capacitor = fault.parts.find(p => p.kind === "capacitor")!;
  expect(net(capacitor.a)).toBe(net(capacitor.b));
  expect(inspectBoard(fault).map(issue => issue.code)).toEqual(
    expect.arrayContaining(["short-circuit", "same-node"]),
  );
  expect(() => simulateBoard(fault, 100)).toThrow("ASSEMBLY_INCOMPLETE");
  expect(JSON.stringify(normal)).toBe(snapshot);
  const repaired = {...fault, parts:fault.parts.filter(p => p.kind !== "wire")};
  expect(inspectBoard(repaired)).toEqual([]);
  expect(simulateBoard(repaired,100)).toEqual(simulateBoard(normal,100));
});
