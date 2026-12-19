import { deepEqual, equal } from 'node:assert/strict';
import { test } from 'node:test';
import { arabicRunStyle, isolateArabic } from '@/lib/arabicRun';
import { distinctLetter, buildFormDrill } from '@/lib/formsDrill';
import { appendCheck, choiceSet, fluencyTrend, latestForUnit, parseFluency, readingList, readingScore, saveFluencyCheck, weeklyFluency, FLUENCY_KEY, type FluencyRecord } from '@/lib/fluency';
import { addDays, formCardId, nextFormDue, nextFormSession, parseForms, reviewForm, saveFormBox, FORMS_KEY } from '@/lib/formsSrs';

test('lecture : seulement les mots, vitesse et précision, plafond d’historique', () => {
  const items = [
    { id: 'a', ar: 'ب', gloss: 'b', kind: 'letter' },
    { id: 'b', ar: 'بَيْت', gloss: 'maison', kind: 'word' },
    { id: 'c', ar: 'كِتَاب', gloss: 'livre', kind: 'word' },
    { id: 'd', ar: 'قَلَم', gloss: 'crayon', kind: 'word' },
    { id: 'e', ar: 'هٰذَا بَيْتٌ', gloss: 'voici une maison', kind: 'phrase' },
  ];
  const list = readingList(items, 3);
  deepEqual(list.map((item) => item.id), ['b', 'c', 'd']);
  deepEqual(choiceSet(list, 0), ['maison', 'livre', 'crayon']);
  equal(readingScore({ words: 8, correct: 6, elapsedMs: 30000 }).wpm, 16);
  equal(readingScore({ words: 8, correct: 6, elapsedMs: 30000 }).accuracy, 0.75);
  equal(readingScore({ words: 8, correct: 9, elapsedMs: 100 }).wpm, 480);
  equal(readingScore({ words: 0, correct: 0, elapsedMs: 5000 }).wpm, 0);
});

test('fluidité : clé dédiée, profil intact, fichier illisible ignoré', async () => {
  const mem = new Map<string, string>([['arabgram@v1', '{"xp":4}']]);
  const writes: string[] = [];
  const storage = {
    getItem: async (key: string) => mem.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      writes.push(key);
      mem.set(key, value);
    },
  };
  const rec: FluencyRecord = { unitId: 2, at: '2026-11-23T00:00:00.000Z', words: 4, correct: 3, elapsedMs: 20000, wpm: 12, accuracy: 0.75 };
  const saved = await saveFluencyCheck(storage, FLUENCY_KEY, rec);
  equal(saved.checks.length, 1);
  equal(mem.get('arabgram@v1'), '{"xp":4}');
  equal(writes.every((key) => key === FLUENCY_KEY), true);
  equal(latestForUnit(parseFluency(mem.get(FLUENCY_KEY)), 2)?.wpm, 12);
  equal(parseFluency('non json').checks.length, 0);
  equal(parseFluency('{"xp":1}').checks.length, 0);
  const capped = appendCheck({ checks: Array.from({ length: 40 }, (_, i) => ({ ...rec, unitId: i })) }, { ...rec, unitId: 99 }, 40);
  equal(capped.checks.length, 40);
  equal(capped.checks[0].unitId, 1);
  equal(capped.checks[39].unitId, 99);
});

test('formes : les non liantes sont écartées, les quatre places restent distinctes', () => {
  equal(distinctLetter('ا'), false);
  equal(distinctLetter('ب'), true);
  const drill = buildFormDrill(['ا', 'ب', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د']);
  equal(drill.length, 6);
  equal(drill[0].letter, 'ب');
  equal(drill.some((q) => q.letter === 'ا' || q.letter === 'د'), false);
  equal(new Set(drill.map((q) => q.glyph)).size, drill.length);
  equal(drill.every((q) => q.glyph.length > 0 && ['isolated', 'initial', 'medial', 'final'].includes(q.answer)), true);
});

test('tendance : moyenne hebdomadaire de mots/min × précision', () => {
  const rec = (at: string, wpm: number, accuracy: number): FluencyRecord => ({ unitId: 1, at, words: 8, correct: 8, elapsedMs: 30000, wpm, accuracy });
  const log = {
    checks: [
      rec('2026-11-16T10:00:00.000Z', 20, 0.5),
      rec('2026-11-18T10:00:00.000Z', 40, 1),
      rec('2026-11-23T10:00:00.000Z', 30, 0.5),
      rec('pas une date', 99, 1),
    ],
  };
  const weeks = weeklyFluency(log);
  equal(weeks.length, 2);
  equal(weeks[0].week, '2026-11-16');
  equal(weeks[0].checks, 2);
  equal(weeks[0].score, 25);
  equal(weeks[1].week, '2026-11-23');
  equal(weeks[1].score, 15);
  equal(fluencyTrend(weeks), -10);
  equal(fluencyTrend([weeks[0]]), null);
  equal(parseFluency(JSON.stringify({ checks: log.checks, note: 'garde' })).checks.length, 4);
});

test('fluidité : un champ inconnu du fichier survit à une nouvelle mesure', async () => {
  const mem = new Map<string, string>([[FLUENCY_KEY, '{"note":"garde","checks":[]}']]);
  const storage = {
    getItem: async (key: string) => mem.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      mem.set(key, value);
    },
  };
  const rec: FluencyRecord = { unitId: 1, at: '2026-12-04T12:00:00.000Z', words: 4, correct: 4, elapsedMs: 20000, wpm: 12, accuracy: 1 };
  await saveFluencyCheck(storage, FLUENCY_KEY, rec);
  const saved = JSON.parse(mem.get(FLUENCY_KEY) ?? '{}') as { note?: string; checks?: unknown[] };
  equal(saved.note, 'garde');
  equal(saved.checks?.length, 1);
});

test('formes : révision espacée hors ligne, sans toucher aux autres clés', async () => {
  const day = '2026-12-04';
  const first = reviewForm(undefined, true, day);
  equal(first.box, 1);
  equal(first.due, day);
  const later = reviewForm(first, true, addDays(day, 1));
  equal(later.box, 2);
  equal(later.due, addDays(day, 2));
  const missed = reviewForm(later, false, later.due);
  equal(missed.box, 1);
  equal(missed.due, later.due);
  const kept = reviewForm({ ...first, note: 'x' } as typeof first & { note: string }, true, day);
  equal((kept as { note?: string }).note, 'x');

  const fresh = nextFormSession(['ا', 'ب', 'ت'], { cards: {} }, day, 6);
  equal(fresh.length, 6);
  equal(fresh.every((q) => q.letter === 'ب' || q.letter === 'ت'), true);
  const waiting = nextFormSession(['ب'], { cards: { [formCardId('ب', 'isolated')]: { ...first, due: '2026-12-10' } } }, day, 6);
  equal(waiting.some((q) => q.letter === 'ب' && q.answer === 'isolated'), false);
  equal(nextFormDue({ cards: { a: { ...first, due: '2026-12-10' }, b: { ...first, due: '2026-12-08' } } }, day), '2026-12-08');
  equal(parseForms('{"cards":{"ب:initial":{"box":2,"due":"2026-12-05","ok":1,"ko":0,"last":"2026-12-04","extra":1}}}').cards['ب:initial'].box, 2);

  const mem = new Map<string, string>([
    ['arabgram@v1', '{"xp":9}'],
    [FLUENCY_KEY, '{"checks":[{"unitId":1}]}'],
    [FORMS_KEY, '{"mark":"ok","cards":{}}'],
  ]);
  const writes: string[] = [];
  const storage = {
    getItem: async (key: string) => mem.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      writes.push(key);
      mem.set(key, value);
    },
  };
  await saveFormBox(storage, FORMS_KEY, { cards: { [formCardId('ب', 'initial')]: first } });
  equal(writes.every((key) => key === FORMS_KEY), true);
  equal(mem.get('arabgram@v1'), '{"xp":9}');
  equal(mem.get(FLUENCY_KEY), '{"checks":[{"unitId":1}]}');
  equal(JSON.parse(mem.get(FORMS_KEY) ?? '{}').mark, 'ok');
  equal(parseForms('non').cards && Object.keys(parseForms('non').cards).length, 0);
});

test('arabe : isolat RTL et alignement qui ne cède pas à la gauche', () => {
  equal(isolateArabic('بَيْت'), '\u2067بَيْت\u2069');
  equal(isolateArabic('\u2067بَيْت\u2069'), '\u2067بَيْت\u2069');
  equal(arabicRunStyle(false).textAlign, 'right');
  equal(arabicRunStyle(false).writingDirection, 'rtl');
  equal(arabicRunStyle(true).textAlign, 'center');
});
