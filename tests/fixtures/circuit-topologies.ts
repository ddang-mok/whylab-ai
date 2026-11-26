import type { Topology } from "../../src/lib/circuit-import/model";
/** Manual reviewer reconstructions, NOT executed AI recognition outputs. */
export const normalTopology = (): Topology => ({
  version: 1,
  nodes: ["Vin", "Vout", "GND"].map(id => ({
    id,
    label: id,
    evidence: "junction-dot",
    uncertain: false
  })),
  components: [{
    id: "R1",
    kind: "resistor",
    a: "Vin",
    b: "Vout",
    valueSI: 1000,
    source: null,
    uncertain: false
  }, {
    id: "C1",
    kind: "capacitor",
    a: "Vout",
    b: "GND",
    valueSI: 1e-6,
    source: null,
    uncertain: false
  }, {
    id: "FG1",
    kind: "source",
    a: "Vin",
    b: "GND",
    valueSI: null,
    source: {
      waveform: "sine",
      frequencyHz: 100,
      vpp: 2,
      offsetV: 0,
      resistanceOhm: 0,
      loadReference: "high-z"
    },
    uncertain: false
  }],
  roles: {
    input: "Vin",
    output: "Vout",
    ground: "GND"
  },
  ambiguities: []
});
export const faultTopology = (): Topology => {
  const g = normalTopology();
  g.components.push({
    id: "W1",
    kind: "wire",
    a: "Vout",
    b: "GND",
    valueSI: null,
    source: null,
    uncertain: false
  });
  return g;
};
