import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import heroHeart from "@/assets/hero-heart.jpg";

interface Slide {
  badge: string;
  title: string;
  body: string;
}

const slides: Slide[] = [
  {
    badge: "DID YOU KNOW?",
    title: "Quick first aid can save up to 7 out of 10 lives in emergencies.",
    body: "Immediate care before professional help arrives can make all the difference.",
  },
  {
    badge: "STAY AWARE",
    title: "Knowing CPR doubles a cardiac arrest victim's chance of survival.",
    body: "A few minutes of training can make you someone's lifeline.",
  },
  {
    badge: "BE PREPARED",
    title: "A ready-to-go first aid kit cuts response time in half.",
    body: "Keep one at home, in the car, and at your workplace.",
  },
];

export function HeroFactCarousel() {
  const [i, setI] = useState(0);
  const prev = () => setI((p) => (p - 1 + slides.length) % slides.length);
  const next = () => setI((p) => (p + 1) % slides.length);
  const slide = slides[i];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-hero-side p-6 sm:p-8 lg:p-10 min-h-[340px] lg:min-h-[440px]">
      <div className="grid h-full grid-cols-1 sm:grid-cols-2 items-center gap-4">
        <div className="order-2 sm:order-1">
          <div className="text-xs font-bold tracking-widest text-primary">{slide.badge}</div>
          <h3 className="mt-3 text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-tight text-foreground">
            {slide.title}
          </h3>
          <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-md">{slide.body}</p>
        </div>
        <div className="order-1 sm:order-2 flex justify-center">
          <img
            src={heroHeart}
            alt="Hands holding a heart with a medical cross — first aid illustration"
            width={420}
            height={420}
            className="w-48 sm:w-64 lg:w-[340px] h-auto select-none"
            draggable={false}
          />
        </div>
      </div>

      <button
        onClick={prev}
        aria-label="Previous tip"
        className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-card hover:bg-background"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={next}
        aria-label="Next tip"
        className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-card hover:bg-background"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Tip ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              idx === i ? "bg-primary w-6" : "bg-foreground/20 w-1.5"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
