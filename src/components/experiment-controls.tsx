"use client";
import type { ExperimentConfig, ExperimentId } from "@/lib/experiments/types";
import type { MeterMode } from "@/lib/virtual-instruments/models";
function Range({
  name,
  value,
  min,
  max,
  step = 1,
  change,
}: {
  name: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  change: (v: number) => void;
}) {
  return (
    <label>
      {name}
      <output>{value}</output>
      <input
        type="range"
        aria-label={name}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => change(Number(e.target.value))}
      />
    </label>
  );
}
export function ExperimentControls({
  id,
  c,
  change,
}: {
  id: ExperimentId;
  c: ExperimentConfig;
  change: (patch: Partial<ExperimentConfig>) => void;
}) {
  return (
    <div className="grid two">
      <section className="card">
        <h2>회로와 신호원</h2>
        <Range
          name="실험 저항 (Ω)"
          value={c.resistance}
          min={100}
          max={10000}
          step={100}
          change={(v) => change({ resistance: v })}
        />
        {id === "rc-low-pass" ? (
          <>
            <Range
              name="커패시턴스 (nF)"
              value={c.capacitance * 1e9}
              min={10}
              max={10000}
              step={10}
              change={(v) => change({ capacitance: v * 1e-9 })}
            />
            <Range
              name="입력 주파수 (Hz)"
              value={c.frequency}
              min={10}
              max={1000}
              step={10}
              change={(v) => change({ frequency: v })}
            />
            <Range
              name="입력 Vpp (V)"
              value={c.vpp}
              min={0.1}
              max={10}
              step={0.1}
              change={(v) => change({ vpp: v })}
            />
            <Range
              name="입력 DC 오프셋 (V)"
              value={c.offset}
              min={-5}
              max={5}
              step={0.1}
              change={(v) => change({ offset: v })}
            />
            <label>
              발생기 부하 기준
              <select
                aria-label="발생기 부하 기준"
                value={c.loadReference}
                onChange={(e) =>
                  change({
                    loadReference: e.target
                      .value as ExperimentConfig["loadReference"],
                  })
                }
              >
                <option value="high-z">High-Z</option>
                <option value="50-ohm">50 Ω 기준 · 목표값 재해석</option>
              </select>
            </label>
            <label>
              소스 저항 모델
              <select
                aria-label="소스 저항 모델"
                value={c.sourceResistance}
                onChange={(e) =>
                  change({ sourceResistance: Number(e.target.value) as 0 | 50 })
                }
              >
                <option value="0">이상적 0 Ω</option>
                <option value="50">교육용 50 Ω</option>
              </select>
            </label>
            <label className="option">
              <input
                type="checkbox"
                checked={c.scopeLoading}
                onChange={(e) => change({ scopeLoading: e.target.checked })}
              />
              입출력 프로브의 유한 저항 부하 포함
            </label>
            <p className="caption">
              체크 해제는 무한 입력 저항의 이상 관찰 모델입니다. 체크 시 각
              노드에 1 MΩ × 실제 프로브 비율의 저항 부하가 추가됩니다. 소스 50
              Ω와 스코프 입력은 별개입니다.
            </p>
          </>
        ) : (
          <>
            <Range
              name="전원 설정 전압 (V)"
              value={c.voltage}
              min={0}
              max={12}
              step={0.1}
              change={(v) => change({ voltage: v })}
            />
            <Range
              name="전원 전류 제한 (A)"
              value={c.currentLimit}
              min={0}
              max={0.5}
              step={0.001}
              change={(v) => change({ currentLimit: v })}
            />
            <p className="caption">
              교육용 채널 전력 3 W 한계 초과 시 계산을 차단합니다. 실제 제조사
              보호 동작을 재현하지 않습니다.
            </p>
          </>
        )}
        <button
          type="button"
          className="button"
          aria-pressed={c.enabled}
          onClick={() => change({ enabled: !c.enabled })}
        >
          가상 출력 {c.enabled ? "ON" : "OFF"}
        </button>
      </section>
      <section className="card">
        <h2>
          {id === "rc-low-pass"
            ? "Oscilloscope · 관찰 설정"
            : "Digital Multimeter · 측정 설정"}
        </h2>
        {id === "rc-low-pass" ? (
          <>
            <label>
              실험 Volts/div
              <select
                aria-label="실험 Volts/div"
                value={c.scope.voltsDiv}
                onChange={(e) =>
                  change({
                    scope: { ...c.scope, voltsDiv: Number(e.target.value) },
                  })
                }
              >
                {[0.1, 0.2, 0.5, 1, 2, 5].map((v) => (
                  <option key={v} value={v}>
                    {v} V/div
                  </option>
                ))}
              </select>
            </label>
            <label>
              실험 Time/div
              <select
                aria-label="실험 Time/div"
                value={c.scope.timeDiv}
                onChange={(e) =>
                  change({
                    scope: { ...c.scope, timeDiv: Number(e.target.value) },
                  })
                }
              >
                {[0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01].map(
                  (v) => (
                    <option key={v} value={v}>
                      {v * 1000} ms/div
                    </option>
                  ),
                )}
              </select>
            </label>
            <Range
              name="실험 수직 위치 (div)"
              value={c.scope.verticalPosition}
              min={-4}
              max={4}
              step={0.25}
              change={(v) =>
                change({ scope: { ...c.scope, verticalPosition: v } })
              }
            />
            <Range
              name="실험 수평 위치 (ms)"
              value={c.scope.horizontalPosition * 1000}
              min={-10}
              max={10}
              step={0.5}
              change={(v) =>
                change({ scope: { ...c.scope, horizontalPosition: v / 1000 } })
              }
            />
            <label>
              실험 트리거 소스
              <select
                aria-label="실험 트리거 소스"
                value={c.trigger.source}
                onChange={(e) =>
                  change({
                    trigger: {
                      ...c.trigger,
                      source: Number(e.target.value) as 0 | 1,
                    },
                  })
                }
              >
                <option value="0">RC 입력</option>
                <option value="1">RC 출력</option>
              </select>
            </label>
            <Range
              name="실험 트리거 레벨 (V)"
              value={c.trigger.level}
              min={-10}
              max={10}
              step={0.1}
              change={(v) => change({ trigger: { ...c.trigger, level: v } })}
            />
            <label>
              실험 트리거 기울기
              <select
                aria-label="실험 트리거 기울기"
                value={c.trigger.slope}
                onChange={(e) =>
                  change({
                    trigger: {
                      ...c.trigger,
                      slope: e.target.value as "rising" | "falling",
                    },
                  })
                }
              >
                <option value="rising">상승</option>
                <option value="falling">하강</option>
              </select>
            </label>
            <label>
              실험 커플링
              <select
                aria-label="실험 커플링"
                value={c.scope.coupling}
                onChange={(e) =>
                  change({
                    scope: {
                      ...c.scope,
                      coupling: e.target.value as "AC" | "DC",
                    },
                  })
                }
              >
                <option>DC</option>
                <option>AC</option>
              </select>
            </label>
            <label>
              실제 프로브 비율
              <select
                aria-label="실제 프로브 비율"
                value={c.scope.actualProbe}
                onChange={(e) =>
                  change({
                    scope: {
                      ...c.scope,
                      actualProbe: Number(e.target.value) as 1 | 10,
                    },
                  })
                }
              >
                <option value="1">1:1</option>
                <option value="10">10:1</option>
              </select>
            </label>
            <label>
              표시 보정 비율
              <select
                aria-label="표시 보정 비율"
                value={c.scope.configuredProbe}
                onChange={(e) =>
                  change({
                    scope: {
                      ...c.scope,
                      configuredProbe: Number(e.target.value) as 1 | 10,
                    },
                  })
                }
              >
                <option value="1">1×</option>
                <option value="10">10×</option>
              </select>
            </label>
            <p className="caption">
              양 채널에 같은 프로브·표시 설정을 적용합니다. 보정 오류는 두 Vpp를
              함께 바꾸므로 출력/입력 이득에서 상쇄될 수 있습니다. 축 설정은
              전체 주기 측정값을 바꾸지 않습니다.
            </p>
          </>
        ) : (
          <>
            <label>
              실험 측정 기능
              <select
                aria-label="실험 측정 기능"
                value={c.meter.mode}
                onChange={(e) =>
                  change({
                    meter: {
                      ...c.meter,
                      mode: e.target.value as MeterMode,
                      range: "auto",
                    },
                  })
                }
              >
                <option value="DCV">DC Voltage</option>
                <option value="DCI">DC Current</option>
              </select>
            </label>
            <label>
              실험 가상 단자
              <select
                aria-label="실험 가상 단자"
                value={c.meter.terminal}
                onChange={(e) =>
                  change({
                    meter: {
                      ...c.meter,
                      terminal: e.target.value as "VΩ" | "A",
                    },
                  })
                }
              >
                <option value="VΩ">VΩ</option>
                <option value="A">A</option>
              </select>
            </label>
            <label>
              실험 측정 범위
              <select
                aria-label="실험 측정 범위"
                value={c.meter.range}
                onChange={(e) =>
                  change({
                    meter: {
                      ...c.meter,
                      range:
                        e.target.value === "auto"
                          ? "auto"
                          : Number(e.target.value),
                    },
                  })
                }
              >
                <option value="auto">Auto · 교육용</option>
                {(c.meter.mode === "DCI"
                  ? [0.001, 0.01, 0.1, 1]
                  : [1, 10, 100]
                ).map((v) => (
                  <option key={v} value={v}>
                    {v} {c.meter.mode === "DCI" ? "A" : "V"}
                  </option>
                ))}
              </select>
            </label>
            <p className="caption">
              가상 단자만 선택합니다. 실제 연결 방법은 제공하지 않습니다. DMM은
              이상적 입력·부담 전압 무시·10,000 카운트 교육용 양자화입니다.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
