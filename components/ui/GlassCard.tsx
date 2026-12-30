import { cn } from "@/lib/utils";
import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "blue" | "orange" | "clay";
}

const CLASS: Record<NonNullable<CardProps["variant"]>, string> = {
  default: "card-lg",
  blue:    "card-blue",
  orange:  "card-orange",
  clay:    "card-clay",
};

export default function GlassCard({ children, className, variant = "default", ...rest }: CardProps) {
  return (
    <div className={cn(CLASS[variant], className)} {...rest}>
      {children}
    </div>
  );
}
