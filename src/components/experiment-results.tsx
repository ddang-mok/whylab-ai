"use client";
import type {
  ExperimentConfig,
  ExperimentId,
  Prediction,
} from "@/lib/experiments/types";
import { runExperiment } from "@/lib/experiments/run";
import { rcTransfer } from "@/lib/experiments/circuits";
import { probeLoad } from "@/lib/experiments/loads";
import { ExperimentPlot } from "./experiment-plot";
export function ExperimentResults({
  id,
  config,
  prediction,
  analyze = false,
}: {
  id: ExperimentId;
  config: ExperimentConfig;
  prediction: Prediction;
  analyze?: boolean;
}) {
  const r = runExperiment(id, config);
  if (r.kind === "rc") {
    const points = Array.from({ length: 81 }, (_, i) => {
      const f = r.theory.cutoff * 0.01 * Math.pow(10, (4 * i) / 80);
      const load = probeLoad(config.scopeLoading, config.scope.actualProbe);
      const h = rcTransfer(
        config.resistance,
        config.capacitance,
        f,
        config.sourceResistance,
        load,
        load,
      );
      return { timeMs: f, input: h.idealGain, output: h.gainFromInput };
    });
    return (
      <>
        <div className="virtual-metrics">
          <div>
            <dt>시뮬레이션 입력 Vpp</dt>
            <dd data-testid="rc-input">
              {r.acquisition.inputMetrics.vpp.toFixed(6)} V
            </dd>
          </div>
          <div>
            <dt>시뮬레이션 출력 Vpp</dt>
            <dd data-testid="rc-output">
              {r.acquisition.outputMetrics.vpp.toFixed(6)} V
            </dd>
          </div>
          <div>
            <dt>관찰 이득 · 출력/입력</dt>
            <dd data-testid="rc-gain">
              {r.observedGain === null
                ? "관찰 불가"
                : r.observedGain.toFixed(6)}
            </dd>
          </div>
          <div>
            <dt>관찰 위상차</dt>
            <dd data-testid="rc-phase">
              {r.observedPhaseDeg === null
                ? "관찰 불가"
                : `${r.observedPhaseDeg.toFixed(4)} °`}
            </dd>
          </div>
          <div>
            <dt>주파수 · 전체 이상 파형</dt>
            <dd>
              {r.acquisition.outputMetrics.frequency === null
                ? "진동 성분 없음"
                : `${r.acquisition.outputMetrics.frequency} Hz`}
            </dd>
          </div>
          <div>
            <dt>출력 Vrms · DC 포함</dt>
            <dd>{r.acquisition.outputMetrics.vrms.toFixed(6)} V</dd>
          </div>
        </div>
        <ExperimentPlot points={r.acquisition.points} />
        <p data-testid="experiment-trigger">
          {r.acquisition.triggered
            ? "트리거 검출"
            : "트리거 미검출 · 자유 실행 표시"}
        </p>
        <p data-testid="experiment-center">
          중앙 출력 좌표 {r.acquisition.center.output.toFixed(6)} div
        </p>
        {config.scope.actualProbe !== config.scope.configuredProbe && (
          <p role="status" className="notice">
            프로브 표시 보정 불일치: 두 채널의 측정 전압이 함께 틀릴 수
            있습니다. 동일 비율 오류는 이득 비에서 상쇄될 수 있습니다.
          </p>
        )}
        {analyze && (
          <section className="card">
            <h2>예측 · 이론 · 관찰 비교</h2>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>물리량</th>
                    <th>학생 예측</th>
                    <th>무부하 이론</th>
                    <th>모델 관찰</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>이득</th>
                    <td>{prediction.first}</td>
                    <td data-testid="rc-theory-gain">
                      {r.theory.gain.toFixed(6)}
                    </td>
                    <td>{r.observedGain?.toFixed(6) ?? "관찰 불가"}</td>
                  </tr>
                  <tr>
                    <th>위상 (°)</th>
                    <td>{prediction.second}</td>
                    <td>{r.theory.phaseDeg.toFixed(4)}</td>
                    <td>{r.observedPhaseDeg?.toFixed(4) ?? "관찰 불가"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>예측 근거: {prediction.reason}</p>
            <p>
              시정수 τ = RC = {(r.theory.tau * 1000).toFixed(6)} ms · 무부하
              차단 주파수 fc = {r.theory.cutoff.toFixed(6)} Hz. fc에서 무부하
              이득은 1/√2, 위상은 −45°입니다.
            </p>
            <p>
              입력 기준 물리 이득 {r.physical.gain.toFixed(6)} · 소스
              무부하→출력 이득 {r.physical.sourceToOutput.toFixed(6)}. 두 기준은
              소스 저항이 있으면 다를 수 있습니다.
            </p>
            <ul>
              {config.scopeLoading ? (
                <li>
                  유한 출력 프로브 저항이 RC 전달함수를 바꿉니다. 입력 프로브는
                  소스 부하에도 기여합니다.
                </li>
              ) : (
                <li>
                  무한 입력 저항 모델에서는 RC 입력 기준의 이득·위상이 무부하
                  이론과 일치합니다. 인위적인 오차를 더하지 않습니다.
                </li>
              )}
              {config.sourceResistance > 0 && (
                <li>
                  소스 저항은 입력 노드의 크기와 위상을 바꿉니다. 출력/입력
                  이득이 반드시 달라지는 것은 아닙니다.
                </li>
              )}
              {!config.enabled && (
                <li>
                  출력이 OFF이므로 관찰 이득과 위상은 신호에서 구할 수 없습니다.
                  전달함수 이론 자체와 구분합니다.
                </li>
              )}
            </ul>
            <h3>주파수 응답 · 수학 모델</h3>
            <ExperimentPlot points={points} response />
            <p className="caption">
              주파수 응답 곡선은 공식의 특성을 보여주는 해석 곡선이며 실제
              장비의 운전 범위나 스윕 측정값이 아닙니다.
            </p>
          </section>
        )}
      </>
    );
  }
  return (
    <>
      <div className="virtual-metrics">
        <div>
          <dt>시뮬레이션 실제 출력 전압</dt>
          <dd data-testid="dc-voltage">{r.physical.voltage.toFixed(6)} V</dd>
        </div>
        <div>
          <dt>시뮬레이션 실제 출력 전류</dt>
          <dd data-testid="dc-current">
            {(r.physical.current * 1000).toFixed(6)} mA
          </dd>
        </div>
        <div>
          <dt>전원 동작 상태</dt>
          <dd data-testid="dc-state">{r.physical.state}</dd>
        </div>
        <div>
          <dt>DMM 시뮬레이션 읽기</dt>
          <dd data-testid="dc-meter">
            {r.meter.value === null
              ? "측정 차단 / OL"
              : r.meter.value.toPrecision(6)}{" "}
            {r.meter.unit}
          </dd>
        </div>
      </div>
      {r.meter.warning && (
        <p role="status" className="notice">
          {r.meter.warning}. 가상 측정만 차단하며 실제 연결을 지시하지 않습니다.
        </p>
      )}
      {analyze && (
        <section className="card">
          <h2>예측 · 이론 · 관찰 비교</h2>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>물리량</th>
                  <th>학생 예측</th>
                  <th>제한 없는 ON 가정</th>
                  <th>회로 모델</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>전압 (V)</th>
                  <td>{prediction.first}</td>
                  <td>{r.theory.voltage.toFixed(6)}</td>
                  <td>{r.physical.voltage.toFixed(6)}</td>
                </tr>
                <tr>
                  <th>전류 (mA)</th>
                  <td>{prediction.second}</td>
                  <td>{(r.theory.current * 1000).toFixed(6)}</td>
                  <td>{(r.physical.current * 1000).toFixed(6)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>예측 근거: {prediction.reason}</p>
          <p>
            실제 모델 값으로 V − IR ={" "}
            {(
              r.physical.voltage -
              r.physical.current * config.resistance
            ).toExponential(2)}{" "}
            V. 전류 제한이 걸려도 옴의 법칙은 유지됩니다.
          </p>
          <p>
            {r.physical.state === "CC"
              ? "요구 전류 Vset/R이 제한을 넘어 CC에서 전류가 제한되고 실제 전압은 Ilimit × R로 낮아집니다."
              : r.physical.state === "OFF"
                ? "출력 OFF에서 이상적 정상상태 출력은 0입니다. 설정값은 출력값과 다릅니다."
                : "CV에서 요구 전류가 제한 이내이므로 실제 출력은 설정 전압을 유지합니다. 부하가 같으면 이론과 모델은 수치 정밀도 내에서 일치합니다."}
          </p>
          <p>
            DMM 단자·기능·범위는 회로 값과 구분합니다. 단자 오류는 측정을
            차단하고, 교육용 양자화는 표시 해상도만 바꿉니다.
          </p>
        </section>
      )}
    </>
  );
}
