import { useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";

const About = () => {
  useEffect(() => { document.title = "About · PinResQ"; }, []);
  return (
    <AppShell>
      <div className="container max-w-3xl pt-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">About PinResQ</h1>
        <p className="text-muted-foreground text-lg">
          PinResQ is a smart emergency response platform that connects people in need with nearby
          volunteers and resources, ensuring faster help when it matters most.
        </p>

        <div className="mt-8 grid sm:grid-cols-3 gap-4">
          {[
            { t: "Our Mission", b: "Make every community safer through faster, smarter response." },
            { t: "How It Works", b: "Report incidents with one tap. Trained volunteers respond in minutes." },
            { t: "Built With Care", b: "Designed for accessibility, reliability, and real-world emergencies." },
          ].map((c) => (
            <div key={c.t} className="rounded-2xl border border-border bg-card p-5 shadow-card">
              <div className="font-semibold mb-1">{c.t}</div>
              <p className="text-sm text-muted-foreground">{c.b}</p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
};

export default About;
