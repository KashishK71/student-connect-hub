import { useSyncExternalStore } from "react";
import { DEFAULT_WEIGHTS, addDays, buildWorkItems, planDay, todayStr } from "./engine";
import type { PlannerState, ReminderSettings, Session, Subject, Task } from "./types";

const KEY = "ai-study-planner:v1";
export const uid = () => Math.random().toString(36).slice(2, 10);

export const DEFAULT_REMINDERS: ReminderSettings = {
  email: false,
  push: false,
  calendar: false,
  minutesBefore: 10,
};

export function demoState(): PlannerState {
  const t = todayStr();
  const subjects: Subject[] = [
    { id: "calc", name: "Calculus", color: "chart-5", icon: "∫", prep: 40, difficulty: "Hard", importance: 5, examDate: addDays(t, 10), hoursStudied: 6,
      topics: ["Limits", "Derivatives", "Integration", "Series", "Differential equations"].map((n, i) => ({ id: uid(), name: n, done: i < 1 })) },
    { id: "prog", name: "Programming", color: "chart-1", icon: "</>", prep: 70, difficulty: "Medium", importance: 4, hoursStudied: 14,
      topics: ["Pointers", "Recursion", "Linked lists", "Sorting"].map((n, i) => ({ id: uid(), name: n, done: i < 2 })) },
    { id: "chem", name: "Chemistry", color: "chart-3", icon: "⚗", prep: 80, difficulty: "Easy", importance: 3, examDate: addDays(t, 25), hoursStudied: 11,
      topics: ["Thermodynamics", "Organic basics", "Equilibrium"].map((n, i) => ({ id: uid(), name: n, done: i < 2 })) },
    { id: "elec", name: "Electronics", color: "chart-2", icon: "⚡", prep: 55, difficulty: "Medium", importance: 4, examDate: addDays(t, 18), hoursStudied: 8,
      topics: ["Diodes", "BJT", "Op-amps", "Digital logic"].map((n, i) => ({ id: uid(), name: n, done: i < 1 })) },
  ];
  const tasks: Task[] = [
    { id: "t1", title: "Programming Assignment 3", subjectId: "prog", type: "Assignment", deadline: addDays(t, 3), estHours: 2, difficulty: "Medium", importance: 4, progress: 70 },
    { id: "t2", title: "Calculus problem set 5", subjectId: "calc", type: "Practice", deadline: addDays(t, 5), estHours: 3, difficulty: "Hard", importance: 4, progress: 20 },
    { id: "t3", title: "Electronics lab report", subjectId: "elec", type: "Assignment", deadline: addDays(t, 6), estHours: 2.5, difficulty: "Medium", importance: 3, progress: 0 },
    { id: "t4", title: "Chemistry chapter 7 reading", subjectId: "chem", type: "Reading", deadline: addDays(t, 9), estHours: 1.5, difficulty: "Easy", importance: 2, progress: 0 },
    { id: "t5", title: "Calculus mock test", subjectId: "calc", type: "Mock test", deadline: addDays(t, 8), estHours: 2, difficulty: "Hard", importance: 5, progress: 0 },
  ];
  // finished demo tasks to make the dashboard feel lived in
  for (let i = 0; i < 10; i++)
    tasks.push({ id: "d" + i, title: ["Read notes", "Quiz prep", "Lab prep", "Worksheet", "Flashcards"][i % 5] + " " + (i + 1), subjectId: subjects[i % 4].id, type: "Revision", deadline: addDays(t, -i - 1), estHours: 1, difficulty: "Easy", importance: 2, progress: 100 });
  const history: Record<string, number> = {};
  [150, 180, 120, 210, 165, 195, 140, 90, 200, 175, 130, 160, 185, 225].forEach((m, i) => (history[addDays(t, -(i + 1))] = m));
  const base: PlannerState = {
    name: "Alex", onboarded: true, theme: "light", subjects, tasks,
    availability: [[10, 14], [18, 22], [18, 22], [18, 22], [18, 22], [18, 22], [10, 14]],
    weights: DEFAULT_WEIGHTS, sessionMin: 50, breakMin: 10, reminders: { ...DEFAULT_REMINDERS }, plans: {}, history, streak: 7, lastStudyDate: addDays(t, -1), xp: 1240,
  };
  base.plans[t] = planDay(base, t, buildWorkItems(base));
  return base;
}

let state: PlannerState | null = null;
const listeners = new Set<() => void>();
let serverSnap: PlannerState | null = null;

function load(): PlannerState {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as PlannerState;
      state = { ...saved, reminders: { ...DEFAULT_REMINDERS, ...saved.reminders } };
    } else {
      state = demoState();
    }
  } catch {
    state = demoState();
  }
  return state;
}

export const getState = () => load();

export function setState(fn: (s: PlannerState) => PlannerState) {
  state = fn(load());
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full */ }
  listeners.forEach((l) => l());
}

export function usePlanner() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    load,
    () => (serverSnap ??= demoState()),
  );
}

/* ---------- actions (swap for API calls later) ---------- */

export const actions = {
  reset: () => setState(() => demoState()),
  startFresh: (name: string) => setState((s) => ({ ...demoState(), name, subjects: [], tasks: [], plans: {}, history: {}, streak: 0, xp: 0, theme: s.theme, onboarded: false })),
  clearData: () => {
    const empty = demoState();
    state = { ...empty, name: "", onboarded: false, subjects: [], tasks: [], plans: {}, history: {}, streak: 0, xp: 0, reminders: { ...DEFAULT_REMINDERS } };
    try { localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
    listeners.forEach((l) => l());
  },
  toggleTheme: () => setState((s) => ({ ...s, theme: s.theme === "dark" ? "light" : "dark" })),
  update: (patch: Partial<PlannerState>) => setState((s) => ({ ...s, ...patch })),
  upsertSubject: (sub: Subject) => setState((s) => ({ ...s, subjects: s.subjects.some((x) => x.id === sub.id) ? s.subjects.map((x) => (x.id === sub.id ? sub : x)) : [...s.subjects, sub] })),
  deleteSubject: (id: string) => setState((s) => ({ ...s, subjects: s.subjects.filter((x) => x.id !== id), tasks: s.tasks.filter((t) => t.subjectId !== id) })),
  upsertTask: (task: Task) => setState((s) => ({ ...s, tasks: s.tasks.some((x) => x.id === task.id) ? s.tasks.map((x) => (x.id === task.id ? task : x)) : [...s.tasks, task] })),
  deleteTask: (id: string) => setState((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== id) })),
  generateToday: () => setState((s) => {
    const t = todayStr();
    return { ...s, plans: { ...s.plans, [t]: planDay(s, t, buildWorkItems(s)) } };
  }),
  /** Keep finished sessions, re-plan the rest of today from now. */
  replanToday: () => setState((s) => {
    const t = todayStr();
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const kept = (s.plans[t] ?? []).filter((x) => x.status !== "pending" || x.end <= nowMin);
    const fresh = planDay(s, t, buildWorkItems(s), Math.max(nowMin, kept.at(-1)?.end ?? 0)).map((x) => ({ ...x, id: x.id + "-r" + uid() }));
    return { ...s, plans: { ...s.plans, [t]: [...kept, ...fresh] } };
  }),
  setSession: (id: string, status: Session["status"]) => setState((s) => {
    const t = todayStr();
    const plan = s.plans[t] ?? [];
    const ses = plan.find((x) => x.id === id);
    if (!ses || ses.status === status) return s;
    const next = { ...s, plans: { ...s.plans, [t]: plan.map((x) => (x.id === id ? { ...x, status } : x)) } };
    if (status === "done" && ses.kind === "study") {
      const mins = ses.end - ses.start;
      next.history = { ...s.history, [t]: (s.history[t] ?? 0) + mins };
      next.xp = s.xp + Math.round(mins);
      if (s.lastStudyDate !== t) {
        next.streak = s.lastStudyDate === addDays(t, -1) ? s.streak + 1 : 1;
        next.lastStudyDate = t;
      }
      next.subjects = s.subjects.map((x) => x.id === ses.subjectId ? { ...x, hoursStudied: +(x.hoursStudied + mins / 60).toFixed(1), prep: ses.itemKey?.startsWith("exam:") ? Math.min(100, x.prep + Math.round(mins / 12)) : x.prep } : x);
      next.tasks = s.tasks.map((x) => x.id === ses.itemKey ? { ...x, progress: Math.min(100, Math.round(x.progress + (mins / (x.estHours * 60)) * 100)) } : x);
    }
    return next;
  }),
};
