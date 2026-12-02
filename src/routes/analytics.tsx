import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar as RBar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AppShell } from "@/components/planner/AppShell";
import { PageHeader } from "@/components/planner/bits";
import { usePlanner } from "@/lib/planner/store";
import { addDays, fmtDur, insights, todayStr } from "@/lib/planner/engine";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — AI Study Planner" },
      { name: "description", content: "Study hours, preparation by subject and streak analytics." },
      { property: "og:title", content: "Analytics — AI Study Planner" },
      { property: "og:description", content: "Understand how your study time is paying off." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Analytics,
});

const tip = { contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--popover-foreground)" } };

function Analytics() {
  const s = usePlanner();
  const t = todayStr();
  const daily = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(t, i - 13);
    return { day: new Date(d + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" }), hours: +((s.history[d] ?? 0) / 60).toFixed(1) };
  });
  const week = daily.slice(7).reduce((a, x) => a + x.hours, 0);
  const prep = s.subjects.map((x) => ({ name: x.name, prep: x.prep, color: `var(--${x.color})` }));
  const hours = s.subjects.map((x) => ({ name: x.name, value: x.hoursStudied, color: `var(--${x.color})` }));
  const badges = [
    { e: "🔥", t: "7-day streak", ok: s.streak >= 7 },
    { e: "📚", t: "10 tasks done", ok: s.tasks.filter((x) => x.progress >= 100).length >= 10 },
    { e: "⏱️", t: "30 hours studied", ok: s.subjects.reduce((a, x) => a + x.hoursStudied, 0) >= 30 },
    { e: "🎯", t: "A subject at 90%", ok: s.subjects.some((x) => x.prep >= 90) },
  ];

  return (
    <AppShell>
      <PageHeader title="Analytics" sub={`${week.toFixed(1)} hours studied this week · ${s.streak}-day streak`} />
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="surface p-5 lg:col-span-2">
          <h2 className="font-bold">Daily study hours</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <AreaChart data={daily}>
                <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} /><stop offset="100%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={28} />
                <Tooltip {...tip} />
                <Area type="monotone" dataKey="hours" stroke="var(--primary)" strokeWidth={2} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="surface p-5">
          <h2 className="font-bold">Time by subject</h2>
          <div className="h-48">
            <ResponsiveContainer>
              <PieChart><Pie data={hours} dataKey="value" innerRadius={45} outerRadius={75} paddingAngle={3}>{hours.map((h) => <Cell key={h.name} fill={h.color} />)}</Pie><Tooltip {...tip} /></PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="space-y-1 text-sm">{hours.map((h) => <li key={h.name} className="flex justify-between"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: h.color }} />{h.name}</span><span className="text-muted-foreground">{fmtDur(h.value * 60)}</span></li>)}</ul>
        </section>
        <section className="surface p-5 lg:col-span-2">
          <h2 className="font-bold">Preparation by subject</h2>
          <div className="mt-4 h-56">
            <ResponsiveContainer>
              <BarChart data={prep}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} width={28} />
                <Tooltip {...tip} cursor={{ fill: "var(--muted)" }} />
                <RBar dataKey="prep" radius={[8, 8, 0, 0]}>{prep.map((p) => <Cell key={p.name} fill={p.color} />)}</RBar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="space-y-6">
          <div className="surface p-5">
            <h2 className="font-bold">Achievements</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {badges.map((b) => <div key={b.t} className={`rounded-xl border p-3 text-center text-xs ${b.ok ? "" : "opacity-40 grayscale"}`}><p className="text-2xl">{b.e}</p>{b.t}</div>)}
            </div>
          </div>
          <div className="rounded-2xl bg-accent p-5 text-sm text-accent-foreground">
            <h2 className="font-bold">AI insights</h2>
            <ul className="mt-2 space-y-1.5">{insights(s).map((i) => <li key={i}>• {i}</li>)}</ul>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
