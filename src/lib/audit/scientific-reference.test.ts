import { it, expect } from "vitest";
import { rcTransfer } from "../experiments/circuits";
import { defaultConfig, runRC, runDC } from "../experiments/run";
import { signalAt, signalMetrics, generatorSignals, defaultGenerators, defaultScope, measuredSignal } from "../virtual-instruments/models";

// Independent real-valued linear solver for nodal KCL, not the production transfer formula.
function solve(matrix: number[][], rhs: number[]) {
  const a = matrix.map((row, i) => [...row, rhs[i]]);
  for (let column = 0; column < rhs.length; column++) {
    const pivot = a.slice(column).reduce((best, row, offset) => Math.abs(row[column]) > Math.abs(a[best][column]) ? column + offset : best, column);
    [a[column], a[pivot]] = [a[pivot], a[column]];
    const divisor = a[column][column];
    expect(Math.abs(divisor)).toBeGreaterThan(1e-15);
    a[column] = a[column].map(value => value / divisor);
    for (let row = 0; row < rhs.length; row++) if (row !== column) {
      const factor = a[row][column];
      a[row] = a[row].map((value, i) => value - factor * a[column][i]);
    }
  }
  return a.map(row => row.at(-1)!);
}
it.each([
  [15.915494309189535, .9950371902099892, -5.710593137499643],
  [159.15494309189535, .7071067811865476, -45],
  [1591.5494309189535, .09950371902099892, -84.28940686250036],
])("matches independent tabulated unloaded RC reference at %s Hz", (frequency, gain, phase) => {
  const h = rcTransfer(1000, 1e-6, frequency);
  expect(h.idealGain).toBeCloseTo(gain, 12);
  expect(h.idealPhase * 180 / Math.PI).toBeCloseTo(phase, 10);
});
it("matches a separately solved four-real-variable nodal network over component/source/probe loads", () => {
  for(const r of [100,2200,10000]) for(const c of [1e-8,470e-9,1e-5]) for(const f of [10,159.15494309189535,1000]) for(const probe of [1e6,1e7]) {
    const g = 1/r, gs=1/50, gi=1/probe, go=1/1e6, susceptance=2*Math.PI*f*c;
    const [ir,ii,or,oi] = solve([
      [gs+gi+g,0,-g,0], [0,gs+gi+g,0,-g],
      [-g,0,g+go,-susceptance], [0,-g,susceptance,g+go],
    ],[gs,0,0,0]);
    const actual=rcTransfer(r,c,f,50,probe,1e6);
    expect(actual.input.re).toBeCloseTo(ir,11); expect(actual.input.im).toBeCloseTo(ii,11);
    expect(actual.output.re).toBeCloseTo(or,11); expect(actual.output.im).toBeCloseTo(oi,11);
  }
});
it("validates cutoff dB and compares analytical RMS/mean against independent temporal integration", () => {
  expect(20*Math.log10(rcTransfer(1000,1e-6,159.15494309189535).idealGain)).toBeCloseTo(-3.010299956639812,10);
  for(const shape of ["sine","square"] as const) {
    const signal={shape,frequency:125,peak:2,offset:.75};
    const samples=Array.from({length:20000},(_,i)=>signalAt(signal,(i+.5)/(20000*125)));
    const mean=samples.reduce((s,v)=>s+v,0)/samples.length;
    const rms=Math.sqrt(samples.reduce((s,v)=>s+v*v,0)/samples.length);
    expect(signalMetrics(signal).mean).toBeCloseTo(mean,10);
    expect(signalMetrics(signal).vrms).toBeCloseTo(rms,10);
    expect(signalMetrics(signal).period).toBe(.008);
    expect(signalMetrics(signal).vpp).toBe(4);
  }
});
it("keeps display, trigger, probe correction and ideal AC coupling out of underlying RC physics", () => {
  const config=defaultConfig(), baseline=runRC(config);
  for(const patch of [{voltsDiv:5}, {timeDiv:.01}, {configuredProbe:10 as const}, {coupling:"AC" as const}]) {
    const altered=runRC({...config,scope:{...config.scope,...patch}});
    expect(altered.physical).toEqual(baseline.physical);
  }
  expect(runRC({...config,trigger:{source:1,level:9,slope:"falling"}}).physical).toEqual(baseline.physical);
  expect(measuredSignal({shape:"sine",frequency:100,peak:2,offset:3},{...defaultScope,coupling:"AC"}).offset).toBe(0);
});
it("separates zero-signal observability from unsupported zero source setpoint and verifies DC power", () => {
  const off=runRC({...defaultConfig(),enabled:false});
  expect(off.acquisition.outputMetrics).toMatchObject({vpp:0,vrms:0,frequency:null,period:null});
  expect(off.observedGain).toBeNull(); expect(off.observedPhaseDeg).toBeNull();
  // The UI teaching source deliberately starts at 0.1 Vpp. Zero is tested as invalid,
  // not silently substituted with a fabricated nonzero waveform.
  expect(()=>runRC({...defaultConfig(),vpp:0})).toThrow();
  for(const [limit,voltage,current,state] of [[.05,5,.005,"CV"],[.002,2,.002,"CC"]] as const) {
    const r=runDC({...defaultConfig(),currentLimit:limit});
    expect(r.physical).toMatchObject({voltage,current,state});
    expect(r.physical.power).toBeCloseTo(voltage*current,14);
  }
});
it("checks Thevenin load reference independently from the 1 MOhm scope input policy", () => {
  const setup={...defaultGenerators[0],offset:0,loadOhm:1000};
  const high=generatorSignals(setup,1), fifty=generatorSignals({...setup,loadReference:"50-ohm"},1);
  const expected=1/(1+50/1000+50/1e6);
  expect(high.loaded.peak).toBeCloseTo(expected,13);
  expect(fifty.loaded.peak).toBeCloseTo(expected*2,13);
  expect(high.effectiveLoad).toBeCloseTo(999.000999000999,10);
});
