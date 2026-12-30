import { getTechPalette } from "@/lib/utils";

interface TechBadgeProps {
  name: string;
  size?: "sm" | "md";
}

export default function TechBadge({ name, size = "md" }: TechBadgeProps) {
  const p = getTechPalette(name);
  return (
    <span
      className="tag"
      style={{
        padding: size === "sm" ? "2px 8px" : "4px var(--badge-padding, 10px)",
        fontSize: size === "sm" ? 10.5 : 11.5,
        minHeight: 0,
      }}
    >
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: p.border, flexShrink: 0 }} />
      {name}
    </span>
  );
}
