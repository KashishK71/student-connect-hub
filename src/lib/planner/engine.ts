import type { Difficulty, PlannerState, Session, Subject, Task, TaskStatus, Weights } from "./types";

export const DEFAULT_WEIGHTS: Weights = { proximity: 0.35, weakness: 0.3, importance: 0.2, effort: 0.15 };

const DIFF_FACTOR: Record<Difficulty, number> = { Easy: 1, Medium: 1.15, Hard: 1.4 };
const clamp = (n: number, a = 0, b = 100) => Math.max(a, Math.min(b, n));

export const todayStr = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const addDays = (date: string, n: number) => {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + n);
  return todayStr(d);
};
export const daysUntil = (date?: string) => {
  if (!date) return Infinity;
  const a = new Date(todayStr() + "T12:00:00").getTime();
  const b = new Date(date + "T12:00:00").getTime();
  return Math.round((b - a) / 86400000);
};
export const fmtTime = (m: number) => {
  const h = Math.floor(m / 60), mm = m % 60;
  const ampm = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${mm.toString().padStart(2, "0")} ${ampm}`;
};
export const fmtDur = (min: number) => {
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
};

export function taskStatus(t: Task): TaskStatus {
  if (t.progress >= 100) return "Completed";
  if (daysUntil(t.deadline) < 0) return "Overdue";
  if (t.progress > 0) return "In Progress";
  return "Not Started";
}

export type Level = "High" | "Medium" | "Low";
export const level = (score: number): Level => (score >= 80 ? "High" : score >= 50 ? "Medium" : "Low");

export interface WorkItem {
  key: string;
  subjectId: string;
  label: string;
  type: string;
  dueDays: number;
  remainingMin: number;
  score: number;
  level: Level;
  reasons: string[];
  parts: { proximity: number; weakness: number; importance: number; effort: number };
}

function scoreParts(dueDays: number, weaknessRaw: number, difficulty: Difficulty, importance: number, remainingMin: number) {
  return {
    proximity: clamp(100 - Math.max(0, dueDays) * 2.5),
    weakness: clamp(weaknessRaw * DIFF_FACTOR[difficulty]),
    importance: clamp(importance * 20),
    effort: clamp((remainingMin / 60) * 15),
  };
}

function combine(p: WorkItem["parts"], w: Weights) {
  const total = w.proximity + w.weakness + w.importance + w.effort || 1;
  return Math.round((p.proximity * w.proximity + p.weakness * w.weakness + p.importance * w.importance + p.effort * w.effort) / total);
}

function reasonsFor(dueDays: number, kind: "exam" | "task", prep: number, importance: number, difficulty: Difficulty, remainingMin: number) {
  const r: string[] = [];
  if (dueDays <= 0) r.push(kind === "exam" ? "Exam is today" : "Due today or overdue");
  else if (dueDays <= 14) r.push(`${kind === "exam" ? "Exam" : "Due"} in ${dueDays} day${dueDays === 1 ? "" : "s"}`);
  if (prep < 60) r.push(`Preparation only ${prep}%`);
  if (difficulty === "Hard") r.push("Hard subject");
  if (importance >= 4) r.push("High academic importance");
  if (remainingMin >= 240) r.push(`${fmtDur(remainingMin)} of work remaining`);
  if (!r.length) r.push("Comfortable timeline and good preparation");
  return r;
}

/** Collect every active piece of work and score it. */
export function buildWorkItems(s: Pick<PlannerState, "subjects" | "tasks" | "weights">): WorkItem[] {
  const items: WorkItem[] = [];
  for (const t of s.tasks) {
    if (t.progress >= 100) continue;
    const sub = s.subjects.find((x) => x.id === t.subjectId);
    const remainingMin = Math.round(t.estHours * 60 * (1 - t.progress / 100));
    const dueDays = daysUntil(t.deadline);
    const parts = scoreParts(dueDays, 100 - t.progress, t.difficulty, t.importance, remainingMin);
    const score = combine(parts, s.weights);
    items.push({
      key: t.id, subjectId: t.subjectId, label: t.title, type: t.type, dueDays, remainingMin, score, level: level(score), parts,
      reasons: reasonsFor(dueDays, "task", sub?.prep ?? 100, t.importance, t.difficulty, remainingMin),
    });
  }
  for (const sub of s.subjects) {
    if (!sub.examDate || daysUntil(sub.examDate) < 0 || sub.prep >= 100) continue;
    const dueDays = daysUntil(sub.examDate);
    const remainingMin = Math.round((100 - sub.prep) * 6 * DIFF_FACTOR[sub.difficulty]);
    const parts = scoreParts(dueDays, 100 - sub.prep, sub.difficulty, sub.importance, remainingMin);
    const score = combine(parts, s.weights);
    items.push({
      key: "exam:" + sub.id, subjectId: sub.id, label: `${sub.name} exam prep`, type: "Exam prep", dueDays, remainingMin, score, level: level(score), parts,
      reasons: reasonsFor(dueDays, "exam", sub.prep, sub.importance, sub.difficulty, remainingMin),
    });
  }
  return items.sort((a, b) => b.score - a.score);
}

export function subjectScore(s: PlannerState, subjectId: string) {
  const items = buildWorkItems(s).filter((i) => i.subjectId === subjectId);
  return items.length ? Math.max(...items.map((i) => i.score)) : 0;
}

function sessionLabel(item: WorkItem, sub: Subject | undefined, n: number) {
  if (item.type !== "Exam prep") return item.label;
  if (item.dueDays <= 3) return `${sub?.name} — Final revision`;
  if ((sub?.prep ?? 100) < 50 && n % 2 === 1) return `${sub?.name} — Practice problems`;
  const topic = sub?.topics.find((t) => !t.done);
  return `${sub?.name} — ${topic ? topic.name : "Concept review"}`;
}

/**
 * Generate a schedule for one day by greedy, priority-weighted allocation:
 * breaks between sessions, no same subject back-to-back when avoidable,
 * diminishing returns per subject per day to spread workload, 10% buffer.
 */
export function planDay(s: PlannerState, date: string, items: WorkItem[], fromMin?: number): Session[] {
  const dow = new Date(date + "T12:00:00").getDay();
  const [sh, eh] = s.availability[dow] ?? [18, 22];
  let t = Math.max(sh * 60, fromMin ?? 0);
  const end = eh * 60 - Math.round((eh - sh) * 6); // 10% buffer
  const out: Session[] = [];
  const used: Record<string, number> = {};
  let last = "";
  let n = 0;
  while (end - t >= 20) {
    const live = items.filter((i) => i.remainingMin > 0);
    if (!live.length) break;
    const ranked = live
      .map((i) => ({ i, eff: i.score * Math.pow(0.7, used[i.subjectId] ?? 0) * (i.dueDays < 0 ? 1.2 : 1) }))
      .sort((a, b) => b.eff - a.eff);
    const pick = (ranked.find((r) => r.i.subjectId !== last) ?? ranked[0]).i;
    const len = Math.min(s.sessionMin, pick.remainingMin, end - t);
    if (len < 15) break;
    const sub = s.subjects.find((x) => x.id === pick.subjectId);
    out.push({ id: `${date}-${n}`, date, start: t, end: t + len, kind: "study", subjectId: pick.subjectId, itemKey: pick.key, label: sessionLabel(pick, sub, n), status: "pending" });
    pick.remainingMin -= len;
    used[pick.subjectId] = (used[pick.subjectId] ?? 0) + 1;
    last = pick.subjectId;
    t += len;
    n++;
    if (end - t >= 20 + s.breakMin) {
      out.push({ id: `${date}-b${n}`, date, start: t, end: t + s.breakMin, kind: "break", label: "Break", status: "pending" });
      t += s.breakMin;
    }
  }
  return out;
}

export function planWeek(s: PlannerState, startDate: string, days = 7) {
  const items = buildWorkItems(s);
  const result: Record<string, Session[]> = {};
  for (let d = 0; d < days; d++) {
    const date = addDays(startDate, d);
    if (d === 0 && s.plans[date]) {
      // account for today's already-planned pending work
      for (const ses of s.plans[date]) {
        const it = items.find((i) => i.key === ses.itemKey);
        if (it && ses.status === "pending") it.remainingMin -= ses.end - ses.start;
      }
      result[date] = s.plans[date];
      continue;
    }
    result[date] = planDay(s, date, items);
  }
  return result;
}

export function overallPrep(subjects: Subject[]) {
  if (!subjects.length) return 0;
  return Math.round(subjects.reduce((a, s) => a + s.prep, 0) / subjects.length);
}

export function insights(s: PlannerState): string[] {
  const items = buildWorkItems(s);
  const out: string[] = [];
  const top = items[0];
  if (top) out.push(`${top.label} is your top priority right now — ${top.reasons.slice(0, 2).join(", ").toLowerCase()}.`);
  const weak = [...s.subjects].sort((a, b) => a.prep - b.prep)[0];
  if (weak && weak.prep < 60) out.push(`${weak.name} is your weakest subject at ${weak.prep}%. Extra practice sessions have been added.`);
  const overdue = s.tasks.filter((t) => taskStatus(t) === "Overdue");
  if (overdue.length) out.push(`You have ${overdue.length} overdue task${overdue.length > 1 ? "s" : ""}. They're prioritised in today's plan.`);
  const soon = s.subjects.filter((x) => x.examDate && daysUntil(x.examDate) >= 0 && daysUntil(x.examDate) <= 7);
  if (soon.length) out.push(`${soon.map((x) => x.name).join(" & ")} exam${soon.length > 1 ? "s are" : " is"} within a week — revision sessions intensify automatically.`);
  if (s.streak >= 3) out.push(`🔥 ${s.streak}-day streak. Keep it going with at least one session today.`);
  return out.slice(0, 4);
}
