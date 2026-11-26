import { canonical } from "@/lib/i18n/canonical";
import {
  measuredSignal,
  signalAt,
  signalMetrics,
  triggerTime,
  validateScope,
  type Signal,
  type ScopeChannel,
  type Trigger,
} from "../virtual-instruments/models";
export interface PhasedSignal extends Signal {
  phase: number;
}
export function acquire(
  input: PhasedSignal,
  output: PhasedSignal,
  scope: ScopeChannel,
  trigger: Trigger,
) {
  validateScope(scope);
  if (
    [input, output].some((s) => !Number.isFinite(s.phase) || s.frequency <= 0)
  )
    throw new RangeError(canonical("m0968"));
  if (trigger.source !== 0 && trigger.source !== 1)
    throw new RangeError(canonical("m0856"));
  const acquired = [input, output].map((s) => ({
    ...measuredSignal(s, scope),
    phase: s.phase,
  }));
  const selected = acquired[trigger.source];
  const t = triggerTime(selected, trigger);
  const period = 1 / selected.frequency;
  const start =
    t === null
      ? 0
      : (((t - selected.phase / (2 * Math.PI * selected.frequency)) % period) +
          period) %
        period;
  const at = (s: PhasedSignal, t: number) =>
    signalAt(s, t + s.phase / (2 * Math.PI * s.frequency));
  const points = Array.from(
    {
      length: 801,
    },
    (_, i) => {
      const div = i / 80 - 5;
      const time = start + scope.horizontalPosition + div * scope.timeDiv;
      return {
        timeMs: div * scope.timeDiv * 1000,
        input: at(acquired[0], time) / scope.voltsDiv + scope.verticalPosition,
        output: at(acquired[1], time) / scope.voltsDiv + scope.verticalPosition,
      };
    },
  );
  return {
    points,
    inputMetrics: signalMetrics(acquired[0]),
    outputMetrics: signalMetrics(acquired[1]),
    triggered: t !== null,
    center: points[400],
  };
}
