import { Briefcase, Phone, Shield } from "lucide-react";

const tips = [
  { icon: Briefcase, text: "Keep a basic first aid kit at home and in your car.", color: "text-stat-red-fg bg-stat-red-bg" },
  { icon: Phone, text: "In an emergency, call and stay calm.", color: "text-stat-green-fg bg-stat-green-bg" },
  { icon: Shield, text: "Help others if it's safe to do so.", color: "text-stat-blue-fg bg-stat-blue-bg" },
];

export function SafetyTips() {
  return (
    <aside className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Safety Tips</h3>
        <button className="text-sm font-semibold text-primary hover:underline">View All</button>
      </div>
      <ul className="space-y-4">
        {tips.map((t) => {
          const Icon = t.icon;
          return (
            <li key={t.text} className="flex items-start gap-3">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${t.color}`}>
                <Icon className="h-4 w-4" />
              </span>
              <p className="text-sm text-foreground/80 leading-snug">{t.text}</p>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
