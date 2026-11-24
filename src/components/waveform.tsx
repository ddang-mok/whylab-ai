"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import { useLocale } from "next-intl";
import { translate } from "@/lib/i18n/translate";
import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { sineSamples } from "@/lib/simulation/dc";
export function Waveform() {
  const locale = useLocale() === "en" ? "en" : "ko";
  const [amplitude, setAmplitude] = useState(2);
  const [frequency, setFrequency] = useState(2);
  return (
    <div className="wave-panel">
      <div className="wave-heading">
        <span>
          <i /> <LocaleText>{canonical("qa0049")}</LocaleText>{" "}
        </span>
        <span>
          <LocaleText>{canonical("m0924")}</LocaleText>
        </span>
      </div>
      <LocaleAttributes>
        <div
          className="chart"
          role="img"
          aria-label={canonical("m0925", {
            p0: amplitude,
            p1: frequency * 100,
          })}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sineSamples(amplitude, frequency * 100)}>
              <CartesianGrid stroke="#294341" strokeDasharray="3 5" />
              <XAxis
                dataKey="time"
                type="number"
                domain={[0, 10]}
                ticks={[0, 2, 4, 6, 8, 10]}
                tick={{
                  fill: "#a6c9c1",
                  fontSize: 10,
                }}
                tickCount={6}
                unit=" ms"
              />
              <YAxis
                domain={[-5, 5]}
                ticks={[-5, -2.5, 0, 2.5, 5]}
                tick={{
                  fill: "#a6c9c1",
                  fontSize: 10,
                }}
                unit=" V"
                width={42}
              />
              <Tooltip
                contentStyle={{
                  background: "#102b29",
                  border: "1px solid #39756c",
                  color: "#e0f8ef",
                }}
                formatter={(value) => `${Number(value).toFixed(2)} V`}
              />
              <Line
                dataKey="voltage"
                name={translate(canonical("m0907"), locale)}
                stroke="#67e6bd"
                dot={false}
                strokeWidth={2}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </LocaleAttributes>
      <div className="wave-controls">
        <label>
          <LocaleText>{canonical("m0926")}</LocaleText>
          <output>
            <LocaleText>{amplitude}</LocaleText> V
          </output>
          <LocaleAttributes>
            <input
              aria-label={canonical("m0927")}
              type="range"
              min="1"
              max="4"
              step="0.5"
              value={amplitude}
              onChange={(e) => setAmplitude(Number(e.target.value))}
            />
          </LocaleAttributes>
        </label>
        <label>
          <LocaleText>{canonical("m0928")}</LocaleText>
          <output>
            <LocaleText>{frequency * 100}</LocaleText> Hz
          </output>
          <LocaleAttributes>
            <input
              aria-label={canonical("m0800")}
              type="range"
              min="1"
              max="5"
              value={frequency}
              onChange={(e) => setFrequency(Number(e.target.value))}
            />
          </LocaleAttributes>
        </label>
      </div>
      <p className="wave-caption">
        <LocaleText>{canonical("m0929")}</LocaleText>
      </p>
    </div>
  );
}
