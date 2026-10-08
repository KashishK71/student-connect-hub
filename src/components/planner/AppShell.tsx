import { Link } from "@tanstack/react-router";
import { LayoutDashboard, BookOpen, ListChecks, CalendarDays, BarChart3, Settings, Moon, Sun, Sparkles } from "lucide-react";
import { actions, usePlanner } from "@/lib/planner/store";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/subjects", label: "Subjects", icon: BookOpen },
  { to: "/tasks", label: "Tasks", icon: ListChecks },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
      <span className="flex size-8 items-center justify-center rounded-lg bg-gradient-primary shadow-glow">
        <Sparkles className="size-4 text-primary-foreground" />
      </span>
      AI Study Planner
    </Link>
  );
}

export function ThemeToggle() {
  const s = usePlanner();
  return (
    <button onClick={actions.toggleTheme} aria-label="Toggle dark mode" className="rounded-lg border p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground">
      {s.theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const s = usePlanner();
  const lvl = Math.floor(s.xp / 500) + 1;
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-sidebar p-5 lg:flex">
        <Logo />
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}>
              <Icon className="size-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="surface flex items-center gap-3 p-3">
          <span className="flex size-9 items-center justify-center rounded-full bg-gradient-primary font-display font-bold text-primary-foreground">{s.name.charAt(0)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{s.name}</p>
            <p className="text-xs text-muted-foreground">Level {lvl} · {s.xp} XP</p>
          </div>
          <ThemeToggle />
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/85 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/settings" className="flex size-8 items-center justify-center rounded-full bg-gradient-primary text-sm font-bold text-primary-foreground">{s.name.charAt(0)}</Link>
        </div>
      </header>

      <main className="px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:px-10 lg:pb-12 lg:pt-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 backdrop-blur lg:hidden">
        {NAV.slice(0, 5).map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground" activeProps={{ className: "text-primary" }}>
            <Icon className="size-5" /> {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
