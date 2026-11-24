"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import Link from "next/link";
import { useState } from "react";
import { simulateDC } from "@/lib/simulation/dc";
import { dcExperiment } from "@/lib/registry";
import { useLearning } from "./learning-provider";
export function VirtualLab() {
  const { state, ready, update } = useLearning();
  const [voltage, setVoltage] = useState(5);
  const [resistance, setResistance] = useState(1000);
  const [result, setResult] = useState<{
    voltage: number;
    resistance: number;
    current: number;
    power: number;
    prediction: string;
    reason: string;
  } | null>(null);
  const [message, setMessage] = useState("");
  function run() {
    const output = simulateDC({
      voltageV: voltage,
      resistanceOhm: resistance,
    });
    setResult({
      voltage,
      resistance,
      current: output.currentA,
      power: output.powerW,
      prediction: state.prediction.currentMA,
      reason: state.prediction.reason,
    });
    setMessage("");
  }
  function save() {
    update((s) => ({
      ...s,
      completedExperiments: Array.from(
        new Set([...s.completedExperiments, dcExperiment.id]),
      ),
    }));
    setMessage(canonical("m0899"));
  }
  return (
    <>
      <div className="notice">
        <LocaleText>{canonical("m0900")}</LocaleText>
      </div>
      <div className="lab-grid">
        <section className="card">
          <span className="eyebrow">
            <LocaleText>{canonical("qa0046")}</LocaleText>
          </span>
          <h2>
            <LocaleText>{canonical("m0901")}</LocaleText>
          </h2>
          <label>
            <LocaleText>{canonical("m0902")}</LocaleText>
            <input
              disabled={!ready}
              type="number"
              value={state.prediction.currentMA}
              onChange={(e) =>
                update((s) => ({
                  ...s,
                  prediction: {
                    ...s.prediction,
                    currentMA: e.target.value,
                  },
                }))
              }
            />
          </label>
          <label>
            <LocaleText>{canonical("m0903")}</LocaleText>
            <LocaleAttributes>
              <textarea
                disabled={!ready}
                value={state.prediction.reason}
                onChange={(e) =>
                  update((s) => ({
                    ...s,
                    prediction: {
                      ...s.prediction,
                      reason: e.target.value,
                    },
                  }))
                }
                placeholder={canonical("m0904")}
              />
            </LocaleAttributes>
          </label>
          <span className="eyebrow">
            <LocaleText>{canonical("qa0047")}</LocaleText>
          </span>
          <h3>
            <LocaleText>{canonical("m0905")}</LocaleText>
          </h3>
          <label>
            <LocaleText>{canonical("m0906")}</LocaleText>
            <output>
              <LocaleText>{voltage}</LocaleText> V
            </output>
            <LocaleAttributes>
              <input
                disabled={!ready}
                aria-label={canonical("m0907")}
                type="range"
                min="0"
                max="12"
                step="0.5"
                value={voltage}
                onChange={(e) => setVoltage(Number(e.target.value))}
              />
            </LocaleAttributes>
          </label>
          <label>
            <LocaleText>{canonical("m0908")}</LocaleText>
            <output>
              <LocaleText>{resistance}</LocaleText> Ω
            </output>
            <LocaleAttributes>
              <input
                disabled={!ready}
                aria-label={canonical("m0909")}
                type="range"
                min="100"
                max="10000"
                step="100"
                value={resistance}
                onChange={(e) => setResistance(Number(e.target.value))}
              />
            </LocaleAttributes>
          </label>
          <button
            className="button"
            disabled={
              !ready ||
              state.prediction.currentMA.trim() === "" ||
              !Number.isFinite(Number(state.prediction.currentMA)) ||
              !state.prediction.reason.trim()
            }
            onClick={run}
          >
            <LocaleText>{canonical("m0910")}</LocaleText>
          </button>
        </section>
        <section className="card">
          <span className="eyebrow">
            <LocaleText>{canonical("qa0048")}</LocaleText>
          </span>
          <h2>
            <LocaleText>{canonical("m0911")}</LocaleText>
          </h2>
          <LocaleAttributes>
            <svg
              className="circuit"
              viewBox="0 0 440 220"
              role="img"
              aria-label={canonical("m0912")}
            >
              <path
                d="M90 78V35H315V68M315 152V190H90V142"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              />
              <circle
                cx="90"
                cy="110"
                r="32"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                d="M80 97H100M90 87V107M80 124H100"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M315 68l-12 7 24 12-24 12 24 12-24 12 24 12-12 7v10"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              />
              <text x="135" y="115" fill="currentColor">
                <LocaleText>{voltage}</LocaleText> V
              </text>
              <text x="340" y="115" fill="currentColor">
                <LocaleText>{resistance}</LocaleText> Ω
              </text>
            </svg>
          </LocaleAttributes>
          <LocaleText>
            {result ? (
              <>
                <div className="readouts">
                  <div>
                    <span>
                      <LocaleText>{canonical("m0913")}</LocaleText>
                    </span>
                    <strong>
                      <LocaleText>
                        {(result.current * 1000).toFixed(3)}
                      </LocaleText>
                      <small> mA</small>
                    </strong>
                  </div>
                  <div>
                    <span>
                      <LocaleText>{canonical("m0914")}</LocaleText>
                    </span>
                    <strong>
                      <LocaleText>
                        {(result.power * 1000).toFixed(2)}
                      </LocaleText>
                      <small> mW</small>
                    </strong>
                  </div>
                </div>
                <p>
                  <LocaleText>{canonical("m0915")}</LocaleText>
                  <LocaleText>{result.voltage}</LocaleText> V /{" "}
                  <LocaleText>{result.resistance}</LocaleText>
                  <LocaleText>{canonical("m0916")}</LocaleText>
                  <LocaleText> </LocaleText>
                  <LocaleText>{result.prediction}</LocaleText> mA
                </p>
                <p>
                  <LocaleText>{canonical("m0917")}</LocaleText>
                  <LocaleText> </LocaleText>
                  <LocaleText>
                    {Math.abs(
                      Number(result.prediction) - result.current * 1000,
                    ).toFixed(3)}
                  </LocaleText>
                  <LocaleText> </LocaleText>
                  mA
                </p>
                <LocaleText>
                  {(voltage !== result.voltage ||
                    resistance !== result.resistance) && (
                    <p role="status" className="notice">
                      <LocaleText>{canonical("m0918")}</LocaleText>
                    </p>
                  )}
                </LocaleText>
                <button className="button secondary" onClick={save}>
                  <LocaleText>{canonical("m0919")}</LocaleText>
                </button>
                <Link href="/reflection" className="text-link">
                  <LocaleText>{canonical("m0920")}</LocaleText>
                </Link>
              </>
            ) : (
              <div className="empty">
                <LocaleText>{canonical("m0921")}</LocaleText>
              </div>
            )}
          </LocaleText>
          <LocaleText>
            {message && (
              <p role="status">
                <LocaleText>{message}</LocaleText>
              </p>
            )}
          </LocaleText>
          <h3>
            <LocaleText>{canonical("m0922")}</LocaleText>
          </h3>
          <ul>
            <LocaleText>
              {dcExperiment.assumptions.map((x) => (
                <li key={x}>
                  <LocaleText>{x}</LocaleText>
                </li>
              ))}
            </LocaleText>
          </ul>
          <p className="caption">
            <LocaleText>{canonical("m0923")}</LocaleText>
          </p>
        </section>
      </div>
    </>
  );
}
