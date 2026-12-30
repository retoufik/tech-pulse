"use client";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder = "Search technologies..." }: SearchBarProps) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "9px 14px", borderRadius: 8,
      background: "var(--bg-subtle)",
      border: "1px solid var(--border)",
    }}>
      <Search size={15} color="var(--text-faint)" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          flex: 1, background: "transparent", border: "none", outline: "none",
          fontSize: 13, color: "var(--text)", fontFamily: "inherit",
        }}
      />
      {value && (
        <button onClick={() => onChange("")} style={{ background: "none", border: "none", cursor: "pointer", lineHeight: 0, padding: 0 }}>
          <X size={13} color="var(--text-faint)" />
        </button>
      )}
    </div>
  );
}
