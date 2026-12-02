import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { RefreshCw, Sparkles, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/planner/AppShell";
import { Bar, GeneratingOverlay, PriorityBadge, SessionRow, SubjectIcon } from "@/components/planner/bits";
import { actions, usePlanner } from "@/lib/planner/store";
import { buildWorkItems, daysUntil, fmtDur, insights, overallPrep, todayStr } from "@/lib/planner/engine";
import { toast } from "sonner";
import { BADGES, unlocked } from "@/lib/planner/badges";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — AI Study Planner" },
      { name: "description", content: "Today's AI study plan, priorities, exam countdowns and insights." },
      { property: "og:title", content: "Dashboard — AI Study Planner" },
      { property: "og:description", content: "Your personalised study dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Dashboard() {
  const s = usePlanner();
  const [gen, setGen] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const t = todayStr();
  const plan = s.plans[t] ?? [];
  const study = plan.filter((x) => x.kind === "study");
  const items = buildWorkItems(s);
  const done = s.tasks.filter((x) => x.progress >= 100).length;
  const missed = study.some((x) => x.status === "missed");
  const exams = s.subjects.filter((x) => x.examDate && daysUntil(x.examDate) >= 0).sort((a, b) => daysUntil(a.examDate) - daysUntil(b.examDate));
  const stats = [
    { e: "📚", label: "Active Subjects", v: s.subjects.length },
    { e: "⏱️", label: "Today's Study Time", v: fmtDur(study.reduce((a, x) => a + x.end - x.start, 0)) },
    { e: "🔥", label: "Current Streak", v: `${s.streak} days` },
    { e: "✅", label: "Tasks Completed", v: `${done}/${s.tasks.length}` },
    { e: "📈", label: "Overall Preparation", v: `${overallPrep(s.subjects)}%` },
  ];

  return (
    <AppShell>
      {gen && <GeneratingOverlay onDone={() => { actions.generateToday(); setGen(false); toast.success("Your plan is ready"); }} />}
      <div className="animate-rise">
        <h1 className="text-2xl font-bold sm:text-3xl">{greeting()}, {s.name} 👋</h1>
        <p className="mt-1 text-muted-foreground">Let's make today's study time count.</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((x, i) => (
          <div key={x.label} className={`surface lift p-4 animate-rise ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`} style={{ animationDelay: `${i * 50}ms` }}>
            <p className="text-xl">{x.e}</p>
            <p className="mt-2 font-display text-2xl font-bold">{x.v}</p>
            <p className="text-xs text-muted-foreground">{x.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="surface p-5 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold">Today's plan</h2>
              <p className="text-xs text-muted-foreground">{study.filter((x) => x.status === "done").length}/{study.length} sessions done</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => { actions.replanToday(); toast("Plan re-optimised", { description: missed ? "Missed work has been redistributed into your remaining time and future days." : "Remaining sessions recalculated from now." }); }}>
                <RefreshCw className="size-3.5" /> Re-plan
              </Button>
              <Button size="sm" className="bg-gradient-primary" onClick={() => setGen(true)}><Sparkles className="size-3.5" /> Generate</Button>
            </div>
          </div>
          {missed && <p className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">You missed a session. Hit Re-plan and the AI will shift that work.</p>}
          <div className="mt-4 space-y-2">
            {plan.length ? plan.map((x) => <SessionRow key={x.id} s={x} subject={s.subjects.find((y) => y.id === x.subjectId)} />) : (
              <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                No sessions yet. {s.subjects.length ? "Click Generate to build today's plan." : <Link to="/subjects" className="text-primary underline">Add a subject first.</Link>}
              </div>
            )}
          </div>
        </section>

        <div className="space-y-6 lg:col-span-2">
          <section className="surface p-5">
            <h2 className="text-lg font-bold">AI priority ranking</h2>
            <div className="mt-3 space-y-2">
              {items.slice(0, 5).map((it) => {
                const sub = s.subjects.find((x) => x.id === it.subjectId);
                return (
                  <div key={it.key} className="rounded-xl border">
                    <button className="flex w-full items-center gap-3 p-3 text-left" onClick={() => setOpen(open === it.key ? null : it.key)}>
                      <SubjectIcon subject={sub} className="size-8 text-xs" />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">{it.label}</span>
                      <PriorityBadge level={it.level} score={it.score} />
                      <ChevronDown className={`size-4 text-muted-foreground transition ${open === it.key ? "rotate-180" : ""}`} />
                    </button>
                    {open === it.key && (
                      <div className="border-t px-3 pb-3 pt-2 text-sm animate-rise">
                        <p className="font-medium">Why?</p>
                        <ul className="mt-1 list-inside list-disc text-muted-foreground">{it.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                          {Object.entries(it.parts).map(([k, v]) => (
                            <div key={k}><div className="flex justify-between capitalize text-muted-foreground"><span>{k}</span><span>{Math.round(v)}</span></div><Bar value={v} className="mt-1 h-1.5" /></div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="surface p-5">
            <h2 className="text-lg font-bold">Exam countdown</h2>
            <div className="mt-3 space-y-3">
              {exams.length ? exams.map((x) => (
                <div key={x.id} className="flex items-center gap-3">
                  <SubjectIcon subject={x} />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between text-sm"><span className="font-medium">{x.name}</span><span className="text-muted-foreground">{x.prep}% ready</span></div>
                    <Bar value={x.prep} className="mt-1.5" tone={x.prep < 50 ? "High" : x.prep < 75 ? "Medium" : "Low"} />
                  </div>
                  <div className="text-right"><p className="font-display text-xl font-bold">{daysUntil(x.examDate)}</p><p className="text-[10px] uppercase text-muted-foreground">days</p></div>
                </div>
              )) : <p className="text-sm text-muted-foreground">No upcoming exams.</p>}
            </div>
          </section>

          <section className="surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Streak & badges</h2>
              <span className="text-xs text-muted-foreground">{unlocked(s).length}/{BADGES.length} unlocked</span>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-muted p-3">
              <span className="text-3xl">🔥</span>
              <div className="flex-1">
                <p className="font-display text-xl font-bold">{s.streak}-day streak</p>
                <p className="text-xs text-muted-foreground">{s.lastStudyDate === t ? "You've studied today — streak safe!" : "Complete a session today to keep it going."}</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {BADGES.map((b) => {
                const v = Math.min(b.goal, b.value(s)), ok = v >= b.goal;
                return (
                  <div key={b.id} title={`${b.name}: ${b.desc}`} className={`flex flex-col items-center rounded-xl border p-2 text-center ${ok ? "border-primary/40 bg-primary/5" : "opacity-50 grayscale"}`}>
                    <span className="text-2xl">{b.emoji}</span>
                    <span className="mt-1 text-[10px] font-semibold leading-tight">{b.name}</span>
                    {!ok && <Bar value={(v / b.goal) * 100} className="mt-1 h-1" />}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-accent p-5 text-accent-foreground">
            <h2 className="flex items-center gap-2 text-lg font-bold"><Sparkles className="size-4" /> AI insights</h2>
            <ul className="mt-3 space-y-2 text-sm">{insights(s).map((i) => <li key={i}>• {i}</li>)}</ul>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
