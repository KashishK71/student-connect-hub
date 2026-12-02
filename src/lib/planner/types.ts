export type Difficulty = "Easy" | "Medium" | "Hard";
export type TaskType = "Assignment" | "Revision" | "Practice" | "Project" | "Reading" | "Mock test" | "Exam prep";
export const TASK_TYPES: TaskType[] = ["Assignment", "Revision", "Practice", "Project", "Reading", "Mock test", "Exam prep"];

export interface Topic { id: string; name: string; done: boolean }

export interface Subject {
  id: string;
  name: string;
  color: string; // a chart token name, e.g. "chart-1"
  icon: string;
  prep: number; // 0-100
  difficulty: Difficulty;
  importance: number; // 1-5
  examDate?: string; // yyyy-mm-dd
  topics: Topic[];
  hoursStudied: number;
}

export interface Task {
  id: string;
  title: string;
  subjectId: string;
  type: TaskType;
  deadline: string; // yyyy-mm-dd
  estHours: number;
  difficulty: Difficulty;
  importance: number; // 1-5
  progress: number; // 0-100
}

export type TaskStatus = "Completed" | "In Progress" | "Not Started" | "Overdue";

export interface Session {
  id: string;
  date: string;
  start: number; // minutes from midnight
  end: number;
  kind: "study" | "break";
  subjectId?: string;
  itemKey?: string; // task id or "exam:<subjectId>"
  label: string;
  status: "pending" | "done" | "missed";
}

export interface Weights { proximity: number; weakness: number; importance: number; effort: number }

export interface ReminderSettings {
  email: boolean;
  push: boolean;
  calendar: boolean;
  minutesBefore: number;
}

export interface PlannerState {
  name: string;
  onboarded: boolean;
  theme: "light" | "dark";
  subjects: Subject[];
  tasks: Task[];
  availability: [number, number][]; // index 0 = Sunday, [startHour, endHour]
  weights: Weights;
  sessionMin: number;
  breakMin: number;
  reminders: ReminderSettings;
  plans: Record<string, Session[]>;
  history: Record<string, number>; // date -> minutes studied
  streak: number;
  lastStudyDate?: string;
  xp: number;
}
