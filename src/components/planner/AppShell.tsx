import { Link } from "@tanstack/react-router";
import { LayoutDashboard, BookOpen, ListChecks, CalendarDays, BarChart3, Settings, Moon, Sun, Sparkles, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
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
    <Button variant="outline" size="icon" onClick={actions.toggleTheme} aria-label="Toggle dark mode" className="size-11">
      {s.theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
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

      <header className="sticky top-0 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b bg-background/85 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Sheet>
            <SheetTrigger asChild><Button variant="outline" size="icon" className="size-11" aria-label="Open navigation menu"><Menu className="size-5" /></Button></SheetTrigger>
            <SheetContent side="left" className="w-[min(88vw,320px)] p-5">
              <SheetHeader className="text-left"><SheetTitle><Logo /></SheetTitle></SheetHeader>
              <nav className="mt-6 flex flex-col gap-1">
                {NAV.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}>
                    <Icon className="size-4" /> {label}
                  </Link>
                ))}
              </nav>
              <div className="mt-8 border-t pt-4 text-sm text-muted-foreground">{s.name} · Level {lvl}</div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="px-4 pb-28 pt-6 sm:px-6 lg:ml-64 lg:px-10 lg:pb-12 lg:pt-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 backdrop-blur lg:hidden">
        {NAV.slice(0, 5).map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="flex min-h-11 flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium text-muted-foreground" activeProps={{ className: "text-primary" }}>
            <Icon className="size-5" /> {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
