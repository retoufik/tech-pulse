"use client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { getTechPalette } from "@/lib/utils";

interface Props { data: { language: string; count: number }[] }

const Tip = ({ active, payload }: { active?: boolean; payload?: { payload: { language: string; count: number } }[] }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const p = getTechPalette(d.language);
  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 12px", boxShadow: "var(--shadow-md)", fontSize: 12 }}>
      <div style={{ fontWeight: 700, color: "var(--text)" }}>{d.language}</div>
      <div style={{ color: p.border, marginTop: 2 }}>{d.count.toLocaleString()} repos</div>
    </div>
  );
};

export default function LanguageChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 44, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="language" tick={{ fill: "var(--text-faint)", fontSize: 11 }} angle={-38} textAnchor="end" interval={0} />
        <YAxis tick={{ fill: "var(--text-faint)", fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip content={<Tip />} cursor={{ fill: "var(--bg-subtle)" }} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {data.map(entry => {
            const p = getTechPalette(entry.language);
            return <Cell key={entry.language} fill={p.border} />;
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
