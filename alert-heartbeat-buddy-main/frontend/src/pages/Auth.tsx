import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, MapPin, User as UserIcon, HeartHandshake, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { dashboardForRole } from "@/components/RoleRoute";
import { toast } from "@/hooks/use-toast";
import type { UserRole } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(6, "At least 6 characters").max(128),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  password: z.string().min(6, "At least 6 characters").max(128),
  role: z.enum(["user", "volunteer", "admin"]),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

const ROLE_OPTIONS: { id: UserRole; label: string; description: string; icon: typeof UserIcon }[] = [
  { id: "user", label: "Citizen", description: "Report emergencies", icon: UserIcon },
  { id: "volunteer", label: "Volunteer", description: "Respond to incidents nearby", icon: HeartHandshake },
  { id: "admin", label: "Ambulance / Admin", description: "Triage and dispatch", icon: ShieldCheck },
];

const Auth = () => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();
  const requestedFrom = (location.state as { from?: string } | null)?.from;

  document.title = mode === "login" ? "Sign in · PinResQ" : "Create account · PinResQ";

  const loginForm = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", role: "user" },
  });

  const selectedRole = registerForm.watch("role");

  const redirectAfterAuth = (role: UserRole) => {
    // Honour the page the user was trying to reach, but only if their role allows it.
    if (requestedFrom && requestedFrom !== "/auth") {
      const roleHomes: Record<UserRole, string> = {
        admin: "/admin",
        volunteer: "/volunteer",
        user: "/dashboard",
      };
      const restricted = ["/dashboard", "/admin", "/volunteer"];
      const allowed = restricted.includes(requestedFrom) ? requestedFrom === roleHomes[role] : true;
      if (allowed) {
        navigate(requestedFrom, { replace: true });
        return;
      }
    }
    navigate(dashboardForRole(role), { replace: true });
  };

  const onLogin = async (v: LoginValues) => {
    try {
      const result = await login(v.email, v.password);
      toast({ title: "Welcome back", description: "You're signed in." });
      redirectAfterAuth(result.role);
    } catch (err) {
      toast({ title: "Sign in failed", description: (err as Error).message, variant: "destructive" });
    }
  };

  const onRegister = async (v: RegisterValues) => {
    try {
      const result = await register({
        name: v.name,
        email: v.email,
        password: v.password,
        phone: v.phone || undefined,
        role: v.role,
      });
      toast({ title: "Account created", description: "You're now signed in." });
      redirectAfterAuth(result.role);
    } catch (err) {
      toast({ title: "Couldn't create account", description: (err as Error).message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      {/* Brand panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-hero-side p-12">
        <Link to="/" className="flex items-center gap-2">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-cta">
              <span className="text-xl font-bold leading-none">+</span>
            </div>
            <MapPin className="absolute -bottom-1 -right-1 h-4 w-4 fill-primary text-primary" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-extrabold text-lg">
              PIN<span className="text-primary">RESQ</span>
            </div>
            <div className="text-xs text-muted-foreground">Be a Lifeline. Save Lives.</div>
          </div>
        </Link>
        <div>
          <h2 className="text-4xl font-extrabold leading-tight text-foreground">
            Smart Emergency Response.
            <br />
            <span className="text-primary">Stronger Communities.</span>
          </h2>
          <p className="mt-4 text-muted-foreground max-w-md">
            Join thousands of community members responding faster, smarter, and together.
          </p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertTriangle className="h-4 w-4 text-primary" />
            Every second counts. Your report can save a life.
          </div>
          <div className="rounded-xl border border-border/60 bg-background/60 p-3 text-xs text-muted-foreground">
            <div className="font-semibold text-foreground mb-1">Demo accounts</div>
            <div>admin@pinresq.app · admin123</div>
            <div>volunteer@pinresq.app · volunteer123</div>
          </div>
        </div>
      </aside>

      {/* Form panel */}
      <section className="flex flex-col justify-center p-6 sm:p-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Link to="/" className="text-sm text-muted-foreground">← Back to home</Link>
          </div>

          <div className="inline-flex rounded-full bg-muted p-1 mb-6">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${
                  mode === m ? "bg-background text-foreground shadow-card" : "text-muted-foreground"
                }`}
              >
                {m === "login" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {mode === "login" ? "Sign in to report and track emergencies." : "Join PinResQ and help your community."}
          </p>

          {mode === "login" ? (
            <form onSubmit={loginForm.handleSubmit(onLogin)} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" {...loginForm.register("email")} />
                {loginForm.formState.errors.email && (
                  <p className="text-xs text-destructive">{loginForm.formState.errors.email.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" autoComplete="current-password" {...loginForm.register("password")} />
                {loginForm.formState.errors.password && (
                  <p className="text-xs text-destructive">{loginForm.formState.errors.password.message}</p>
                )}
              </div>
              <Button type="submit" variant="emergency" size="lg" className="w-full" disabled={loginForm.formState.isSubmitting}>
                {loginForm.formState.isSubmitting ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(onRegister)} className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label>Sign up as</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {ROLE_OPTIONS.map((r) => {
                    const active = selectedRole === r.id;
                    const Icon = r.icon;
                    return (
                      <button
                        type="button"
                        key={r.id}
                        onClick={() => registerForm.setValue("role", r.id, { shouldValidate: true })}
                        className={`flex flex-col items-start gap-1 rounded-xl border-2 p-3 text-left transition-all ${
                          active ? "border-primary bg-primary-soft" : "border-border bg-card hover:border-primary/50"
                        }`}
                      >
                        <Icon className={`h-4 w-4 ${active ? "text-primary" : "text-muted-foreground"}`} />
                        <div className="text-sm font-semibold text-foreground">{r.label}</div>
                        <div className="text-[11px] text-muted-foreground leading-tight">{r.description}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" autoComplete="name" {...registerForm.register("name")} />
                {registerForm.formState.errors.name && (
                  <p className="text-xs text-destructive">{registerForm.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">Email</Label>
                <Input id="reg-email" type="email" autoComplete="email" {...registerForm.register("email")} />
                {registerForm.formState.errors.email && (
                  <p className="text-xs text-destructive">{registerForm.formState.errors.email.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input id="phone" type="tel" autoComplete="tel" {...registerForm.register("phone")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Password</Label>
                <Input id="reg-password" type="password" autoComplete="new-password" {...registerForm.register("password")} />
                {registerForm.formState.errors.password && (
                  <p className="text-xs text-destructive">{registerForm.formState.errors.password.message}</p>
                )}
              </div>
              <Button type="submit" variant="emergency" size="lg" className="w-full" disabled={registerForm.formState.isSubmitting}>
                {registerForm.formState.isSubmitting ? "Creating account…" : "Create account"}
              </Button>
            </form>
          )}

          <p className="mt-6 text-xs text-muted-foreground text-center">
            By continuing you agree to PinResQ's terms and privacy policy.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Auth;
