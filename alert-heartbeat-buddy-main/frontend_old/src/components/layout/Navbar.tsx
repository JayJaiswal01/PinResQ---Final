import { NavLink, Link, useLocation } from "react-router-dom";
import { Bell, User as UserIcon, Home, FileText, BarChart3, BookOpen, Users, Info, MapPin, LogOut, Menu, X, ShieldCheck, HeartHandshake } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { dashboardForRole } from "@/components/RoleRoute";
import type { UserRole } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const baseLinks = [
  { to: "/", label: "Home", icon: Home },
  { to: "/report", label: "Report", icon: FileText },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/volunteers", label: "Volunteers", icon: Users },
  { to: "/about", label: "About Us", icon: Info },
];

function linksForRole(role: UserRole | undefined) {
  if (role === "admin") {
    return [
      baseLinks[0],
      { to: "/admin", label: "Admin Panel", icon: ShieldCheck },
      baseLinks[3],
      baseLinks[4],
    ];
  }
  if (role === "volunteer") {
    return [
      baseLinks[0],
      { to: "/volunteer", label: "Volunteer Panel", icon: HeartHandshake },
      baseLinks[1],
      baseLinks[3],
      baseLinks[4],
    ];
  }
  // default user / signed-out
  return [
    baseLinks[0],
    baseLinks[1],
    { to: "/dashboard", label: "Dashboard", icon: BarChart3 },
    baseLinks[2],
    baseLinks[3],
    baseLinks[4],
  ];
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2 select-none">
      <div className="relative">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-cta">
          <span className="text-lg font-bold leading-none">+</span>
        </div>
        <MapPin className="absolute -bottom-1 -right-1 h-3.5 w-3.5 fill-primary text-primary" strokeWidth={2.5} />
      </div>
      <div className={compact ? "" : "leading-tight"}>
        <div className="font-extrabold tracking-tight text-foreground">
          PIN<span className="text-primary">RESQ</span>
        </div>
        {!compact && (
          <div className="text-[10px] font-medium text-muted-foreground -mt-0.5">
            Be a Lifeline. Save Lives.
          </div>
        )}
      </div>
    </Link>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navLinks = useMemo(() => linksForRole(user?.role), [user?.role]);
  const dashboardHref = user ? dashboardForRole(user.role) : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                [
                  "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Notifications" className="relative hidden sm:inline-flex">
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary" />
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Account menu">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                    <UserIcon className="h-5 w-5 text-muted-foreground" />
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="font-semibold">{user.name}</div>
                  <div className="text-xs font-normal text-muted-foreground">{user.email}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to={dashboardHref}>Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={logout} className="text-primary">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="emergency" size="sm" className="hidden sm:inline-flex">
              <Link to="/auth">Sign in</Link>
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Open navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-background animate-fade-up">
          <nav className="container flex flex-col py-3">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active = location.pathname === to || (to === "/" && location.pathname === "/");
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                    active ? "bg-primary-soft text-primary" : "text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
            {!user && (
              <Button asChild variant="emergency" className="mt-2">
                <Link to="/auth" onClick={() => setMobileOpen(false)}>Sign in</Link>
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
