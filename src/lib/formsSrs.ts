import { letterForms } from '@/data/curriculum';
import { distinctLetter, FORM_POSITIONS, type FormPosition, type FormQuestion } from '@/lib/formsDrill';

/**
 * Révision espacée des formes, hors ligne.
 * Clé neuve : les boîtes Leitner de `arabgram@v1` et `arabgram:fluency@v1` ne sont pas lues.
 * Intervalles identiques à la course des leçons : 0, 1, 3, 7, 16 jours.
 */
export const FORMS_KEY = 'arabgram:forms@v1';
export const FORM_GAPS = [0, 0, 1, 3, 7, 16];
export const FORM_MAX_BOX = 5;

export type FormCard = {
  box: number;
  due: string;
  ok: number;
  ko: number;
  last: string;
};

export type FormBox = { cards: Record<string, FormCard> };

export function localDay(now = new Date()): string {
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${m}-${d}`;
}

export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

export function formCardId(letter: string, pos: FormPosition): string {
  return `${letter}:${pos}`;
}

export function reviewForm(prev: FormCard | undefined, ok: boolean, day: string): FormCard {
  const box0 = prev && Number.isFinite(prev.box) ? Math.trunc(prev.box) : 0;
  const ok0 = prev && Number.isFinite(prev.ok) ? prev.ok : 0;
  const ko0 = prev && Number.isFinite(prev.ko) ? prev.ko : 0;
  const box = ok ? Math.min(FORM_MAX_BOX, Math.max(1, box0 + 1)) : 1;
  return {
    ...(prev ?? { box: 0, due: day, ok: 0, ko: 0, last: day }),
    box,
    due: addDays(day, FORM_GAPS[box] ?? 0),
    ok: ok0 + (ok ? 1 : 0),
    ko: ko0 + (ok ? 0 : 1),
    last: day,
  };
}

export function parseForms(raw: string | null | undefined): FormBox {
  if (!raw) return { cards: {} };
  try {
    const data = JSON.parse(raw) as { cards?: unknown };
    if (!data || typeof data !== 'object' || Array.isArray(data) || !data.cards || typeof data.cards !== 'object' || Array.isArray(data.cards)) return { cards: {} };
    const cards: Record<string, FormCard> = {};
    for (const [id, value] of Object.entries(data.cards as Record<string, unknown>)) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
      const card = value as FormCard;
      if (![card.box, card.ok, card.ko].every((n) => typeof n === 'number' && Number.isFinite(n))) continue;
      if (typeof card.due !== 'string' || typeof card.last !== 'string') continue;
      cards[id] = { ...card, box: Math.trunc(card.box), due: card.due, ok: card.ok, ko: card.ko, last: card.last };
    }
    return { cards };
  } catch {
    return { cards: {} };
  }
}

export function questionFromId(id: string): FormQuestion | null {
  const cut = id.lastIndexOf(':');
  if (cut <= 0) return null;
  const letter = id.slice(0, cut);
  const answer = id.slice(cut + 1);
  if (!FORM_POSITIONS.includes(answer as FormPosition) || !distinctLetter(letter)) return null;
  return { letter, glyph: letterForms(letter)[answer as FormPosition], answer: answer as FormPosition };
}

/** D’abord les cartes échues, puis les lettres jamais vues. Les cartes futures restent en attente. */
export function nextFormSession(letters: string[], box: FormBox, day: string, count = 6): FormQuestion[] {
  const pool: string[] = [];
  const seen = new Set<string>();
  for (const letter of letters) {
    const bare = letter.trim();
    if (!bare || seen.has(bare) || !distinctLetter(bare)) continue;
    seen.add(bare);
    for (const pos of FORM_POSITIONS) pool.push(formCardId(bare, pos));
  }
  const due: string[] = [];
  const fresh: string[] = [];
  for (const id of pool) {
    const card = box.cards[id];
    if (!card) fresh.push(id);
    else if (card.due <= day) due.push(id);
  }
  due.sort((a, b) => box.cards[a].box - box.cards[b].box || box.cards[a].due.localeCompare(box.cards[b].due));
  return [...due, ...fresh]
    .slice(0, count)
    .map(questionFromId)
    .filter((q): q is FormQuestion => q != null);
}

export function nextFormDue(box: FormBox, day: string): string | null {
  let best: string | null = null;
  for (const card of Object.values(box.cards)) {
    if (card.due > day && (best == null || card.due < best)) best = card.due;
  }
  return best;
}

export async function saveFormBox(
  storage: { getItem: (key: string) => Promise<string | null>; setItem: (key: string, value: string) => Promise<void> },
  key: string,
  box: FormBox,
): Promise<void> {
  const raw = await storage.getItem(key);
  let base: Record<string, unknown> = {};
  try {
    const parsed = raw ? JSON.parse(raw) : {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) base = parsed as Record<string, unknown>;
  } catch {
    base = {};
  }
  const prev = base.cards && typeof base.cards === 'object' && !Array.isArray(base.cards) ? (base.cards as Record<string, unknown>) : {};
  const cards: Record<string, unknown> = { ...prev };
  for (const [id, card] of Object.entries(box.cards)) {
    const old = prev[id];
    cards[id] = { ...(old && typeof old === 'object' && !Array.isArray(old) ? old : {}), ...card };
  }
  await storage.setItem(key, JSON.stringify({ ...base, cards }));
}
