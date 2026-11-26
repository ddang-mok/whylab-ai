import { it, expect } from "vitest";
import { normalTopology, faultTopology } from "../../../tests/fixtures/circuit-topologies";
import { inspectTopology, simulateConfirmedTopology, topologySchema, importRecordSchema } from "./model";
import { conductorConnectivity } from "./connectivity";
const codes = (g: unknown) => inspectTopology(g).issues.map(i => i.code);
it("maps reviewed RC SI values/source into the existing deterministic model without manufacturing measurements", () => {
  const g = normalTopology(),
    before = JSON.stringify(g),
    c = inspectTopology(g);
  expect(c.issues).toEqual([]);
  expect(c.config).toMatchObject({
    resistance: 1000,
    capacitance: 1e-6,
    frequency: 100,
    vpp: 2,
    offset: 0,
    sourceResistance: 0,
    loadReference: "high-z"
  });
  expect(() => simulateConfirmedTopology(g, false)).toThrow("IMPORT_NOT_VALIDATED");
  const result = simulateConfirmedTopology(g, true);
  expect(result.theory.gain).toBeCloseTo(0.8467330159648303, 12);
  expect(result.theory.phaseDeg).toBeCloseTo(-32.14190763534206, 10);
  expect(result.acquisition.outputMetrics.vpp).toBeCloseTo(1.6934660319296606, 10);
  expect(JSON.stringify(g)).toBe(before);
  g.components[0].valueSI = 2200;
  g.components[1].valueSI = 2e-6;
  expect(inspectTopology(g).config).toMatchObject({
    resistance: 2200,
    capacitance: 2e-6
  });
});
it("detects confirmed W1 output-GND connectivity, same-node C, and forbids a normal RC result", () => {
  const g = faultTopology();
  expect(codes(g)).toEqual(expect.arrayContaining(["short", "same"]));
  expect(inspectTopology(g).config).toBeNull();
  expect(() => simulateConfirmedTopology(g, true)).toThrow();
  g.components = g.components.filter(c => c.id !== "W1");
  expect(codes(g)).toEqual([]);
});
it("validates electrical paths rather than role names and merges only explicit wires", () => {
  const g = normalTopology();
  g.components[0].b = "GND";
  expect(codes(g)).toContain("open");
  const net = conductorConnectivity(["a", "b", "c"], [["b", "c"]]);
  expect(net("a")).not.toBe(net("b"));
  expect(net("b")).toBe(net("c"));
  expect(() => net("unknown")).toThrow("UNKNOWN_NODE");
  const reverse = normalTopology();
  reverse.components[2].a = "GND";
  reverse.components[2].b = "Vin";
  expect(codes(reverse)).toContain("reference");
});
it.each(["missing-value", "missing-source", "ambiguous-crossing", "uncertain-junction", "unsupported", "invalid-reference", "range", "duplicate-id", "unknown-terminal", "extra-net", "square"])("blocks %s without silently inventing defaults", kind => {
  const g = normalTopology();
  if (kind === "missing-value") g.components[0].valueSI = null;
  if (kind === "missing-source") g.components[2].source!.resistanceOhm = null;
  if (kind === "ambiguous-crossing") g.ambiguities.push({
    id: "X1",
    kind: "crossing",
    description: "Crossing without clear junction",
    resolved: false
  });
  if (kind === "uncertain-junction") g.nodes[1].evidence = "uncertain";
  if (kind === "unsupported") g.components[0].kind = "led";
  if (kind === "invalid-reference") g.roles.ground = null;
  if (kind === "range") g.components[0].valueSI = 1;
  if (kind === "duplicate-id") g.nodes[1].id = "Vin";
  if (kind === "unknown-terminal") g.components[0].a = "Absent";
  if (kind === "extra-net") g.nodes.push({
    id: "Extra",
    label: "",
    uncertain: false,
    evidence: "wire"
  });
  if (kind === "square") g.components[2].source!.waveform = "square";
  expect(inspectTopology(g).config).toBeNull();
  expect(() => simulateConfirmedTopology(g, true)).toThrow();
});
it("allows documented resolution of an ambiguity while rejecting injected extra fields and malformed drafts", () => {
  const g = normalTopology();
  g.ambiguities = [{
    id: "X1",
    kind: "junction",
    description: "Check dot",
    resolved: false
  }];
  expect(codes(g)).toContain("uncertain");
  g.ambiguities[0].resolved = true;
  expect(codes(g)).toEqual([]);
  expect(topologySchema.safeParse({
    ...g,
    measurements: [999]
  }).success).toBe(false);
  expect(importRecordSchema.safeParse({
    version: 1,
    graph: g
  }).success).toBe(false);
});

it("transfers nondefault frequency, amplitude, offset and source/load reference into the same physical model", () => {
  const g = normalTopology();
  g.components[0].valueSI = 2200;
  g.components[1].valueSI = 2e-6;
  g.components[2].source = {waveform:"sine",frequencyHz:375,vpp:1.2,offsetV:0.3,resistanceOhm:50,loadReference:"50-ohm"};
  expect(inspectTopology(g).config).toMatchObject({resistance:2200,capacitance:2e-6,frequency:375,vpp:1.2,offset:0.3,sourceResistance:50,loadReference:"50-ohm"});
  const result=simulateConfirmedTopology(g,true);
  const omega=2*Math.PI*375;
  // Ideal unloaded Thevenin network, including the explicit 2× 50 Ω reference factor.
  expect(result.acquisition.outputMetrics.vpp).toBeCloseTo(2.4/Math.sqrt(1+(omega*2250*2e-6)**2),10);
  expect(result.physical.output.offset).toBeCloseTo(0.6,12);
});
