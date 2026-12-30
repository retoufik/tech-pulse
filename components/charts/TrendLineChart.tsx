"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

interface DataPoint { date: string; [key: string]: number | string }
interface Props { data: DataPoint[]; keys: string[] }

// Neutral editorial ramp with blue reserved for the primary series
const COLORS = ["#356bd5", "#3c4757", "#949a9f", "#c0c4c2"];

export default function TrendLineChart({ data, keys }: Props) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: "var(--text-faint)", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "var(--text-faint)", fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: "var(--bg-card)", border: "1px solid var(--border)",
            borderRadius: 8, color: "var(--text)", fontSize: 12,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 11, color: "var(--text-muted)" }} />
        {keys.map((key, i) => (
          <Line key={key} type="monotone" dataKey={key} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
