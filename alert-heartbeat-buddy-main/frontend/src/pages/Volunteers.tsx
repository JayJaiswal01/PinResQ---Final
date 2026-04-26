import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { BadgeCheck, Star } from "lucide-react";

const Volunteers = () => {
  useEffect(() => { document.title = "Volunteers · PinResQ"; }, []);
  return (
    <AppShell>
      <div className="container max-w-3xl pt-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">Volunteers</h1>
        <p className="text-sm text-muted-foreground mb-6">Meet the heroes powering PinResQ.</p>

        <article className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary text-2xl font-bold">A</div>
            <div>
              <div className="text-lg font-extrabold">Amit Kumar</div>
              <div className="text-sm text-muted-foreground">Volunteer</div>
              <div className="mt-1 flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1"><Star className="h-4 w-4 text-amber-500 fill-amber-500" />4.8</span>
                <span className="text-muted-foreground">(24)</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-stat-green-bg px-2 py-0.5 text-xs font-semibold text-stat-green-fg">
                  <BadgeCheck className="h-3 w-3" /> Verified
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-4 border-y border-border py-4">
            <Stat value="25" label="Incidents Handled" />
            <Stat value="48" label="Hours Volunteered" />
            <Stat value="25" label="People Helped" />
          </div>

          <div className="mt-4">
            <h3 className="font-semibold mb-1">About Me</h3>
            <p className="text-sm text-muted-foreground">
              I am a certified first aid provider and actively help in emergencies.
            </p>
          </div>

          <div className="mt-4">
            <h3 className="font-semibold mb-2">Skills & Certifications</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">First Aid Certified <BadgeCheck className="h-4 w-4 text-stat-green-fg" /></li>
              <li className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">CPR Certified <BadgeCheck className="h-4 w-4 text-stat-green-fg" /></li>
              <li className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">Disaster Response Training <BadgeCheck className="h-4 w-4 text-stat-green-fg" /></li>
            </ul>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <Button asChild variant="outline-brand" className="flex-1">
              <Link to="/auth">Message</Link>
            </Button>
            <Button asChild variant="emergency" className="flex-1">
              <Link to="/report">Request Assistance</Link>
            </Button>
          </div>
        </article>
      </div>
    </AppShell>
  );
};

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-xl font-extrabold">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}

export default Volunteers;
