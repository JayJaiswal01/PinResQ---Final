import { NavLink, useNavigate } from "react-router-dom";
import { Home, BarChart3, BookOpen, User as UserIcon, Plus, ShieldCheck, HeartHandshake } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { dashboardForRole } from "@/components/RoleRoute";

/**
 * Mobile-only bottom navigation with a prominent emergency-report button
 * raised above the bar — matches the reference design exactly.
 */
export function MobileBottomNav() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dashHref = user ? dashboardForRole(user.role) : "/dashboard";
  const DashIcon =
    user?.role === "admin" ? ShieldCheck : user?.role === "volunteer" ? HeartHandshake : BarChart3;
  const dashLabel =
    user?.role === "admin" ? "Admin" : user?.role === "volunteer" ? "Respond" : "Dashboard";

  const items = [
    { to: "/", label: "Home", icon: Home },
    { to: dashHref, label: dashLabel, icon: DashIcon },
    { to: "/resources", label: "Resources", icon: BookOpen },
    { to: "/profile", label: "Profile", icon: UserIcon },
  ] as const;

  return (
    <nav
      aria-label="Primary"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <div className="relative grid grid-cols-5 h-16">
        <BottomItem item={items[0]} />
        <BottomItem item={items[1]} />

        {/* Center prominent emergency button */}
        <div className="flex items-start justify-center">
          <button
            onClick={() => navigate("/report")}
            aria-label="Report emergency"
            className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-cta animate-pulse-ring transition-transform hover:scale-105"
          >
            <Plus className="h-7 w-7" strokeWidth={2.5} />
          </button>
        </div>

        <BottomItem item={items[2]} />
        <BottomItem item={items[3]} />
      </div>
    </nav>
  );
}

function BottomItem({ item }: { item: { to: string; label: string; icon: React.ComponentType<{ className?: string }> } }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      end={item.to === "/"}
      className={({ isActive }) =>
        `flex flex-col items-center justify-center gap-1 text-[10px] font-medium ${
          isActive ? "text-primary" : "text-muted-foreground"
        }`
      }
    >
      <Icon className="h-5 w-5" />
      {item.label}
    </NavLink>
  );
}
