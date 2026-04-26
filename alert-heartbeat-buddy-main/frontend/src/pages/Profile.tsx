import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, BadgeCheck, User as UserIcon, Activity, FileText, Award, Phone, Bell, HelpCircle, LogOut } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const items = [
  { icon: UserIcon, label: "Personal Information" },
  { icon: Activity, label: "My Activity" },
  { icon: FileText, label: "My Reports" },
  { icon: Award, label: "Certificates" },
  { icon: Phone, label: "Emergency Contacts" },
  { icon: Bell, label: "Notification Settings" },
  { icon: HelpCircle, label: "Help & Support" },
];

const Profile = () => {
  const { user, logout } = useAuth();
  useEffect(() => { document.title = "Profile · PinResQ"; }, []);

  return (
    <AppShell>
      <div className="container max-w-2xl pt-6">
        <h1 className="sr-only">Profile</h1>

        <section className="rounded-2xl bg-primary text-primary-foreground p-5 shadow-cta">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-foreground/15 text-2xl font-bold">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <div className="text-xl font-extrabold">{user?.name || "Guest"}</div>
              <div className="text-sm opacity-90 capitalize">{user?.role || "Volunteer"}</div>
              <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary-foreground/20 px-2 py-0.5 text-xs font-semibold">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </div>
            </div>
          </div>
        </section>

        <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-card shadow-card overflow-hidden">
          {items.map(({ icon: Icon, label }) => (
            <li key={label}>
              <button className="flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-muted/50 transition-colors">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-foreground">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="flex-1 font-medium">{label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>

        {user ? (
          <Button onClick={logout} variant="outline-brand" size="lg" className="mt-5 w-full text-primary">
            <LogOut className="h-4 w-4" /> Logout
          </Button>
        ) : (
          <Button asChild variant="emergency" size="lg" className="mt-5 w-full">
            <Link to="/auth">Sign in</Link>
          </Button>
        )}
      </div>
    </AppShell>
  );
};

export default Profile;
