import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, Car, Flame, HeartPulse, MoreHorizontal, MapPin, Loader2, Camera, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AppShell } from "@/components/layout/AppShell";
import { LocationPickerMap } from "@/components/reports/LocationPickerMap";
import { useAuth } from "@/context/AuthContext";
import { reportsService } from "@/lib/services";
import { toast } from "@/hooks/use-toast";
import type { EmergencyType, ReportPriority } from "@/lib/types";

const types: { id: EmergencyType; label: string; icon: typeof Car; color: string; priority: ReportPriority }[] = [
  { id: "Medical",  label: "Medical",  icon: HeartPulse,      color: "bg-stat-red-bg text-stat-red-fg",       priority: "high"   },
  { id: "Accident", label: "Accident", icon: Car,             color: "bg-stat-blue-bg text-stat-blue-fg",     priority: "high"   },
  { id: "Fire",     label: "Fire",     icon: Flame,           color: "bg-stat-purple-bg text-stat-purple-fg", priority: "medium" },
  { id: "Other",    label: "Other",    icon: MoreHorizontal,  color: "bg-muted text-muted-foreground",        priority: "low"    },
];

const schema = z.object({
  type: z.enum(["Accident", "Fire", "Medical", "Other"]),
  description: z.string().trim().min(10, "Add a few more details (10+ chars)").max(1000),
  latitude: z.number().refine((n) => Number.isFinite(n), "Location required"),
  longitude: z.number().refine((n) => Number.isFinite(n), "Location required"),
  locationLabel: z.string().trim().max(120).optional(),
});
type FormValues = z.infer<typeof schema>;

const Report = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [locating, setLocating] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [hasImage, setHasImage] = useState(false);

  useEffect(() => { document.title = "Report Emergency · PinResQ"; }, []);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: "Medical", description: "", latitude: NaN, longitude: NaN, locationLabel: "" },
  });

  const selectedType = form.watch("type");
  const lat = form.watch("latitude");
  const lng = form.watch("longitude");

  const fetchLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: "Geolocation unsupported", description: "Your browser cannot share location.", variant: "destructive" });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        form.setValue("latitude", Number(pos.coords.latitude.toFixed(6)), { shouldValidate: true });
        form.setValue("longitude", Number(pos.coords.longitude.toFixed(6)), { shouldValidate: true });
        if (!form.getValues("locationLabel") || form.getValues("locationLabel").includes(",")) {
          fetchReverseGeocode(pos.coords.latitude, pos.coords.longitude);
        }
        setLocating(false);
        toast({ title: "Location captured", description: "GPS coordinates added to your report." });
      },
      (err) => {
        setLocating(false);
        toast({ title: "Couldn't get location", description: err.message, variant: "destructive" });
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 5000 },
    );
  };

  const fetchReverseGeocode = async (la: number, ln: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${la}&lon=${ln}`);
      const data = await res.json();
      if (data.display_name) {
        form.setValue("locationLabel", data.display_name.split(",").slice(0, 3).join(","), { shouldValidate: true });
      }
    } catch (err) {
      console.error("Geocode error:", err);
    }
  };

  const onSubmit = async (v: FormValues) => {
    if (!user) {
      navigate("/auth", { state: { from: "/report" } });
      return;
    }
    const meta = types.find((t) => t.id === v.type)!;
    try {
      await reportsService.create({
        type: v.type,
        description: v.description,
        latitude: v.latitude,
        longitude: v.longitude,
        priority: meta.priority,
        locationLabel: v.locationLabel || undefined,
        confirmed,
        user,
      });
      toast({ title: "Report submitted", description: "Help is on the way. Stay safe." });
      navigate("/map");
    } catch (err) {
      toast({ title: "Submission failed", description: (err as Error).message, variant: "destructive" });
    }
  };

  return (
    <AppShell>
      <div className="container max-w-2xl pt-6 lg:pt-10">
        <div className="rounded-2xl bg-stat-red-bg p-4 flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 text-primary" />
            <div>
              <div className="font-semibold text-foreground">Every second counts.</div>
              <div className="text-xs text-muted-foreground">Your report can save a life.</div>
            </div>
          </div>
          <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">SOS</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold mb-1">Report Emergency</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Provide accurate details so volunteers can respond quickly.
        </p>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Label className="mb-3 block">Select Emergency Type</Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {types.map((t) => {
                const active = selectedType === t.id;
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => form.setValue("type", t.id, { shouldValidate: true })}
                    className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-all ${
                      active ? "border-primary bg-primary-soft" : "border-border bg-card hover:border-primary/50"
                    }`}
                  >
                    <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${t.color}`}>
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="text-sm font-semibold text-foreground">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Location</Label>
            <button
              type="button"
              onClick={fetchLocation}
              className="flex w-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 hover:border-primary transition-colors"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
              </span>
              <span className="text-sm font-medium text-foreground">
                {locating ? "Fetching your location…" : "Use current location"}
              </span>
            </button>

            <div className="mt-3">
              <LocationPickerMap
                latitude={lat}
                longitude={lng}
                onChange={(la, ln) => {
                  form.setValue("latitude", la, { shouldValidate: true });
                  form.setValue("longitude", ln, { shouldValidate: true });
                  fetchReverseGeocode(la, ln);
                }}
              />
            </div>
            {Number.isFinite(lat) && Number.isFinite(lng) && (
              <div className="mt-2 flex items-center gap-3 rounded-xl bg-muted px-4 py-3">
                <MapPin className="h-4 w-4 text-primary" />
                <div className="text-xs">
                  <div className="font-semibold text-foreground">{form.getValues("locationLabel") || "Captured location"}</div>
                  <div className="text-muted-foreground">{lat}, {lng}</div>
                </div>
              </div>
            )}
            {form.formState.errors.latitude && (
              <p className="mt-2 text-xs text-destructive">Tap "Use current location" to share GPS coordinates.</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="desc">Describe the situation</Label>
            <Textarea
              id="desc"
              rows={5}
              placeholder="Provide as many details as possible…"
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <Label className="mb-2 block">Upload Incident Photo</Label>
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setHasImage(!hasImage)}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-xl border border-dashed py-4 text-sm transition-all ${
                    hasImage ? "border-primary bg-primary-soft text-primary" : "border-border bg-card text-muted-foreground hover:border-primary"
                  }`}
                >
                  <Camera className="h-4 w-4" /> {hasImage ? "Photo selected" : "Take Photo"}
                </button>
                <button 
                  type="button"
                  onClick={() => setHasImage(!hasImage)}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-xl border border-dashed py-4 text-sm transition-all ${
                    hasImage ? "border-primary bg-primary-soft text-primary" : "border-border bg-card text-muted-foreground hover:border-primary"
                  }`}
                >
                  <ImageIcon className="h-4 w-4" /> {hasImage ? "Photo selected" : "Gallery"}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2 rounded-xl border border-border bg-card p-4">
              <input 
                type="checkbox" 
                id="confirm" 
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="h-5 w-5 rounded border-gray-300 text-primary focus:ring-primary" 
              />
              <label htmlFor="confirm" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                I confirm this is a real emergency
              </label>
            </div>

            {(!hasImage && !confirmed) && (
              <p className="text-[11px] text-destructive font-medium italic">
                * Please upload a photo or check the confirmation box to submit.
              </p>
            )}
          </div>

          <Button 
            type="submit" 
            variant="emergency" 
            size="xl" 
            className="w-full" 
            disabled={form.formState.isSubmitting || (!hasImage && !confirmed)}
          >
            {form.formState.isSubmitting ? "Submitting…" : "Submit Report"}
          </Button>
        </form>
      </div>
    </AppShell>
  );
};

export default Report;
