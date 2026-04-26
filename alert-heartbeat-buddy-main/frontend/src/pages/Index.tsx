import { Link } from "react-router-dom";
import { AlertTriangle, Map as MapIcon, Users, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/layout/AppShell";
import { HeroFactCarousel } from "@/components/home/HeroFactCarousel";
import { liveOverviewStats, StatCard } from "@/components/home/StatCard";
import { SafetyTips } from "@/components/home/SafetyTips";

const Index = () => {
  return (
    <AppShell>
      <section className="container pt-8 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Hero copy */}
          <div className="animate-fade-up">
            <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-extrabold leading-[1.05] tracking-tight text-foreground">
              Smart Emergency
              <br />
              Response.
              <br />
              <span className="text-primary">Stronger Communities.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base sm:text-lg text-muted-foreground">
              PinResQ connects people in need with nearby volunteers and resources,
              ensuring faster help when it matters most.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Button asChild variant="emergency" size="xl">
                <Link to="/report">
                  <AlertTriangle className="h-5 w-5" />
                  Report Emergency
                </Link>
              </Button>
              <Button asChild variant="outline-brand" size="xl">
                <Link to="/map">
                  <MapIcon className="h-5 w-5" />
                  View Live Map
                </Link>
              </Button>
            </div>
          </div>

          {/* Hero card */}
          <div className="animate-fade-up">
            <HeroFactCarousel />
          </div>
        </div>
      </section>

      {/* Volunteer banner */}
      <section className="container mt-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <div className="font-semibold text-foreground">Be a Hero in Someone's Story</div>
              <div className="text-sm text-muted-foreground">
                Join as a volunteer and help your community in times of need.
              </div>
            </div>
          </div>
          <Button asChild variant="outline-brand" className="sm:ml-auto">
            <Link to="/volunteers">Join as Volunteer</Link>
          </Button>
        </div>
      </section>

      {/* Live overview + safety tips */}
      <section className="container mt-8 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Live Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {liveOverviewStats.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>
        </div>
        <SafetyTips />
      </section>

      {/* Mobile-only emergency call CTA */}
      <section className="container mt-8 lg:hidden">
        <a
          href="tel:112"
          className="flex items-center justify-center gap-3 rounded-2xl bg-primary px-5 py-4 text-primary-foreground shadow-cta"
        >
          <Phone className="h-5 w-5" />
          <div className="text-left">
            <div className="text-xs font-semibold opacity-90">Emergency? Call Now</div>
            <div className="text-xl font-extrabold leading-none">112</div>
          </div>
        </a>
      </section>
    </AppShell>
  );
};

export default Index;
