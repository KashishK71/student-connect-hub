import type { PlannerState } from "./types";

export interface Badge { id: string; emoji: string; name: string; desc: string; goal: number; value: (s: PlannerState) => number }

export const sessionsDone = (s: PlannerState) =>
  Object.values(s.plans).reduce((a, p) => a + p.filter((x) => x.kind === "study" && x.status === "done").length, 0);
const totalHours = (s: PlannerState) => Object.values(s.history).reduce((a, m) => a + m, 0) / 60;

export const BADGES: Badge[] = [
  { id: "first", emoji: "🌱", name: "First Step", desc: "Complete your first planned session", goal: 1, value: sessionsDone },
  { id: "s10", emoji: "🎯", name: "On Target", desc: "Complete 10 planned sessions", goal: 10, value: sessionsDone },
  { id: "s50", emoji: "🏆", name: "Session Master", desc: "Complete 50 planned sessions", goal: 50, value: sessionsDone },
  { id: "st3", emoji: "🔥", name: "Warming Up", desc: "Reach a 3-day streak", goal: 3, value: (s) => s.streak },
  { id: "st7", emoji: "⚡", name: "Week Warrior", desc: "Reach a 7-day streak", goal: 7, value: (s) => s.streak },
  { id: "st30", emoji: "👑", name: "Unstoppable", desc: "Reach a 30-day streak", goal: 30, value: (s) => s.streak },
  { id: "h25", emoji: "📚", name: "Bookworm", desc: "Study 25 hours in total", goal: 25, value: totalHours },
  { id: "h100", emoji: "🧠", name: "Scholar", desc: "Study 100 hours in total", goal: 100, value: totalHours },
];

export const unlocked = (s: PlannerState) => BADGES.filter((b) => b.value(s) >= b.goal);
