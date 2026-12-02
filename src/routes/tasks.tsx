import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppShell } from "@/components/planner/AppShell";
import { Bar, PageHeader, PriorityBadge, SubjectIcon } from "@/components/planner/bits";
import { actions, uid, usePlanner } from "@/lib/planner/store";
import { addDays, buildWorkItems, daysUntil, taskStatus, todayStr } from "@/lib/planner/engine";
import { TASK_TYPES, type Task, type TaskStatus } from "@/lib/planner/types";
import { toast } from "sonner";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "Tasks — AI Study Planner" },
      { name: "description", content: "Assignments, revision, practice and mock tests ranked by AI priority." },
      { property: "og:title", content: "Tasks — AI Study Planner" },
      { property: "og:description", content: "All your academic tasks, prioritised." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Tasks,
});

const STATUS: Record<TaskStatus, string> = { Completed: "🟢", "In Progress": "🟡", "Not Started": "⚪", Overdue: "🔴" };
const FILTERS = ["All", "In Progress", "Not Started", "Overdue", "Completed"] as const;

function Tasks() {
  const s = usePlanner();
  const [edit, setEdit] = useState<Task | null>(null);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const scores = Object.fromEntries(buildWorkItems(s).map((i) => [i.key, i]));
  const list = s.tasks
    .filter((t) => filter === "All" || taskStatus(t) === filter)
    .sort((a, b) => (scores[b.id]?.score ?? -1) - (scores[a.id]?.score ?? -1));
  const blank = (): Task => ({ id: uid(), title: "", subjectId: s.subjects[0]?.id ?? "", type: "Assignment", deadline: addDays(todayStr(), 7), estHours: 2, difficulty: "Medium", importance: 3, progress: 0 });

  return (
    <AppShell>
      <PageHeader title="Tasks" sub="Sorted by AI priority score.">
        <Button disabled={!s.subjects.length} onClick={() => setEdit(blank())}><Plus className="size-4" /> New task</Button>
      </PageHeader>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`shrink-0 rounded-full border px-3 py-1.5 text-sm transition ${filter === f ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>{f}</button>
        ))}
      </div>
      <div className="space-y-3">
        {!list.length && <div className="surface p-10 text-center text-muted-foreground">Nothing here. {filter === "All" ? "Add a task to get started." : ""}</div>}
        {list.map((t) => {
          const sub = s.subjects.find((x) => x.id === t.subjectId);
          const st = taskStatus(t);
          const it = scores[t.id];
          const d = daysUntil(t.deadline);
          return (
            <div key={t.id} className="surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <SubjectIcon subject={sub} />
                <div className="min-w-0">
                  <p className={`truncate font-medium ${st === "Completed" ? "line-through opacity-60" : ""}`}>{t.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {sub?.name} · {t.type} · {d < 0 ? `${-d}d overdue` : d === 0 ? "Due today" : `Due in ${d}d`} · {t.estHours}h · {STATUS[st]} {st}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 sm:w-72">
                <div className="flex-1">
                  <Slider value={[t.progress]} max={100} step={10} aria-label="Progress"
                    onValueChange={([v]) => actions.upsertTask({ ...t, progress: v })}
                    onValueCommit={([v]) => v === 100 && toast.success("Task completed! 🎉")} />
                  <p className="mt-1 text-xs text-muted-foreground">{t.progress}% done</p>
                </div>
                {it ? <PriorityBadge level={it.level} score={it.score} /> : <span className="text-xs text-low">Done</span>}
                <button aria-label="Edit" onClick={() => setEdit(t)} className="rounded p-1.5 text-muted-foreground hover:bg-muted"><Pencil className="size-4" /></button>
                <button aria-label="Delete" onClick={() => actions.deleteTask(t.id)} className="rounded p-1.5 text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{s.tasks.some((x) => x.id === edit?.id) ? "Edit task" : "New task"}</DialogTitle></DialogHeader>
          {edit && (
            <form className="space-y-4 text-sm" onSubmit={(e) => { e.preventDefault(); if (!edit.title.trim()) return; actions.upsertTask(edit); setEdit(null); toast.success("Saved — priorities recalculated"); }}>
              <Input placeholder="Task title" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} autoFocus />
              <div className="grid grid-cols-2 gap-3">
                <label>Subject<select className="mt-1 h-9 w-full rounded-md border bg-background px-2" value={edit.subjectId} onChange={(e) => setEdit({ ...edit, subjectId: e.target.value })}>{s.subjects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                <label>Type<select className="mt-1 h-9 w-full rounded-md border bg-background px-2" value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value as Task["type"] })}>{TASK_TYPES.map((x) => <option key={x}>{x}</option>)}</select></label>
                <label>Deadline<Input type="date" className="mt-1" value={edit.deadline} onChange={(e) => setEdit({ ...edit, deadline: e.target.value })} /></label>
                <label>Estimated hours<Input type="number" min={0.25} step={0.25} className="mt-1" value={edit.estHours} onChange={(e) => setEdit({ ...edit, estHours: Math.max(0.25, +e.target.value) })} /></label>
                <label>Difficulty<select className="mt-1 h-9 w-full rounded-md border bg-background px-2" value={edit.difficulty} onChange={(e) => setEdit({ ...edit, difficulty: e.target.value as Task["difficulty"] })}><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
                <label>Importance ({edit.importance}/5)<Slider className="mt-4" value={[edit.importance]} min={1} max={5} step={1} onValueChange={([v]) => setEdit({ ...edit, importance: v })} /></label>
              </div>
              <label className="block">Progress ({edit.progress}%)<Slider className="mt-3" value={[edit.progress]} max={100} step={10} onValueChange={([v]) => setEdit({ ...edit, progress: v })} /></label>
              <Bar value={edit.progress} className="h-1.5" />
              <Button type="submit" className="w-full">Save task</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
