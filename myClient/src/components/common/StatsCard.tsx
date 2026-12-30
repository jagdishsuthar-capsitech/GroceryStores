import type { ReactNode } from "react";

interface StatsCardProps {
  label: string;
  value: number | string;
  description: string;
  icon: ReactNode;
  tone?: "green" | "blue" | "amber" | "violet";
}

export default function StatsCard({
  label,
  value,
  description,
  icon,
  tone = "green",
}: StatsCardProps) {
  return (
    <article className="stats-card">
      <div className={`stats-card-icon tone-${tone}`}>{icon}</div>
      <div className="stats-card-label">{label}</div>
      <div className="stats-card-value">{value}</div>
      <div className="stats-card-description">{description}</div>
    </article>
  );
}
