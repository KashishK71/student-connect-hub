import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Brain, CalendarClock, RefreshCw, Target, LineChart, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, ThemeToggle } from "@/components/planner/AppShell";
import { Bar, PriorityBadge } from "@/components/planner/bits";
import { actions } from "@/lib/planner/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Study Planner — Tell us what to study, AI decides when" },
      { name: "description", content: "Turn your subjects, deadlines and exams into an optimized, adaptive study timetable powered by an AI priority engine." },
      { property: "og:title", content: "AI Study Planner" },
      { property: "og:description", content: "Tell us what you need to study. AI decides when and how." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Target, title: "Priority engine", text: "Every task is scored on deadline proximity, weakness, importance and effort." },
  { icon: CalendarClock, title: "Auto timetable", text: "Fits focused sessions and breaks into the hours you actually have." },
  { icon: RefreshCw, title: "Adaptive re-planning", text: "Missed a session? Work is redistributed and the change explained." },
  { icon: Lightbulb, title: "Explainable AI", text: "See exactly why Calculus beat Chemistry for tonight's slot." },
  { icon: LineChart, title: "Progress analytics", text: "Track hours, streaks and preparation trends per subject." },
  { icon: Brain, title: "Exam countdown", text: "Revision ramps up automatically as exam day approaches." },
];

function Landing() {
  const nav = useNavigate();
  return (
    <div className="min-h-screen bg-hero">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link to="/dashboard">Open demo</Link></Button>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 lg:grid-cols-2 lg:pt-20">
        <div className="animate-rise">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-low" /> Built for students juggling many subjects
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-[1.05] sm:text-6xl">
            Tell us what to study.<br /><span className="text-gradient">AI decides when & how.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Add your subjects, exams and free hours. Get a prioritised daily plan that adapts every time life happens.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" className="bg-gradient-primary shadow-glow" onClick={() => nav({ to: "/onboarding" })}>
              Get Started <ArrowRight className="size-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => { actions.reset(); nav({ to: "/dashboard" }); }}>Try the demo student</Button>
          </div>
        </div>

        <div className="surface relative p-5 animate-rise sm:p-6">
          <p className="text-sm text-muted-foreground">Tonight's plan · 6 PM – 10 PM</p>
          <div className="mt-4 space-y-3">
            {[
              ["Calculus — Derivatives", "6:00 – 6:50 PM", "High", 85],
              ["Programming Assignment 3", "7:00 – 7:36 PM", "Medium", 60],
              ["Electronics — Diodes", "7:46 – 8:36 PM", "Medium", 61],
              ["Calculus — Practice problems", "8:46 – 9:36 PM", "High", 85],
            ].map(([t, time, lv, sc]) => (
              <div key={t as string} className="flex items-center justify-between gap-3 rounded-xl border p-3">
                <div className="min-w-0"><p className="truncate font-medium">{t}</p><p className="text-xs text-muted-foreground">{time}</p></div>
                <PriorityBadge level={lv as "High"} score={sc as number} />
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-xl bg-accent p-4 text-sm text-accent-foreground">
            <p className="font-semibold">Why Calculus first?</p>
            <p className="mt-1 opacity-90">Exam in 10 days · Preparation only 40% · Hard subject</p>
            <Bar value={40} className="mt-3" tone="High" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <h2 className="text-3xl font-bold">Everything a busy semester needs</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="surface lift p-6">
              <Icon className="size-6 text-primary" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 rounded-3xl bg-gradient-primary p-10 text-center text-primary-foreground shadow-glow">
          <h2 className="text-3xl font-bold">Make today's study time count.</h2>
          <Button size="lg" variant="secondary" className="mt-6" onClick={() => nav({ to: "/onboarding" })}>Build my plan</Button>
        </div>
      </section>
    </div>
  );
}
