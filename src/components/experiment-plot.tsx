"use client";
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
  points: readonly { timeMs: number; input: number; output: number }[];
  response?: boolean;
}) {
  return (
    <>
      <div
        role="img"
        aria-label={
          response
            ? "RC 주파수 응답: 이상적 이득과 부하 포함 이득"
            : "RC 입출력 파형: 보라색 입력, 녹색 출력"
        }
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
                      (f) => points[Math.round((points.length - 1) * f)].timeMs,
                    )
                  : undefined
              }
              minTickGap={20}
              unit={response ? "Hz" : "ms"}
              tickFormatter={(v) => Number(v).toPrecision(3)}
              tick={{ fontSize: 10, fill: "var(--muted)" }}
            />
            <YAxis
              domain={response ? [0, 1] : [-4, 4]}
              allowDataOverflow
              unit={response ? "" : "div"}
              tick={{ fontSize: 10, fill: "var(--muted)" }}
            />
            <Line
              dataKey="input"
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
      <p className="caption">
        {response
          ? "보라색: 무부하 이론 · 녹색: 출력 프로브 부하 포함. 두 곡선은 조건이 같으면 겹칩니다. 전달 이득은 RC 입력 노드 기준입니다."
          : "보라색: RC 입력 노드 · 녹색: RC 출력 노드. 수직축은 표시 div이며 물리 전압과 구분합니다."}
      </p>
    </>
  );
}
