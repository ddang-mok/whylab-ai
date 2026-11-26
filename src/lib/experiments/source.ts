import { generatorSource } from "../virtual-instruments/models";
import type { ExperimentConfig } from "./types";
export function experimentSource(c: ExperimentConfig) {
  return generatorSource({
    shape: "sine",
    frequency: c.frequency,
    vpp: c.vpp,
    offset: c.offset,
    enabled: c.enabled,
    loadReference: c.loadReference,
  });
}
