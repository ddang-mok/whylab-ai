"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText } from "@/components/locale-text";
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
    const points = Array.from(
      {
        length: 81,
      },
      (_, i) => {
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
        return {
          timeMs: f,
          input: h.idealGain,
          output: h.gainFromInput,
        };
      },
    );
    return (
      <>
        <div className="virtual-metrics">
          <div>
            <dt>
              <LocaleText>{canonical("m0225")}</LocaleText>
            </dt>
            <dd data-testid="rc-input">
              <LocaleText>
                {r.acquisition.inputMetrics.vpp.toFixed(6)}
              </LocaleText>{" "}
              V
            </dd>
          </div>
          <div>
            <dt>
              <LocaleText>{canonical("m0226")}</LocaleText>
            </dt>
            <dd data-testid="rc-output">
              <LocaleText>
                {r.acquisition.outputMetrics.vpp.toFixed(6)}
              </LocaleText>{" "}
              V
            </dd>
          </div>
          <div>
            <dt>
              <LocaleText>{canonical("m0227")}</LocaleText>
            </dt>
            <dd data-testid="rc-gain">
              <LocaleText>
                {r.observedGain === null
                  ? canonical("m0228")
                  : r.observedGain.toFixed(6)}
              </LocaleText>
            </dd>
          </div>
          <div>
            <dt>
              <LocaleText>{canonical("m0229")}</LocaleText>
            </dt>
            <dd data-testid="rc-phase">
              <LocaleText>
                {r.observedPhaseDeg === null
                  ? canonical("m0228")
                  : `${r.observedPhaseDeg.toFixed(4)} °`}
              </LocaleText>
            </dd>
          </div>
          <div>
            <dt>
              <LocaleText>{canonical("m0230")}</LocaleText>
            </dt>
            <dd>
              <LocaleText>
                {r.acquisition.outputMetrics.frequency === null
                  ? canonical("m0231")
                  : `${r.acquisition.outputMetrics.frequency} Hz`}
              </LocaleText>
            </dd>
          </div>
          <div>
            <dt>
              <LocaleText>{canonical("m0232")}</LocaleText>
            </dt>
            <dd>
              <LocaleText>
                {r.acquisition.outputMetrics.vrms.toFixed(6)}
              </LocaleText>{" "}
              V
            </dd>
          </div>
        </div>
        <ExperimentPlot points={r.acquisition.points} />
        <p data-testid="experiment-trigger">
          <LocaleText>
            {r.acquisition.triggered ? canonical("m0233") : canonical("m0234")}
          </LocaleText>
        </p>
        <p data-testid="experiment-center">
          <LocaleText>{canonical("m0235")}</LocaleText>
          <LocaleText>{r.acquisition.center.output.toFixed(6)}</LocaleText> div
        </p>
        <LocaleText>
          {config.scope.actualProbe !== config.scope.configuredProbe && (
            <p role="status" className="notice">
              <LocaleText>{canonical("m0236")}</LocaleText>
            </p>
          )}
        </LocaleText>
        <LocaleText verbatim>
          {analyze && (
            <section className="card">
              <h2>
                <LocaleText>{canonical("m0237")}</LocaleText>
              </h2>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>
                        <LocaleText>{canonical("m0238")}</LocaleText>
                      </th>
                      <th>
                        <LocaleText>{canonical("m0239")}</LocaleText>
                      </th>
                      <th>
                        <LocaleText>{canonical("m0240")}</LocaleText>
                      </th>
                      <th>
                        <LocaleText>{canonical("m0241")}</LocaleText>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th>
                        <LocaleText>{canonical("m0242")}</LocaleText>
                      </th>
                      <td>
                        <LocaleText verbatim>{prediction.first}</LocaleText>
                      </td>
                      <td data-testid="rc-theory-gain">
                        <LocaleText>{r.theory.gain.toFixed(6)}</LocaleText>
                      </td>
                      <td>
                        <LocaleText>
                          {r.observedGain?.toFixed(6) ?? canonical("m0228")}
                        </LocaleText>
                      </td>
                    </tr>
                    <tr>
                      <th>
                        <LocaleText>{canonical("m0243")}</LocaleText>
                      </th>
                      <td>
                        <LocaleText verbatim>{prediction.second}</LocaleText>
                      </td>
                      <td>
                        <LocaleText>{r.theory.phaseDeg.toFixed(4)}</LocaleText>
                      </td>
                      <td>
                        <LocaleText>
                          {r.observedPhaseDeg?.toFixed(4) ?? canonical("m0228")}
                        </LocaleText>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                <LocaleText>{canonical("m0244")}</LocaleText>
                <LocaleText verbatim>{prediction.reason}</LocaleText>
              </p>
              <p>
                <LocaleText>{canonical("m0245")}</LocaleText>
                <LocaleText>{(r.theory.tau * 1000).toFixed(6)}</LocaleText>
                <LocaleText>{canonical("m0246")}</LocaleText>
                <LocaleText>{r.theory.cutoff.toFixed(6)}</LocaleText>
                <LocaleText>{canonical("m0247")}</LocaleText>
              </p>
              <p>
                <LocaleText>{canonical("m0248")}</LocaleText>
                <LocaleText>{r.physical.gain.toFixed(6)}</LocaleText>
                <LocaleText>{canonical("m0249")}</LocaleText>
                <LocaleText>{r.physical.sourceToOutput.toFixed(6)}</LocaleText>
                <LocaleText>{canonical("m0250")}</LocaleText>
              </p>
              <ul>
                <LocaleText>
                  {config.scopeLoading ? (
                    <li>
                      <LocaleText>{canonical("m0251")}</LocaleText>
                    </li>
                  ) : (
                    <li>
                      <LocaleText>{canonical("m0252")}</LocaleText>
                    </li>
                  )}
                </LocaleText>
                <LocaleText>
                  {config.sourceResistance > 0 && (
                    <li>
                      <LocaleText>{canonical("m0253")}</LocaleText>
                    </li>
                  )}
                </LocaleText>
                <LocaleText>
                  {!config.enabled && (
                    <li>
                      <LocaleText>{canonical("m0254")}</LocaleText>
                    </li>
                  )}
                </LocaleText>
              </ul>
              <h3>
                <LocaleText>{canonical("m0255")}</LocaleText>
              </h3>
              <ExperimentPlot points={points} response />
              <p className="caption">
                <LocaleText>{canonical("m0256")}</LocaleText>
              </p>
            </section>
          )}
        </LocaleText>
      </>
    );
  }
  return (
    <>
      <div className="virtual-metrics">
        <div>
          <dt>
            <LocaleText>{canonical("m0257")}</LocaleText>
          </dt>
          <dd data-testid="dc-voltage">
            <LocaleText>{r.physical.voltage.toFixed(6)}</LocaleText> V
          </dd>
        </div>
        <div>
          <dt>
            <LocaleText>{canonical("m0258")}</LocaleText>
          </dt>
          <dd data-testid="dc-current">
            <LocaleText>{(r.physical.current * 1000).toFixed(6)}</LocaleText> mA
          </dd>
        </div>
        <div>
          <dt>
            <LocaleText>{canonical("m0259")}</LocaleText>
          </dt>
          <dd data-testid="dc-state">
            <LocaleText>{r.physical.state}</LocaleText>
          </dd>
        </div>
        <div>
          <dt>
            <LocaleText>{canonical("m0260")}</LocaleText>
          </dt>
          <dd data-testid="dc-meter">
            <LocaleText>
              {r.meter.value === null
                ? canonical("m0261")
                : r.meter.value.toPrecision(6)}
            </LocaleText>
            <LocaleText> </LocaleText>
            <LocaleText>{r.meter.unit}</LocaleText>
          </dd>
        </div>
      </div>
      <LocaleText>
        {r.meter.warning && (
          <p role="status" className="notice">
            <LocaleText>{r.meter.warning}</LocaleText>
            <LocaleText>{canonical("m0262")}</LocaleText>
          </p>
        )}
      </LocaleText>
      <LocaleText verbatim>
        {analyze && (
          <section className="card">
            <h2>
              <LocaleText>{canonical("m0237")}</LocaleText>
            </h2>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>
                      <LocaleText>{canonical("m0238")}</LocaleText>
                    </th>
                    <th>
                      <LocaleText>{canonical("m0239")}</LocaleText>
                    </th>
                    <th>
                      <LocaleText>{canonical("m0263")}</LocaleText>
                    </th>
                    <th>
                      <LocaleText>{canonical("m0264")}</LocaleText>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>
                      <LocaleText>{canonical("m0265")}</LocaleText>
                    </th>
                    <td>
                      <LocaleText verbatim>{prediction.first}</LocaleText>
                    </td>
                    <td>
                      <LocaleText>{r.theory.voltage.toFixed(6)}</LocaleText>
                    </td>
                    <td>
                      <LocaleText>{r.physical.voltage.toFixed(6)}</LocaleText>
                    </td>
                  </tr>
                  <tr>
                    <th>
                      <LocaleText>{canonical("m0266")}</LocaleText>
                    </th>
                    <td>
                      <LocaleText verbatim>{prediction.second}</LocaleText>
                    </td>
                    <td>
                      <LocaleText>
                        {(r.theory.current * 1000).toFixed(6)}
                      </LocaleText>
                    </td>
                    <td>
                      <LocaleText>
                        {(r.physical.current * 1000).toFixed(6)}
                      </LocaleText>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              <LocaleText>{canonical("m0244")}</LocaleText>
              <LocaleText verbatim>{prediction.reason}</LocaleText>
            </p>
            <p>
              <LocaleText>{canonical("m0267")}</LocaleText>
              <LocaleText> </LocaleText>
              <LocaleText>
                {(
                  r.physical.voltage -
                  r.physical.current * config.resistance
                ).toExponential(2)}
              </LocaleText>
              <LocaleText> </LocaleText>
              <LocaleText>{canonical("m0268")}</LocaleText>
            </p>
            <p>
              <LocaleText>
                {r.physical.state === "CC"
                  ? canonical("m0269")
                  : r.physical.state === "OFF"
                    ? canonical("m0270")
                    : canonical("m0271")}
              </LocaleText>
            </p>
            <p>
              <LocaleText>{canonical("m0272")}</LocaleText>
            </p>
          </section>
        )}
      </LocaleText>
    </>
  );
}
