import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/planner/AppShell";
import { PageHeader, SessionRow, subjectColor } from "@/components/planner/bits";
import { usePlanner } from "@/lib/planner/store";
import { daysUntil, fmtDur, fmtTime, planWeek, todayStr } from "@/lib/planner/engine";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title: "Weekly Calendar — AI Study Planner" },
      { name: "description", content: "Your AI-generated study schedule for the week ahead." },
      { property: "og:title", content: "Weekly Calendar — AI Study Planner" },
      { property: "og:description", content: "See the whole week's study plan at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const s = usePlanner();
  const t = todayStr();
  const week = planWeek(s, t);
  const days = Object.keys(week);
  const [sel, setSel] = useState(t);
  const selPlan = week[sel] ?? [];

  return (
    <AppShell>
      <PageHeader title="Weekly calendar" sub="Future days update automatically as your priorities change." />
      <div className="grid grid-cols-7 gap-1.5 sm:gap-3">
        {days.map((d) => {
          const date = new Date(d + "T12:00:00");
          const study = week[d].filter((x) => x.kind === "study");
          const mins = study.reduce((a, x) => a + x.end - x.start, 0);
          const exam = s.subjects.find((x) => x.examDate === d);
          return (
            <button key={d} onClick={() => setSel(d)} className={`surface min-w-0 p-2 text-left transition sm:p-3 ${sel === d ? "ring-2 ring-ring" : "hover:bg-muted"}`}>
              <p className="text-[10px] uppercase text-muted-foreground sm:text-xs">{date.toLocaleDateString(undefined, { weekday: "short" })}</p>
              <p className="font-display text-lg font-bold">{date.getDate()}</p>
              <div className="mt-2 hidden space-y-1 sm:block">
                {study.slice(0, 4).map((x) => (
                  <div key={x.id} className="truncate rounded px-1.5 py-0.5 text-[11px] text-primary-foreground" style={{ background: subjectColor(s.subjects.find((y) => y.id === x.subjectId)) }}>
                    {x.label.split(" — ")[0]}
                  </div>
                ))}
              </div>
              <div className="mt-1 flex gap-0.5 sm:hidden">
                {study.slice(0, 4).map((x) => <span key={x.id} className="size-1.5 rounded-full" style={{ background: subjectColor(s.subjects.find((y) => y.id === x.subjectId)) }} />)}
              </div>
              <p className="mt-2 text-[10px] text-muted-foreground sm:text-xs">{fmtDur(mins)}</p>
              {exam && <p className="mt-1 truncate text-[10px] font-semibold text-high">📝 {exam.name}</p>}
            </button>
          );
        })}
      </div>

      <section className="surface mt-6 p-5">
        <h2 className="text-lg font-bold">
          {new Date(sel + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          {sel === t && <span className="ml-2 text-sm font-normal text-muted-foreground">Today</span>}
        </h2>
        <div className="mt-4 space-y-2">
          {selPlan.length ? selPlan.map((x) => <SessionRow key={x.id} s={x} subject={s.subjects.find((y) => y.id === x.subjectId)} interactive={sel === t} />)
            : <p className="text-sm text-muted-foreground">Nothing planned — all caught up! 🎉</p>}
        </div>
        {sel !== t && selPlan[0] && <p className="mt-4 text-xs text-muted-foreground">Starts {fmtTime(selPlan[0].start)} · {daysUntil(sel)} day(s) from now · preview, recalculated daily</p>}
      </section>
    </AppShell>
  );
}
