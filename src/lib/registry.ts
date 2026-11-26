import { canonical } from "@/lib/i18n/canonical";
import type {
  LabModule,
  InstrumentDefinition,
  ExperimentDefinition,
} from "./domain";
export const moduleRegistry: readonly LabModule[] = [
  {id:"my-lab-memory",subject:"electrical",title:canonical("mem_title"),href:"/memory"},
  {
    id: "electrical-safety",
    subject: "electrical",
    title: canonical("m0712"),
    href: "/safety",
  },
  {
    id: "electrical-instruments",
    subject: "electrical",
    title: canonical("m0714"),
    href: "/instruments",
  },
  {
    id: "dc-resistor",
    subject: "electrical",
    title: canonical("m0715"),
    href: "/lab",
  },
  {
    id: "breadboard-tutor",
    subject: "electrical",
    title: "Breadboard Tutor",
    href: "/lab/breadboard",
  },
  {
    id: "prelab-preview",
    subject: "electrical",
    title: "Pre-Lab Preview",
    href: "/prelab",
  },
];
export const instruments: readonly InstrumentDefinition[] = [
  {
    id: "dc-power-supply",
    name: "DC Power Supply",
    principle: canonical("m1381"),
    quantity: canonical("m1382"),
  },
  {
    id: "oscilloscope",
    name: "Oscilloscope",
    principle: canonical("m1383"),
    quantity: canonical("m1384"),
  },
  {
    id: "digital-multimeter",
    name: "Digital Multimeter",
    principle: canonical("m1385"),
    quantity: canonical("m1386"),
  },
  {
    id: "function-generator",
    name: "Function Generator",
    principle: canonical("m1387"),
    quantity: canonical("m1388"),
  },
];
export { safetyLessons } from "./safety";
export const dcExperiment: ExperimentDefinition = {
  id: "ideal-dc",
  title: canonical("m1389"),
  assumptions: [canonical("m1390"), canonical("m1391"), canonical("m1392")],
};
