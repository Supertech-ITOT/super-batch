"use client";

import { Bar, BarChart, Line, LineChart, ResponsiveContainer } from "recharts";
import { InsightChartType, InsightStatus, STATUS_COLOR } from "./insight-card.types";

type Props = {
  values: number[];
  type: InsightChartType;
  status: InsightStatus;
};

export default function InsightMiniChart({ values, type, status }: Props) {
  const color = STATUS_COLOR[status];
  const data = values.map((value) => ({ value }));

  return (
    <div className="h-12 w-24">
      <ResponsiveContainer>
        {type === "bar" ? (
          <BarChart data={data}>
            <Bar dataKey="value" fill={color} radius={[3, 3, 0, 0]} maxBarSize={7} />
          </BarChart>
        ) : (
          <LineChart data={data}>
            <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} dot={false} />
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
