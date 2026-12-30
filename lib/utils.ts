import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Each entry: { bg, border, text }
// bg = badge background, border = badge border, text = readable text on that bg
export const TECH_PALETTE: Record<string, { bg: string; border: string; text: string }> = {
  JavaScript:  { bg: "#FEF9C3", border: "#CA8A04", text: "#713F12" },
  TypeScript:  { bg: "#DBEAFE", border: "#2563EB", text: "#1E3A8A" },
  Python:      { bg: "#D1FAE5", border: "#059669", text: "#064E3B" },
  Rust:        { bg: "#FEE2E2", border: "#DC2626", text: "#7F1D1D" },
  Go:          { bg: "#CFFAFE", border: "#0891B2", text: "#164E63" },
  Kotlin:      { bg: "#EDE9FE", border: "#7C3AED", text: "#3B0764" },
  Swift:       { bg: "#FFEDD5", border: "#EA580C", text: "#7C2D12" },
  Dart:        { bg: "#E0F2FE", border: "#0284C7", text: "#0C4A6E" },
  "C++":       { bg: "#E0E7FF", border: "#4338CA", text: "#1E1B4B" },
  Java:        { bg: "#FEF3C7", border: "#D97706", text: "#78350F" },
  React:       { bg: "#ECFEFF", border: "#0E7490", text: "#164E63" },
  Vue:         { bg: "#DCFCE7", border: "#16A34A", text: "#14532D" },
  Angular:     { bg: "#FFE4E6", border: "#E11D48", text: "#881337" },
  Flutter:     { bg: "#BFDBFE", border: "#1D4ED8", text: "#1E3A8A" },
  "Node.js":   { bg: "#D1FAE5", border: "#15803D", text: "#14532D" },
  Django:      { bg: "#D1FAE5", border: "#047857", text: "#064E3B" },
  Laravel:     { bg: "#FFE4E6", border: "#BE123C", text: "#881337" },
  Docker:      { bg: "#DBEAFE", border: "#1D4ED8", text: "#1E3A8A" },
  Ruby:        { bg: "#FFE4E6", border: "#DC2626", text: "#7F1D1D" },
  "C#":        { bg: "#EDE9FE", border: "#6D28D9", text: "#3B0764" },
  PHP:         { bg: "#E0E7FF", border: "#6366F1", text: "#1E1B4B" },
  Svelte:      { bg: "#FFEDD5", border: "#C2410C", text: "#7C2D12" },
};

// Fallback for unknown tech
export function getTechPalette(name: string) {
  return TECH_PALETTE[name] || { bg: "#F1F5F9", border: "#94A3B8", text: "#334155" };
}

export const CATEGORIES  = ["All", "Language", "Framework", "Tool", "Concept"] as const;
export const ROLES       = ["All", "Student", "Dev"] as const;
export const TIME_RANGES = ["Today", "This Week", "This Month"] as const;
