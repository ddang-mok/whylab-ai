"use client";
import {
  InstrumentGuide,
  EngineeringTerms,
  controlHelp,
} from "./instrument-guide";
import { useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import { instruments } from "@/lib/registry";
import {
  teachingProfile,
  hardwareReadiness,
  supplyReadings,
  generatorSignals,
  signalMetrics,
  signalAt,
  scopeView,
  meterReading,
  defaultSupplies,
  defaultGenerators,
  defaultScope,
  type ScopeChannel,
  type Trigger,
  type MeterSettings,
  type Signal,
  type MeterMode,
} from "@/lib/virtual-instruments/models";
function Parameter({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label>
      {label}
      <output>{value}</output>
      {controlHelp[label] && (
        <small className="control-help">{controlHelp[label]}</small>
      )}
      <input
        aria-label={label}
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
function Capture<T>({
  compute,
  children,
}: {
  compute: () => T;
  children: (v: T) => React.ReactNode;
}) {
  try {
    return children(compute());
  } catch (error) {
    return (
      <p role="alert" aria-label="시뮬레이션 오류" className="notice">
        {error instanceof Error ? error.message : "모델 계산 불가"}. 설정을 허용
        범위로 수정하세요. 이전 결과를 현재 측정값으로 표시하지 않습니다.
      </p>
    );
  }
}
function Metrics({ metrics }: { metrics: ReturnType<typeof signalMetrics> }) {
  return (
    <dl className="virtual-metrics">
      <div>
        <dt>시뮬레이션 Vpp</dt>
        <dd data-testid="vpp">{metrics.vpp.toFixed(4)} V</dd>
      </div>
      <div>
        <dt>시뮬레이션 Vrms · DC 포함</dt>
        <dd data-testid="vrms">{metrics.vrms.toFixed(4)} V</dd>
      </div>
      <div>
        <dt>시뮬레이션 평균</dt>
        <dd data-testid="mean">{metrics.mean.toFixed(4)} V</dd>
      </div>
      <div>
        <dt>주파수</dt>
        <dd>
          {metrics.frequency === null
            ? "주기 성분 없음"
            : `${metrics.frequency} Hz`}
        </dd>
      </div>
      <div>
        <dt>주기</dt>
        <dd>
          {metrics.period === null
            ? "해당 없음"
            : `${(metrics.period * 1000).toFixed(3)} ms`}
        </dd>
      </div>
    </dl>
  );
}
function Plot({
  points,
  label,
}: {
  points: { timeMs: number; input: number; output: number }[];
  label: string;
}) {
  return (
    <>
      <div className="virtual-plot" role="img" aria-label={label}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" />
            <XAxis
              type="number"
              dataKey="timeMs"
              domain={["dataMin", "dataMax"]}
              tickFormatter={(n) => Number(n).toFixed(1)}
              unit="ms"
              tick={{ fontSize: 10, fill: "var(--muted)" }}
            />
            <YAxis
              type="number"
              domain={[-4, 4]}
              allowDataOverflow
              unit="div"
              ticks={[-4, -2, 0, 2, 4]}
              tick={{ fontSize: 10, fill: "var(--muted)" }}
            />
            <Line
              dataKey="input"
              stroke="#9470bd"
              dot={false}
              strokeWidth={1.5}
              isAnimationActive={false}
            />
            <Line
              dataKey="output"
              stroke="var(--accent)"
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="caption">
        보라색: 신호원 무부하 입력 · 녹색: 부하/측정 모델 출력 · 모두 시뮬레이션
      </p>
    </>
  );
}
export function VirtualInstruments() {
  const [tab, setTab] = useState("dc-power-supply");
  const [supplies, setSupplies] = useState(defaultSupplies);
  const [supplyChannel, setSupplyChannel] = useState<0 | 1>(0);
  const [generators, setGenerators] = useState(defaultGenerators);
  const [generatorChannel, setGeneratorChannel] = useState<0 | 1>(0);
  const [scopes, setScopes] = useState<ScopeChannel[]>([
    { ...defaultScope },
    { ...defaultScope },
  ]);
  const [scopeChannel, setScopeChannel] = useState<0 | 1>(0);
  const [trigger, setTrigger] = useState<Trigger>({
    source: 0,
    level: 1,
    slope: "rising",
  });
  const [meter, setMeter] = useState<MeterSettings>({
    mode: "DCV",
    terminal: "VΩ",
    range: "auto",
    wires: 2,
    leadOhm: 1,
    energized: false,
  });
  const [meterSource, setMeterSource] = useState("generator-1");
  const [resistor, setResistor] = useState(1000);
  const supply = supplies[supplyChannel];
  const generator = generators[generatorChannel];
  const scope = scopes[scopeChannel];
  const updateSupply = (patch: Partial<typeof supply>) =>
    setSupplies((s) =>
      s.map((c, i) => (i === supplyChannel ? { ...c, ...patch } : c)),
    );
  const updateGenerator = (patch: Partial<typeof generator>) =>
    setGenerators((s) =>
      s.map((c, i) => (i === generatorChannel ? { ...c, ...patch } : c)),
    );
  const updateScope = (patch: Partial<ScopeChannel>) =>
    setScopes((s) =>
      s.map((c, i) => (i === scopeChannel ? { ...c, ...patch } : c)),
    );
  const readiness = hardwareReadiness(tab);
  function meterInput() {
    if (meterSource === "resistor")
      return {
        signal: { shape: "sine", frequency: 0, peak: 0, offset: 0 } as Signal,
        resistance: resistor,
        energized: meter.energized,
      };
    const i = meterSource.endsWith("1") ? 0 : 1;
    if (meterSource.startsWith("supply")) {
      const r = supplyReadings(supplies)[i];
      return {
        signal: {
          shape: "sine",
          frequency: 0,
          peak: 0,
          offset: r.voltage,
        } as Signal,
        resistance: supplies[i].loadOhm,
        energized: meter.energized || supplies[i].enabled,
      };
    }
    return {
      signal: generatorSignals(generators[i], scopes[i].actualProbe).loaded,
      resistance: generators[i].loadOhm,
      energized: meter.energized || generators[i].enabled,
    };
  }
  return (
    <>
      <div className="page-label">
        VIRTUAL INSTRUMENT BENCH / TEACHING PROFILE
      </div>
      <h1>설정을 바꾸고, 이유를 관찰하세요.</h1>
      <div className="notice">
        <strong>교육용 모델 · 모든 값은 시뮬레이션입니다.</strong>
        <p>
          실제 장비 재현은 공식 검증 대기로 제공하지 않습니다. 현재 계측기 관련{" "}
          {readiness.missing.length}개 항목 미확인. 아래 숫자·채널·범위는 교육용
          가정이며 제조사 정격이 아닙니다.
        </p>
        <Link className="text-link" href="/references">
          검증 상태와 출처 →
        </Link>{" "}
        ·{" "}
        <Link className="text-link" href="/safety/prelab">
          실험 전 학습 체크리스트 →
        </Link>
      </div>
      <EngineeringTerms />
      <nav className="scenario-tabs" aria-label="가상 계측기">
        {instruments.map((i) => (
          <button
            key={i.id}
            aria-pressed={tab === i.id}
            onClick={() => setTab(i.id)}
          >
            {i.name}
          </button>
        ))}
      </nav>
      {tab === "dc-power-supply" && (
        <section aria-label="DC Power Supply 패널">
          <h2>DC Power Supply</h2>
          <InstrumentGuide
            id="dc-power-supply"
            settings={`CH${supplyChannel + 1} · ${supply.voltage} V · 제한 ${supply.currentLimit} A · ${supply.enabled ? "출력 ON" : "출력 OFF"}`}
          />
          <div className="lab-grid instrument-layout">
            <div className="card instrument-settings">
              <h3>1. 설정해 보기</h3>
              <label>
                전원 채널
                <select
                  aria-label="전원 채널"
                  value={supplyChannel}
                  onChange={(e) =>
                    setSupplyChannel(Number(e.target.value) as 0 | 1)
                  }
                >
                  <option value="0">가상 CH1</option>
                  <option value="1">가상 CH2</option>
                </select>
              </label>
              <Parameter
                label="설정 전압 (V)"
                value={supply.voltage}
                min={0}
                max={12}
                step={0.1}
                onChange={(v) => updateSupply({ voltage: v })}
              />
              <Parameter
                label="전류 제한 (A)"
                value={supply.currentLimit}
                min={0}
                max={0.5}
                step={0.001}
                onChange={(v) => updateSupply({ currentLimit: v })}
              />
              <Parameter
                label="가상 부하 (Ω)"
                value={supply.loadOhm}
                min={1}
                max={5000}
                onChange={(v) => updateSupply({ loadOhm: v })}
              />
              <button
                className="button"
                aria-pressed={supply.enabled}
                onClick={() => updateSupply({ enabled: !supply.enabled })}
              >
                전원 출력 {supply.enabled ? "ON" : "OFF"}
              </button>
            </div>
            <div className="card instrument-reading">
              <h3>2. 시뮬레이션 관찰</h3>
              <Capture compute={() => supplyReadings(supplies)}>
                {(r) => (
                  <>
                    <span className="eyebrow">
                      SIMULATED READBACK / CH{supplyChannel + 1}
                    </span>
                    <dl className="virtual-metrics">
                      <div>
                        <dt>실제 출력 모사 전압</dt>
                        <dd data-testid="supply-voltage">
                          {r[supplyChannel].voltage.toFixed(4)} V
                        </dd>
                      </div>
                      <div>
                        <dt>실제 출력 모사 전류</dt>
                        <dd data-testid="supply-current">
                          {r[supplyChannel].current.toFixed(6)} A
                        </dd>
                      </div>
                      <div>
                        <dt>동작 상태</dt>
                        <dd data-testid="supply-state">
                          {r[supplyChannel].state}
                        </dd>
                      </div>
                      <div>
                        <dt>합계 출력 전력</dt>
                        <dd>
                          {r.reduce((a, b) => a + b.power, 0).toFixed(4)} W
                        </dd>
                      </div>
                    </dl>
                    <p>
                      부하가 요구하는 V/R이 전류 제한을 넘으면 CC 영역에서 V =
                      I_limit × R로 낮아집니다. 출력 OFF는 이 이상 모델에서
                      0으로 처리합니다.
                    </p>
                  </>
                )}
              </Capture>
              <details className="model-details">
                <summary>모델 가정·자세한 설명</summary>
                <p className="caption">
                  교육용 채널 2개 · 0–12 V · 0–0.5 A · 채널별 3 W / 합계 4 W
                  초과 시 계산 차단. 실제 하드웨어 보호 응답이 아닙니다. 이상적
                  저항·정상상태만 계산하며 출력 기준점·보호·온도·과도 응답은
                  재현하지 않습니다.
                </p>
              </details>
            </div>
          </div>
        </section>
      )}
      {tab === "function-generator" && (
        <section aria-label="Function Generator 패널">
          <h2>Function Generator</h2>
          <InstrumentGuide
            id="function-generator"
            settings={`CH${generatorChannel + 1} · ${generator.frequency} Hz · ${generator.vpp} Vpp · ${generator.enabled ? "출력 ON" : "출력 OFF"}`}
          />
          <div className="lab-grid instrument-layout">
            <div className="card instrument-settings">
              <h3>1. 설정해 보기</h3>
              <label>
                발생기 채널
                <select
                  aria-label="발생기 채널"
                  value={generatorChannel}
                  onChange={(e) =>
                    setGeneratorChannel(Number(e.target.value) as 0 | 1)
                  }
                >
                  <option value="0">가상 CH1</option>
                  <option value="1">가상 CH2</option>
                </select>
              </label>
              <fieldset className="settings-group">
                <legend>파형 만들기</legend>
                <label>
                  파형
                  <select
                    aria-label="파형"
                    value={generator.shape}
                    onChange={(e) =>
                      updateGenerator({
                        shape: e.target.value as "sine" | "square",
                      })
                    }
                  >
                    <option value="sine">Sine</option>
                    <option value="square">Square · 이상적 50% 듀티</option>
                  </select>
                </label>
                <Parameter
                  label="발생 주파수 (Hz)"
                  value={generator.frequency}
                  min={10}
                  max={1000}
                  step={10}
                  onChange={(v) => updateGenerator({ frequency: v })}
                />
                <Parameter
                  label="설정 Vpp (V)"
                  value={generator.vpp}
                  min={0.1}
                  max={10}
                  step={0.1}
                  onChange={(v) => updateGenerator({ vpp: v })}
                />
                <Parameter
                  label="DC 오프셋 (V)"
                  value={generator.offset}
                  min={-5}
                  max={5}
                  step={0.1}
                  onChange={(v) => updateGenerator({ offset: v })}
                />
              </fieldset>
              <fieldset className="settings-group">
                <legend>부하·출력 상태</legend>
                <label>
                  출력 부하 기준
                  <select
                    aria-label="출력 부하 기준"
                    value={generator.loadReference}
                    onChange={(e) =>
                      updateGenerator({
                        loadReference: e.target.value as "high-z" | "50-ohm",
                      })
                    }
                  >
                    <option value="high-z">High-Z 기준</option>
                    <option value="50-ohm">50 Ω 기준</option>
                  </select>
                  <small className="control-help">
                    {controlHelp["출력 부하 기준"]}
                  </small>
                </label>
                <Parameter
                  label="발생기 가상 부하 (Ω)"
                  value={generator.loadOhm}
                  min={100}
                  max={1000000}
                  step={100}
                  onChange={(v) => updateGenerator({ loadOhm: v })}
                />
                <button
                  className="button"
                  aria-pressed={generator.enabled}
                  onClick={() =>
                    updateGenerator({ enabled: !generator.enabled })
                  }
                >
                  신호 출력 {generator.enabled ? "ON" : "OFF"}
                </button>
              </fieldset>
            </div>
            <div className="card instrument-reading">
              <h3>2. 시뮬레이션 관찰</h3>
              <Capture
                compute={() =>
                  generatorSignals(
                    generator,
                    scopes[generatorChannel].actualProbe,
                  )
                }
              >
                {(s) => (
                  <>
                    <Metrics metrics={signalMetrics(s.loaded)} />
                    <Plot
                      label="발생기 시뮬레이션: 보라색 무부하·녹색 실제 부하"
                      points={Array.from({ length: 401 }, (_, i) => ({
                        timeMs: (i / (generator.frequency * 40)) * 1000,
                        input:
                          signalAt(s.source, i / (generator.frequency * 40)) /
                          2,
                        output:
                          signalAt(s.loaded, i / (generator.frequency * 40)) /
                          2,
                      }))}
                    />
                    <p>
                      미리보기 수직축: 2 V/div · 가로축은 10주기 창. 부하가
                      작아지면 소스 임피던스와의 전압 분배로 전압이 낮아집니다.
                    </p>
                  </>
                )}
              </Capture>
              <details className="model-details">
                <summary>모델 가정·자세한 설명</summary>
                <p className="caption">
                  가정: 이상적 소스 저항 50 Ω, 가상 저항 부하와 프로브 입력의
                  병렬 부하. 제조사 출력 임피던스 검증값이 아닙니다. 부하 기준을
                  바꾸면 입력한 Vpp·오프셋을 새 기준의 목표값으로 재해석하며 50
                  Ω 기준의 무부하 값은 두 배입니다. 실제 장비의 설정 유지 방식은
                  재현하지 않습니다. |offset| + Vpp/2 ≤ 5 V인 교육용 제약을
                  적용합니다.
                </p>
              </details>
              <details className="model-details">
                <summary>모델 가정·자세한 설명</summary>
                <p className="caption">
                  RMS는 사인파에서 Vpp/(2√2), 이상적 대칭 구형파에서 Vpp/2이며
                  DC 포함 RMS는 √(AC_RMS² + offset²)입니다. 유한
                  상승시간·대역폭·보호·파형별 실제 정격 제외.
                </p>
              </details>
            </div>
          </div>
        </section>
      )}
      {tab === "oscilloscope" && (
        <section aria-label="Oscilloscope 패널">
          <h2>Oscilloscope</h2>
          <InstrumentGuide
            id="oscilloscope"
            settings={`CH${scopeChannel + 1} · ${scope.voltsDiv} V/div · ${scope.timeDiv * 1000} ms/div · ${scope.coupling}`}
          />
          <div className="lab-grid instrument-layout">
            <div className="card instrument-settings">
              <h3>1. 설정해 보기</h3>
              <label>
                관찰 채널
                <select
                  aria-label="관찰 채널"
                  value={scopeChannel}
                  onChange={(e) =>
                    setScopeChannel(Number(e.target.value) as 0 | 1)
                  }
                >
                  <option value="0">발생기 CH1 관찰</option>
                  <option value="1">발생기 CH2 관찰</option>
                </select>
              </label>
              <fieldset className="settings-group">
                <legend>화면 눈금·위치</legend>
                <label>
                  Volts/div
                  <select
                    aria-label="Volts/div"
                    value={scope.voltsDiv}
                    onChange={(e) =>
                      updateScope({ voltsDiv: Number(e.target.value) })
                    }
                  >
                    {[0.1, 0.2, 0.5, 1, 2, 5].map((v) => (
                      <option key={v} value={v}>
                        {v} V/div
                      </option>
                    ))}
                  </select>
                  <small className="control-help">
                    {controlHelp["Volts/div"]}
                  </small>
                </label>
                <label>
                  Time/div
                  <select
                    aria-label="Time/div"
                    value={scope.timeDiv}
                    onChange={(e) =>
                      updateScope({ timeDiv: Number(e.target.value) })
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
                  <small className="control-help">
                    {controlHelp["Time/div"]}
                  </small>
                </label>
                <Parameter
                  label="수직 위치 (div)"
                  value={scope.verticalPosition}
                  min={-4}
                  max={4}
                  step={0.25}
                  onChange={(v) => updateScope({ verticalPosition: v })}
                />
                <Parameter
                  label="수평 위치 (ms)"
                  value={scope.horizontalPosition * 1000}
                  min={-10}
                  max={10}
                  step={0.5}
                  onChange={(v) =>
                    updateScope({ horizontalPosition: v / 1000 })
                  }
                />
              </fieldset>
              <fieldset className="settings-group">
                <legend>파형 정렬 · 트리거</legend>
                <label>
                  트리거 소스
                  <select
                    aria-label="트리거 소스"
                    value={trigger.source}
                    onChange={(e) =>
                      setTrigger((s) => ({
                        ...s,
                        source: Number(e.target.value) as 0 | 1,
                      }))
                    }
                  >
                    <option value="0">CH1</option>
                    <option value="1">CH2</option>
                  </select>
                  <small className="control-help">
                    {controlHelp["트리거 소스"]}
                  </small>
                </label>
                <Parameter
                  label="트리거 레벨 (V)"
                  value={trigger.level}
                  min={-10}
                  max={10}
                  step={0.1}
                  onChange={(v) => setTrigger((s) => ({ ...s, level: v }))}
                />
                <label>
                  트리거 기울기
                  <select
                    aria-label="트리거 기울기"
                    value={trigger.slope}
                    onChange={(e) =>
                      setTrigger((s) => ({
                        ...s,
                        slope: e.target.value as "rising" | "falling",
                      }))
                    }
                  >
                    <option value="rising">상승</option>
                    <option value="falling">하강</option>
                  </select>
                  <small className="control-help">
                    {controlHelp["트리거 기울기"]}
                  </small>
                </label>
              </fieldset>
              <fieldset className="settings-group">
                <legend>측정 해석 · 커플링과 프로브</legend>
                <label>
                  커플링
                  <select
                    aria-label="커플링"
                    value={scope.coupling}
                    onChange={(e) =>
                      updateScope({ coupling: e.target.value as "DC" | "AC" })
                    }
                  >
                    <option>DC</option>
                    <option>AC</option>
                  </select>
                  <small className="control-help">
                    {controlHelp["커플링"]}
                  </small>
                </label>
                <label>
                  가상 프로브 실제 비율
                  <select
                    aria-label="가상 프로브 실제 비율"
                    value={scope.actualProbe}
                    onChange={(e) =>
                      updateScope({
                        actualProbe: Number(e.target.value) as 1 | 10,
                      })
                    }
                  >
                    <option value="1">1:1</option>
                    <option value="10">10:1</option>
                  </select>
                  <small className="control-help">
                    {controlHelp["가상 프로브 실제 비율"]}
                  </small>
                </label>
                <label>
                  프로브 표시 보정
                  <select
                    aria-label="프로브 표시 보정"
                    value={scope.configuredProbe}
                    onChange={(e) =>
                      updateScope({
                        configuredProbe: Number(e.target.value) as 1 | 10,
                      })
                    }
                  >
                    <option value="1">1×</option>
                    <option value="10">10×</option>
                  </select>
                  <small className="control-help">
                    {controlHelp["프로브 표시 보정"]}
                  </small>
                </label>
              </fieldset>
            </div>
            <div className="card instrument-reading">
              <h3>2. 시뮬레이션 관찰</h3>
              <Capture
                compute={() =>
                  scopeView(generators, scopes, scopeChannel, trigger)
                }
              >
                {(v) => (
                  <>
                    <p data-testid="trigger-status">
                      {v.triggered
                        ? "트리거 검출"
                        : "트리거 미검출 · 교육용 자유 실행 표시"}
                    </p>
                    <Plot
                      label="오실로스코프 시뮬레이션: 보라색 신호원 무부하·녹색 측정 모델"
                      points={v.points}
                    />
                    <p data-testid="scope-center">
                      화면 중앙 측정 좌표: {v.center.output.toFixed(4)} div
                    </p>
                    <Metrics metrics={v.metrics} />
                    <p>
                      물리 부하 전압 Vpp: {v.physical.vpp.toFixed(4)} V.
                      축·위치는 화면만 바꾸며 측정값은 전체 이상 파형에서
                      계산합니다.
                    </p>
                    {v.probeMismatch && (
                      <p
                        role="status"
                        aria-label="프로브 경고"
                        className="notice"
                      >
                        프로브 실제 비율과 표시 보정 불일치: 표시·측정 전압
                        오차가 생깁니다.
                      </p>
                    )}
                  </>
                )}
              </Capture>
              <details className="model-details">
                <summary>모델 가정·자세한 설명</summary>
                <p className="caption">
                  입력 저항 1 MΩ 고정은 프로젝트 요구 제약이며 공식 검증은
                  대기입니다. 네이티브 50 Ω 입력 선택은 없습니다. 이상적 10:1
                  프로브의 팁 저항은 10 MΩ로 가정하며
                  정전용량·대역폭·보상·하드웨어 취득 오차는 제외합니다. AC
                  커플링은 DC 평균만 제거하는 이상적 연산입니다. 트리거는 선택
                  채널의 첫 이상적 교차점을 기준으로 하며 샘플링·별칭·실제
                  트리거 기능을 재현하지 않습니다.
                </p>
              </details>
            </div>
          </div>
        </section>
      )}
      {tab === "digital-multimeter" && (
        <section aria-label="Digital Multimeter 패널">
          <h2>Digital Multimeter</h2>
          <InstrumentGuide
            id="digital-multimeter"
            settings={`${meter.mode} · 단자 ${meter.terminal} · 범위 ${meter.range}`}
          />
          <div className="lab-grid instrument-layout">
            <div className="card instrument-settings">
              <h3>1. 설정해 보기</h3>
              <label>
                측정 대상
                <select
                  aria-label="측정 대상"
                  value={meterSource}
                  onChange={(e) => setMeterSource(e.target.value)}
                >
                  <option value="generator-1">발생기 CH1 부하</option>
                  <option value="generator-2">발생기 CH2 부하</option>
                  <option value="supply-1">전원 CH1 부하</option>
                  <option value="supply-2">전원 CH2 부하</option>
                  <option value="resistor">독립 수동 저항 시나리오</option>
                </select>
              </label>
              <label>
                측정 기능
                <select
                  aria-label="측정 기능"
                  value={meter.mode}
                  onChange={(e) =>
                    setMeter((s) => ({
                      ...s,
                      mode: e.target.value as MeterMode,
                      range: "auto",
                    }))
                  }
                >
                  {(["DCV", "ACV", "DCI", "ACI", "RES"] as const).map((m) => (
                    <option key={m} value={m}>
                      {
                        {
                          DCV: "DC Voltage",
                          ACV: "AC Voltage",
                          DCI: "DC Current",
                          ACI: "AC Current",
                          RES: "Resistance",
                        }[m]
                      }
                    </option>
                  ))}
                </select>
                <small className="control-help">
                  {controlHelp["측정 기능"]}
                </small>
              </label>
              <label>
                가상 단자
                <select
                  aria-label="가상 단자"
                  value={meter.terminal}
                  onChange={(e) =>
                    setMeter((s) => ({
                      ...s,
                      terminal: e.target.value as MeterSettings["terminal"],
                    }))
                  }
                >
                  <option value="VΩ">VΩ</option>
                  <option value="A">A</option>
                  <option value="4W">4W 감지 개념</option>
                </select>
                <small className="control-help">
                  {controlHelp["가상 단자"]}
                </small>
              </label>
              <label>
                측정 범위
                <select
                  aria-label="측정 범위"
                  value={meter.range}
                  onChange={(e) =>
                    setMeter((s) => ({
                      ...s,
                      range:
                        e.target.value === "auto"
                          ? "auto"
                          : Number(e.target.value),
                    }))
                  }
                >
                  <option value="auto">Auto · 교육용</option>
                  {(meter.mode === "RES"
                    ? [100, 1000, 10000, 100000]
                    : meter.mode.endsWith("I")
                      ? [0.001, 0.01, 0.1, 1]
                      : [1, 10, 100]
                  ).map((v) => (
                    <option value={v} key={v}>
                      {v}{" "}
                      {meter.mode === "RES"
                        ? "Ω"
                        : meter.mode.endsWith("I")
                          ? "A"
                          : "V"}
                    </option>
                  ))}
                </select>
                <small className="control-help">
                  {controlHelp["측정 범위"]}
                </small>
              </label>
              {meter.mode === "RES" && (
                <>
                  <label>
                    저항 측정 방식
                    <select
                      aria-label="저항 측정 방식"
                      value={meter.wires}
                      onChange={(e) =>
                        setMeter((s) => ({
                          ...s,
                          wires: Number(e.target.value) as 2 | 4,
                        }))
                      }
                    >
                      <option value="2">2-wire</option>
                      <option value="4">4-wire</option>
                    </select>
                  </label>
                  <Parameter
                    label="리드 한 개 저항 (Ω)"
                    value={meter.leadOhm}
                    min={0}
                    max={5}
                    step={0.1}
                    onChange={(v) => setMeter((s) => ({ ...s, leadOhm: v }))}
                  />
                  <details className="model-details">
                    <summary>모델 가정·자세한 설명</summary>
                    <p className="caption">
                      왕복 리드 저항: {2 * meter.leadOhm} Ω. 4선 모델은 이
                      영향을 이상적으로 제거합니다.
                    </p>
                  </details>
                  {meterSource === "resistor" && (
                    <Parameter
                      label="수동 저항 (Ω)"
                      value={resistor}
                      min={1}
                      max={10000}
                      step={1}
                      onChange={setResistor}
                    />
                  )}
                  <label className="option">
                    <input
                      type="checkbox"
                      checked={meter.energized}
                      onChange={(e) =>
                        setMeter((s) => ({ ...s, energized: e.target.checked }))
                      }
                    />
                    추가 외부·저장 에너지 가능성
                  </label>
                </>
              )}
            </div>
            <div className="card instrument-reading">
              <h3>2. 시뮬레이션 관찰</h3>
              <Capture
                compute={() => {
                  const s = meterInput();
                  return meterReading(s.signal, s.resistance, {
                    ...meter,
                    energized: s.energized,
                  });
                }}
              >
                {(r) => (
                  <>
                    <span className="eyebrow">SIMULATED READING</span>
                    <p className="meter-display" data-testid="meter-reading">
                      {r.value === null
                        ? "측정 차단 / OL"
                        : r.value.toPrecision(6)}{" "}
                      {r.unit}
                    </p>
                    <p>
                      기능: {meter.mode} · 단자: {meter.terminal} · 범위:{" "}
                      {r.range ?? "미적용"} {r.unit}
                    </p>
                    {r.warning && (
                      <p
                        role="status"
                        aria-label="측정 경고"
                        className="notice"
                      >
                        {r.warning}. 실제 연결로 확인하지 마세요.
                      </p>
                    )}
                  </>
                )}
              </Capture>
              <details className="model-details">
                <summary>모델 가정·자세한 설명</summary>
                <p className="caption">
                  DC는 평균, AC는 DC를 제거한 true RMS로 단순화합니다. 전류는
                  선택 저항 가지의 I = V/R이며 DMM 부담 전압과 추가 입력 부하는
                  제외합니다. 2선은 R + 2Rlead, 이상적 4선은 R. 선택 전원이
                  ON이거나 저장 에너지 가능성을 선택하면 저항 측정을 차단합니다.
                </p>
              </details>
              <details className="model-details">
                <summary>모델 가정·자세한 설명</summary>
                <p className="caption">
                  교육용 10,000 카운트 양자화이며 실제 34461A 분해능·적분
                  시간·정확도·대역폭·퓨즈·측정 범주를 재현하지 않습니다. 가상
                  단자 선택은 실제 배선 지침이 아닙니다.
                </p>
              </details>
            </div>
          </div>
        </section>
      )}
      <section className="notice">
        <strong>모델의 한계</strong>
        <p>
          교류는 이상적 정상상태, 부하는 저항성, 잡음·과도·비선형·실제 보호·접지
          연결 제외. 채널 수와 교육 범위는 실제 참고 모델의 사양으로 사용할 수
          없습니다. 실제 장비 연결과 SCPI 제어는 없습니다.
        </p>
      </section>
    </>
  );
}
