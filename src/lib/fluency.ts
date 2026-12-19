import { baseForWrite, readStoredObject, type JsonStorage } from '@/lib/safeJson';

/**
 * Lecture courte d’une unité : mots déjà présents, vitesse et précision.
 * Historique sous une clé neuve. `arabgram@v1` n’est ni lu ni écrit.
 */
export const FLUENCY_KEY = 'arabgram:fluency@v1';
export const READ_LENGTH = 8;
export const FLUENCY_CAP = 40;

export type ReadItem = { id: string; ar: string; gloss: string; kind: string };

export type FluencyRecord = {
  unitId: number;
  at: string;
  words: number;
  correct: number;
  elapsedMs: number;
  wpm: number;
  accuracy: number;
};

export type FluencyLog = { checks: FluencyRecord[] };

const EMPTY: FluencyLog = { checks: [] };

export function readingList(items: ReadItem[], max = READ_LENGTH): ReadItem[] {
  return items.filter((item) => item.kind === 'word' || item.kind === 'phrase').slice(0, max);
}

/** Trois choix au plus : la glose juste, puis les suivantes de la liste, sans doublon. */
export function choiceSet(list: ReadItem[], index: number): string[] {
  const answer = list[index]?.gloss ?? '';
  const rest: string[] = [];
  for (const item of list) {
    if (item.gloss === answer || rest.includes(item.gloss)) continue;
    rest.push(item.gloss);
    if (rest.length >= 2) break;
  }
  return answer ? [answer, ...rest] : rest;
}

/** Mots par minute et part de réponses justes. Moins d’une seconde compte comme une seconde. */
export function readingScore(input: { words: number; correct: number; elapsedMs: number }): { wpm: number; accuracy: number } {
  if (input.words <= 0) return { wpm: 0, accuracy: 0 };
  const ms = Math.max(0, input.elapsedMs);
  const minutes = Math.max(ms, 1000) / 60000;
  const correct = Math.max(0, Math.min(input.words, input.correct));
  return { wpm: Math.round(input.words / minutes), accuracy: correct / input.words };
}

function isRecord(v: unknown): v is FluencyRecord {
  if (!v || typeof v !== 'object') return false;
  const r = v as FluencyRecord;
  return Number.isFinite(r.unitId) && typeof r.at === 'string' && Number.isFinite(r.words) && Number.isFinite(r.correct) && Number.isFinite(r.elapsedMs) && Number.isFinite(r.wpm) && typeof r.accuracy === 'number' && r.accuracy >= 0 && r.accuracy <= 1;
}

export function parseFluency(raw: string | null | undefined): FluencyLog {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw) as { checks?: unknown };
    if (!data || typeof data !== 'object' || !Array.isArray(data.checks)) return EMPTY;
    return { checks: data.checks.filter(isRecord) };
  } catch {
    return EMPTY;
  }
}

export function appendCheck(log: FluencyLog, rec: FluencyRecord, cap = FLUENCY_CAP): FluencyLog {
  return { checks: [...log.checks, rec].slice(-cap) };
}

export function latestForUnit(log: FluencyLog, unitId: number): FluencyRecord | null {
  for (let i = log.checks.length - 1; i >= 0; i--) {
    if (log.checks[i].unitId === unitId) return log.checks[i];
  }
  return null;
}

/** Vitesse utile : mots/minute × précision (0–1). */
export function fluencyProduct(rec: Pick<FluencyRecord, 'wpm' | 'accuracy'>): number {
  return rec.wpm * rec.accuracy;
}

function calendarDay(at: string): string | null {
  const t = Date.parse(at);
  if (Number.isNaN(t)) return /^\d{4}-\d{2}-\d{2}/.test(at) ? at.slice(0, 10) : null;
  const d = new Date(t);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Lundi de la semaine locale (YYYY-MM-DD), pour grouper sans dépendre de la langue. */
export function weekStart(day: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1) return null;
  const delta = dt.getDay() === 0 ? -6 : 1 - dt.getDay();
  dt.setDate(dt.getDate() + delta);
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

export type FluencyWeek = { week: string; checks: number; score: number };

/** Moyenne hebdomadaire de (mots/min × précision), de la plus ancienne à la plus récente. */
export function weeklyFluency(log: FluencyLog, limit = 8): FluencyWeek[] {
  const groups = new Map<string, number[]>();
  for (const rec of log.checks) {
    const day = calendarDay(rec.at);
    const week = day ? weekStart(day) : null;
    if (!week || !Number.isFinite(rec.wpm) || !Number.isFinite(rec.accuracy)) continue;
    const scores = groups.get(week) ?? [];
    scores.push(fluencyProduct(rec));
    groups.set(week, scores);
  }
  const weeks = [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, scores]) => ({
      week,
      checks: scores.length,
      score: Math.round(scores.reduce((sum, n) => sum + n, 0) / scores.length),
    }));
  return weeks.slice(-limit);
}

/** Écart entre les deux dernières semaines. Null s’il n’y en a qu’une. */
export function fluencyTrend(weeks: FluencyWeek[]): number | null {
  if (weeks.length < 2) return null;
  return weeks[weeks.length - 1].score - weeks[weeks.length - 2].score;
}

export async function loadFluency(storage: JsonStorage, key: string): Promise<FluencyLog> {
  const value = await readStoredObject(storage, key);
  if (!value) return EMPTY;
  return parseFluency(JSON.stringify(value));
}

export async function saveFluencyCheck(storage: JsonStorage, key: string, rec: FluencyRecord): Promise<FluencyLog> {
  const raw = await storage.getItem(key);
  const next = appendCheck(parseFluency(raw), rec);
  const base = await baseForWrite(storage, key);
  await storage.setItem(key, JSON.stringify({ ...base, checks: next.checks }));
  return next;
}
