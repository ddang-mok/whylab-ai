import { canonical } from "./canonical";
export const ko = {
  brand: "WhyLab AI",
  tagline: "Don't Just Measure. Understand Why.",
  steps: [
    canonical("m1322"),
    canonical("g0009"),
    canonical("m1329"),
    canonical("m1331"),
    canonical("m0716"),
  ],
  instruments: [
    "DC Power Supply",
    "Oscilloscope",
    "Digital Multimeter",
    "Function Generator",
  ],
} as const;
