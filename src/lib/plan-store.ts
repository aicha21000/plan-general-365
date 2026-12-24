import { LEVELS } from "@/data/plan-data";

export const STORAGE_KEY = "planGeneral365_v1";

export interface WeeklyMetricsEntry {
  mContacts: string;
  mReplies: string;
  mCalls: string;
  mQuotes: string;
  mClients: string;
  mRevenue: string;
  mNotes: string;
}

export type AgendaCategory =
  | "travail"
  | "prospection"
  | "creation"
  | "perso"
  | "urgent";

export interface AgendaEvent {
  id: string;
  title: string;
  time?: string;
  category: AgendaCategory;
  notes?: string;
  done: boolean;
}

export interface PlanState {
  xp: number;
  done: Record<string, number[]>;
  lastActive: string | null;
  streak: number;
  metrics: Record<string, WeeklyMetricsEntry>;
  metricXP: Record<string, boolean>;
  agenda: Record<string, AgendaEvent[]>;
}

export const EMPTY_METRICS: WeeklyMetricsEntry = {
  mContacts: "",
  mReplies: "",
  mCalls: "",
  mQuotes: "",
  mClients: "",
  mRevenue: "",
  mNotes: "",
};

export const DEFAULT_STATE: PlanState = {
  xp: 0,
  done: {},
  lastActive: null,
  streak: 0,
  metrics: {},
  metricXP: {},
  agenda: {},
};

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(date = new Date()): string {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getTodayKey(prev);
}

export function getWeekKey(date = new Date()): string {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date.getTime() - startOfYear.getTime()) / 86400000);
  const weekNum = Math.ceil((days + startOfYear.getDay() + 1) / 7);
  return `${date.getFullYear()}-S${weekNum}`;
}

export function getDaysLeft(date = new Date()): number {
  const start = new Date("2026-12-17T00:00:00");
  const diff = Math.max(0, Math.floor((date.getTime() - start.getTime()) / 86400000));
  return Math.max(0, 365 - diff);
}

export function getLevelProgress(xp: number) {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) idx = i;
  }
  const current = LEVELS[idx];
  const nextMin = LEVELS[idx + 1]?.minXp ?? 1200;
  const span = Math.max(1, nextMin - current.minXp);
  const percent = Math.min(100, Math.max(0, ((xp - current.minXp) / span) * 100));

  return {
    current,
    nextMin,
    percent,
  };
}

export function parseStoredState(raw: string | null): PlanState {
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<PlanState>;
    if (!parsed || typeof parsed !== "object") return DEFAULT_STATE;
    return {
      xp: typeof parsed.xp === "number" && parsed.xp >= 0 ? parsed.xp : 0,
      done: parsed.done && typeof parsed.done === "object" ? parsed.done : {},
      lastActive: typeof parsed.lastActive === "string" ? parsed.lastActive : null,
      streak: typeof parsed.streak === "number" && parsed.streak >= 0 ? parsed.streak : 0,
      metrics:
        parsed.metrics && typeof parsed.metrics === "object" ? parsed.metrics : {},
      metricXP:
        parsed.metricXP && typeof parsed.metricXP === "object"
          ? parsed.metricXP
          : {},
      agenda:
        parsed.agenda && typeof parsed.agenda === "object" ? parsed.agenda : {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}
