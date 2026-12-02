import { useEffect, useState } from "react";
import { Check, X, Coffee, Sparkles, Undo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { fmtTime, type Level } from "@/lib/planner/engine";
import type { Session, Subject } from "@/lib/planner/types";
import { actions, getState } from "@/lib/planner/store";
import { unlocked } from "@/lib/planner/badges";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FocusTimer } from "@/components/planner/FocusTimer";

export const subjectColor = (s?: Subject) => `var(--${s?.color ?? "chart-1"})`;

export function SubjectIcon({ subject, className }: { subject?: Subject; className?: string }) {
  return (
    <span
      className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold text-primary-foreground", className)}
      style={{ background: subjectColor(subject) }}
    >
      {subject?.icon ?? "?"}
    </span>
  );
}

const LEVEL_CLS: Record<Level, string> = {
  High: "bg-high/15 text-high border-high/30",
  Medium: "bg-medium/15 text-medium border-medium/40",
  Low: "bg-low/15 text-low border-low/30",
};
export function PriorityBadge({ level, score }: { level: Level; score?: number }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold", LEVEL_CLS[level])}>
      <span className="size-1.5 rounded-full bg-current" />
      {level}
      {score !== undefined && <span className="opacity-70">· {score}</span>}
    </span>
  );
}

export function Bar({ value, className, tone = "primary" }: { value: number; className?: string; tone?: "primary" | Level }) {
  const [w, setW] = useState(0);
  useEffect(() => { const id = requestAnimationFrame(() => setW(value)); return () => cancelAnimationFrame(id); }, [value]);
  const bg = tone === "primary" ? "bg-gradient-primary" : tone === "High" ? "bg-high" : tone === "Medium" ? "bg-medium" : "bg-low";
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out", bg)} style={{ width: `${Math.max(0, Math.min(100, w))}%` }} />
    </div>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-rise">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-muted-foreground">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function SessionRow({ s, subject, interactive = true }: { s: Session; subject?: Subject; interactive?: boolean }) {
  const [focusOpen, setFocusOpen] = useState(false);
  if (s.kind === "break")
    return (
      <div className="flex items-center gap-3 px-3 py-1.5 text-xs text-muted-foreground">
        <Coffee className="size-3.5" /> {fmtTime(s.start)} · {s.end - s.start} min break
      </div>
    );
  const done = s.status === "done", missed = s.status === "missed";
  return (
    <div className={cn("group flex items-center gap-3 rounded-xl border bg-card p-3 transition-all", done && "opacity-70", missed && "border-destructive/40")}>
      <div className="w-1 self-stretch rounded-full" style={{ background: subjectColor(subject) }} />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate font-medium", done && "line-through")}>{s.label}</p>
        <p className="text-xs text-muted-foreground">
          {fmtTime(s.start)} – {fmtTime(s.end)} · {s.end - s.start} min {missed && <span className="font-semibold text-destructive">· Missed</span>}
        </p>
      </div>
      {s.status === "pending" && <Button variant="outline" className="min-h-11 shrink-0" onClick={() => setFocusOpen(true)}><Sparkles className="size-4" /> Focus</Button>}
      {interactive && (
        <div className="flex items-center gap-1">
          {s.status === "pending" ? (
            <>
              <button aria-label="Mark missed" onClick={() => { actions.setSession(s.id, "missed"); toast("Session marked missed", { description: "Tap “Re-plan” to redistribute the work." }); }}
                className="rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><X className="size-4" /></button>
              <button aria-label="Mark complete" onClick={() => {
                const before = new Set(unlocked(getState()).map((b) => b.id));
                actions.setSession(s.id, "done");
                const st = getState();
                toast.success(`+${s.end - s.start} XP · 🔥 ${st.streak}-day streak`, { description: "Progress and preparation updated." });
                unlocked(st).filter((b) => !before.has(b.id)).forEach((b) => toast(`${b.emoji} Badge unlocked: ${b.name}`, { description: b.desc }));
              }}
                className="rounded-lg border p-2 text-muted-foreground transition hover:border-low hover:bg-low/10 hover:text-low"><Check className="size-4" /></button>
            </>
          ) : done ? (
            <span className="animate-pop rounded-full bg-low p-1.5 text-primary-foreground"><Check className="size-3.5" /></span>
          ) : (
            <button aria-label="Undo" onClick={() => actions.setSession(s.id, "pending")} className="rounded-lg p-2 text-muted-foreground hover:bg-muted"><Undo2 className="size-4" /></button>
          )}
        </div>
      )}
      <FocusTimer open={focusOpen} onOpenChange={setFocusOpen} sessionName={s.label} />
    </div>
  );
}

const STEPS = ["🧠 Analyzing your workload...", "📅 Checking deadlines...", "📊 Evaluating preparation...", "✨ Optimizing your schedule..."];
export function GeneratingOverlay({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= STEPS.length) { onDone(); return; }
    const id = setTimeout(() => setI(i + 1), 650);
    return () => clearTimeout(id);
  }, [i, onDone]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6 backdrop-blur-md">
      <div className="surface w-full max-w-sm p-8 text-center animate-rise">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow">
          <Sparkles className="size-8 animate-pulse text-primary-foreground" />
        </div>
        <div className="space-y-2 text-left">
          {STEPS.map((s, k) => (
            <p key={s} className={cn("text-sm transition-all duration-300", k < i ? "text-muted-foreground" : k === i ? "font-semibold text-foreground" : "opacity-0")}>
              {k < i ? "✓ " : ""}{s}
            </p>
          ))}
        </div>
        <Bar value={(i / STEPS.length) * 100} className="mt-6" />
      </div>
    </div>
  );
}
