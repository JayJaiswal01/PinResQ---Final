import { AlertTriangle, Users, CheckCircle2, Clock, type LucideIcon } from "lucide-react";

type ColorKey = "red" | "blue" | "green" | "purple";

interface StatCardProps {
  icon: LucideIcon;
  value: string;
  label: string;
  hint: string;
  color: ColorKey;
}

const colorMap: Record<ColorKey, { bg: string; fg: string; dot: string }> = {
  red:    { bg: "bg-stat-red-bg",    fg: "text-stat-red-fg",    dot: "bg-stat-red-fg" },
  blue:   { bg: "bg-stat-blue-bg",   fg: "text-stat-blue-fg",   dot: "bg-stat-blue-fg" },
  green:  { bg: "bg-stat-green-bg",  fg: "text-stat-green-fg",  dot: "bg-stat-green-fg" },
  purple: { bg: "bg-stat-purple-bg", fg: "text-stat-purple-fg", dot: "bg-stat-purple-fg" },
};

export function StatCard({ icon: Icon, value, label, hint, color }: StatCardProps) {
  const c = colorMap[color];
  return (
    <div className={`rounded-2xl ${c.bg} p-5`}>
      <div className="flex items-start gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-background/70 ${c.fg}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-3xl font-extrabold text-foreground leading-none">{value}</div>
          <div className="mt-1 text-sm font-medium text-foreground/80">{label}</div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
        <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
        {hint}
      </div>
    </div>
  );
}

export const liveOverviewStats: StatCardProps[] = [
  { icon: AlertTriangle, value: "24", label: "Active Incidents", hint: "5 require immediate attention", color: "red" },
  { icon: Users, value: "128", label: "Active Volunteers", hint: "18 on duty", color: "blue" },
  { icon: CheckCircle2, value: "86", label: "Resolved Today", hint: "Thank you, heroes!", color: "green" },
  { icon: Clock, value: "4.2 min", label: "Avg. Response Time", hint: "Faster than yesterday", color: "purple" },
];
