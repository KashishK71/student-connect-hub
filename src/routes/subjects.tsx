import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppShell } from "@/components/planner/AppShell";
import { Bar, PageHeader, PriorityBadge, SubjectIcon } from "@/components/planner/bits";
import { actions, uid, usePlanner } from "@/lib/planner/store";
import { daysUntil, level, subjectScore } from "@/lib/planner/engine";
import type { Subject } from "@/lib/planner/types";

export const Route = createFileRoute("/subjects")({
  head: () => ({
    meta: [
      { title: "My Subjects — AI Study Planner" },
      { name: "description", content: "Manage subjects, preparation levels, exam dates and topics." },
      { property: "og:title", content: "My Subjects — AI Study Planner" },
      { property: "og:description", content: "Track preparation and topics for every subject." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Subjects,
});

const COLORS = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];
const blank = (): Subject => ({ id: uid(), name: "", color: "chart-1", icon: "✦", prep: 50, difficulty: "Medium", importance: 3, topics: [], hoursStudied: 0 });

function Subjects() {
  const s = usePlanner();
  const [edit, setEdit] = useState<Subject | null>(null);
  const [topic, setTopic] = useState<Record<string, string>>({});

  return (
    <AppShell>
      <PageHeader title="My Subjects" sub="Your preparation feeds directly into the priority engine.">
        <Button onClick={() => setEdit(blank())}><Plus className="size-4" /> Add subject</Button>
      </PageHeader>

      {!s.subjects.length && <div className="surface p-10 text-center text-muted-foreground">No subjects yet — add your first one to get a plan.</div>}

      <div className="grid gap-4 md:grid-cols-2">
        {s.subjects.map((sub) => {
          const sc = subjectScore(s, sub.id);
          const recommended = Math.round(((100 - sub.prep) / 100) * 30);
          return (
            <div key={sub.id} className="surface lift p-5">
              <div className="flex items-start gap-3">
                <SubjectIcon subject={sub} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{sub.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {sub.difficulty} · Importance {sub.importance}/5 · {sub.examDate ? `Exam in ${daysUntil(sub.examDate)} days` : "No exam set"}
                  </p>
                </div>
                <PriorityBadge level={level(sc)} score={sc} />
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-sm"><span>Preparation</span><span className="font-semibold">{sub.prep}%</span></div>
                <Slider className="mt-2" value={[sub.prep]} max={100} step={5} onValueChange={([v]) => actions.upsertSubject({ ...sub, prep: v })} aria-label={`${sub.name} preparation`} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-muted p-2"><p className="font-display text-lg font-bold">{sub.hoursStudied}h</p>studied</div>
                <div className="rounded-lg bg-muted p-2"><p className="font-display text-lg font-bold">{recommended}h</p>recommended</div>
                <div className="rounded-lg bg-muted p-2"><p className="font-display text-lg font-bold">{sub.topics.filter((t) => !t.done).length}</p>topics left</div>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {sub.topics.map((t) => (
                  <button key={t.id} onClick={() => actions.upsertSubject({ ...sub, topics: sub.topics.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) })}
                    className={`group inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs transition ${t.done ? "bg-low/15 text-low line-through" : "hover:bg-muted"}`}>
                    {t.done ? "✓ " : ""}{t.name}
                    <X className="size-3 opacity-0 group-hover:opacity-60" onClick={(e) => { e.stopPropagation(); actions.upsertSubject({ ...sub, topics: sub.topics.filter((x) => x.id !== t.id) }); }} />
                  </button>
                ))}
              </div>
              <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const n = topic[sub.id]?.trim(); if (!n) return; actions.upsertSubject({ ...sub, topics: [...sub.topics, { id: uid(), name: n, done: false }] }); setTopic({ ...topic, [sub.id]: "" }); }}>
                <Input className="h-8 text-sm" placeholder="Add topic…" value={topic[sub.id] ?? ""} onChange={(e) => setTopic({ ...topic, [sub.id]: e.target.value })} />
                <Button size="sm" variant="outline" type="submit">Add</Button>
              </form>
              <Bar value={sub.topics.length ? (sub.topics.filter((t) => t.done).length / sub.topics.length) * 100 : 0} className="mt-3 h-1.5" />
              <div className="mt-4 flex justify-end gap-1">
                <Button size="sm" variant="ghost" onClick={() => setEdit(sub)}><Pencil className="size-3.5" /> Edit</Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => confirm(`Delete ${sub.name} and its tasks?`) && actions.deleteSubject(sub.id)}><Trash2 className="size-3.5" /></Button>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{s.subjects.some((x) => x.id === edit?.id) ? "Edit subject" : "New subject"}</DialogTitle></DialogHeader>
          {edit && (
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!edit.name.trim()) return; actions.upsertSubject(edit); setEdit(null); }}>
              <div className="flex gap-2">
                <Input className="w-16 text-center" maxLength={3} value={edit.icon} onChange={(e) => setEdit({ ...edit, icon: e.target.value })} aria-label="Icon" />
                <Input placeholder="Subject name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} autoFocus />
              </div>
              <div className="flex gap-2">
                {COLORS.map((c) => (
                  <button type="button" key={c} aria-label={c} onClick={() => setEdit({ ...edit, color: c })} className={`size-8 rounded-full ring-offset-2 ring-offset-background ${edit.color === c ? "ring-2 ring-ring" : ""}`} style={{ background: `var(--${c})` }} />
                ))}
              </div>
              <label className="block text-sm">Exam date<Input type="date" className="mt-1" value={edit.examDate ?? ""} onChange={(e) => setEdit({ ...edit, examDate: e.target.value || undefined })} /></label>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <label>Difficulty
                  <select className="mt-1 h-9 w-full rounded-md border bg-background px-2" value={edit.difficulty} onChange={(e) => setEdit({ ...edit, difficulty: e.target.value as Subject["difficulty"] })}>
                    <option>Easy</option><option>Medium</option><option>Hard</option>
                  </select>
                </label>
                <label>Importance ({edit.importance}/5)<Slider className="mt-4" value={[edit.importance]} min={1} max={5} step={1} onValueChange={([v]) => setEdit({ ...edit, importance: v })} /></label>
              </div>
              <label className="block text-sm">Preparation ({edit.prep}%)<Slider className="mt-3" value={[edit.prep]} max={100} step={5} onValueChange={([v]) => setEdit({ ...edit, prep: v })} /></label>
              <Button type="submit" className="w-full">Save</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
