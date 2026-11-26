"use client";

import { canonical } from "@/lib/i18n/canonical";
import { LocaleText, LocaleAttributes } from "@/components/locale-text";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
export function ExperimentPlot({
  points,
  response = false,
}: {
  points: readonly {
    timeMs: number;
    input: number;
    output: number;
  }[];
  response?: boolean;
}) {
  return (
    <>
      <LocaleAttributes>
        <div
          role="img"
          aria-label={response ? canonical("m0221") : canonical("m0222")}
          className="virtual-plot"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={[...points]}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" />
              <XAxis
                type="number"
                dataKey="timeMs"
                scale={response ? "log" : "auto"}
                domain={["dataMin", "dataMax"]}
                ticks={
                  points.length
                    ? [0, 0.25, 0.5, 0.75, 1].map(
                        (f) =>
                          points[Math.round((points.length - 1) * f)].timeMs,
                      )
                    : undefined
                }
                minTickGap={20}
                unit={response ? "Hz" : "ms"}
                tickFormatter={(v) => Number(v).toPrecision(3)}
                tick={{
                  fontSize: 10,
                  fill: "var(--muted)",
                }}
              />
              <YAxis
                domain={response ? [0, 1] : [-4, 4]}
                allowDataOverflow
                unit={response ? "" : "div"}
                tick={{
                  fontSize: 10,
                  fill: "var(--muted)",
                }}
              />
              <Line
                dataKey="input"
                strokeDasharray="7 4"
                stroke="#9470bd"
                dot={false}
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
      </LocaleAttributes>
      <p className="caption">
        <LocaleText>
          {response ? canonical("m0223") : canonical("m0224")}
        </LocaleText>
      </p>
    </>
  );
}
