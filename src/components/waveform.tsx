"use client";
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
  const [amplitude, setAmplitude] = useState(2);
  const [frequency, setFrequency] = useState(2);
  return (
    <div className="wave-panel">
      <div className="wave-heading">
        <span>
          <i /> SIGNAL EXPLORER
        </span>
        <span>개념 시각화</span>
      </div>
      <div
        className="chart"
        role="img"
        aria-label={`이상적인 사인파: 진폭 ${amplitude} V, 주파수 ${frequency * 100} Hz`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sineSamples(amplitude, frequency * 100)}>
            <CartesianGrid stroke="#294341" strokeDasharray="3 5" />
            <XAxis
              dataKey="time"
              type="number"
              domain={[0, 10]}
              ticks={[0, 2, 4, 6, 8, 10]}
              tick={{ fill: "#a6c9c1", fontSize: 10 }}
              tickCount={6}
              unit=" ms"
            />
            <YAxis
              domain={[-5, 5]}
              ticks={[-5, -2.5, 0, 2.5, 5]}
              tick={{ fill: "#a6c9c1", fontSize: 10 }}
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
              name="전압"
              stroke="#67e6bd"
              dot={false}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="wave-controls">
        <label>
          진폭 <output>{amplitude} V</output>
          <input
            aria-label="진폭"
            type="range"
            min="1"
            max="4"
            step="0.5"
            value={amplitude}
            onChange={(e) => setAmplitude(Number(e.target.value))}
          />
        </label>
        <label>
          주파수 <output>{frequency * 100} Hz</output>
          <input
            aria-label="주파수"
            type="range"
            min="1"
            max="5"
            value={frequency}
            onChange={(e) => setFrequency(Number(e.target.value))}
          />
        </label>
      </div>
      <p className="wave-caption">
        이상적인 수학적 파형 · 실제 장비의 화면 또는 동작이 아닙니다.
      </p>
    </div>
  );
}
