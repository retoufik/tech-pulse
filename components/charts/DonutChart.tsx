"use client";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { getTechPalette } from "@/lib/utils";

interface Props { data: { name: string; value: number }[] }

export default function DonutChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
          {data.map(entry => (
            <Cell key={entry.name} fill={getTechPalette(entry.name).border} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: "var(--bg-card)", border: "1px solid var(--border)",
            borderRadius: 8, color: "var(--text)", fontSize: 12,
            boxShadow: "var(--shadow-md)",
          }}
        />
        <Legend wrapperStyle={{ fontSize: 11, color: "var(--text-muted)" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
