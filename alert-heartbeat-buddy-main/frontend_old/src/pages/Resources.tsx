import { useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { HeartPulse, Stethoscope, Phone, Truck, Shield, Flame } from "lucide-react";

const guides = [
  { icon: HeartPulse, title: "CPR Guide", subtitle: "Learn CPR step by step", color: "bg-stat-red-bg text-stat-red-fg" },
  { icon: Stethoscope, title: "Choking Relief", subtitle: "What to do in choking", color: "bg-stat-blue-bg text-stat-blue-fg" },
];

const numbers = [
  { icon: Phone, label: "National Emergency", number: "112", color: "text-stat-red-fg" },
  { icon: Truck, label: "Ambulance", number: "108", color: "text-stat-blue-fg" },
  { icon: Shield, label: "Police", number: "100", color: "text-stat-purple-fg" },
  { icon: Flame, label: "Fire Brigade", number: "101", color: "text-stat-red-fg" },
];

const Resources = () => {
  useEffect(() => { document.title = "Resources · PinResQ"; }, []);
  return (
    <AppShell>
      <div className="container max-w-3xl pt-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold">Resources</h1>
        <p className="text-sm text-muted-foreground mb-6">First-aid guides and emergency contacts.</p>

        <h2 className="font-semibold mb-3">First Aid Guides</h2>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {guides.map((g) => (
            <article key={g.title} className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${g.color}`}>
                <g.icon className="h-6 w-6" />
              </span>
              <div className="mt-3 font-semibold">{g.title}</div>
              <div className="text-xs text-muted-foreground">{g.subtitle}</div>
            </article>
          ))}
        </div>

        <h2 className="font-semibold mb-3">Emergency Numbers</h2>
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card shadow-card overflow-hidden">
          {numbers.map((n) => (
            <li key={n.label}>
              <a href={`tel:${n.number}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/50 transition-colors">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-muted ${n.color}`}>
                  <n.icon className="h-4 w-4" />
                </span>
                <span className="flex-1 font-medium">{n.label}</span>
                <span className="font-bold text-foreground">{n.number}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </AppShell>
  );
};

export default Resources;
