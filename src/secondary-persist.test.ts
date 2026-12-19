import { equal } from 'node:assert/strict';
import { test } from 'node:test';
import { createFocusStore, emptyFocusData, parseFocusData, type FocusData } from '@/kit/focus';
import { FLUENCY_KEY, loadFluency, parseFluency, saveFluencyCheck, type FluencyRecord } from '@/lib/fluency';
import { FORMS_KEY, formCardId, loadFormBox, parseForms, reviewForm, saveFormBox } from '@/lib/formsSrs';

type Mem = {
  mem: Map<string, string>;
  writes: string[];
  storage: {
    getItem: (key: string) => Promise<string | null>;
    setItem: (key: string, value: string) => Promise<void>;
  };
};

function memory(seed: Record<string, string> = {}): Mem {
  const mem = new Map<string, string>(Object.entries(seed));
  const writes: string[] = [];
  return {
    mem,
    writes,
    storage: {
      async getItem(key) {
        return mem.has(key) ? (mem.get(key) as string) : null;
      },
      async setItem(key, value) {
        writes.push(key);
        mem.set(key, value);
      },
    },
  };
}

function quarantineValues(disk: Mem, key: string): string[] {
  const prefix = `${key}:quarantine:`;
  return [...disk.mem.entries()].filter(([k]) => k.startsWith(prefix)).map(([, v]) => v);
}

function assertQuarantined(disk: Mem, key: string, raw: string) {
  const copies = quarantineValues(disk, key);
  equal(copies.includes(raw), true, `copie de quarantaine absente pour ${key}`);
  equal(disk.mem.get(key) === raw || copies.includes(raw), true);
}

const fluencyRec: FluencyRecord = {
  unitId: 2,
  at: '2026-12-19T00:00:00.000Z',
  words: 4,
  correct: 3,
  elapsedMs: 20000,
  wpm: 12,
  accuracy: 0.75,
};

const focusSaved: FocusData = {
  v: 1,
  active: null,
  history: [
    {
      id: 'r1',
      startedAt: 1,
      endedAt: 2,
      plannedMinutes: 10,
      elapsedMs: 600000,
      awayMs: 0,
      interruptions: 0,
      outcome: 'completed',
    },
  ],
  guideSeen: true,
};

test('formes : un fichier valide se relit inchangé, y compris les champs inconnus', async () => {
  const raw = JSON.stringify({
    mark: 'ok',
    cards: {
      [formCardId('ب', 'initial')]: { box: 2, due: '2026-12-20', ok: 2, ko: 0, last: '2026-12-19', extra: 1 },
    },
  });
  const disk = memory({ [FORMS_KEY]: raw, 'arabgram@v1': '{"xp":9}' });
  const parsed = await loadFormBox(disk.storage, FORMS_KEY);
  equal(parsed.cards[formCardId('ب', 'initial')]?.box, 2);
  equal(disk.mem.get(FORMS_KEY), raw);
  equal(disk.writes.length, 0);
  const next = reviewForm(parsed.cards[formCardId('ب', 'initial')], true, '2026-12-20');
  await saveFormBox(disk.storage, FORMS_KEY, { cards: { ...parsed.cards, [formCardId('ب', 'initial')]: next } });
  const saved = JSON.parse(disk.mem.get(FORMS_KEY) as string) as { mark?: string; cards: Record<string, { extra?: number; box: number }> };
  equal(saved.mark, 'ok');
  equal(saved.cards[formCardId('ب', 'initial')]?.extra, 1);
  equal(saved.cards[formCardId('ب', 'initial')]?.box, 3);
  equal(disk.mem.get('arabgram@v1'), '{"xp":9}');
  equal(quarantineValues(disk, FORMS_KEY).length, 0);
});

test('formes : un JSON illisible est mis en quarantaine et n’est pas remplacé par {}', async () => {
  const raw = '{not json';
  const disk = memory({ [FORMS_KEY]: raw, 'arabgram@v1': '{"xp":9}' });
  equal(Object.keys(parseForms(raw).cards).length, 0);
  equal(Object.keys((await loadFormBox(disk.storage, FORMS_KEY)).cards).length, 0);
  equal(disk.mem.get(FORMS_KEY), raw);
  assertQuarantined(disk, FORMS_KEY, raw);
  await saveFormBox(disk.storage, FORMS_KEY, {
    cards: { [formCardId('ب', 'initial')]: reviewForm(undefined, true, '2026-12-19') },
  });
  assertQuarantined(disk, FORMS_KEY, raw);
  equal(disk.mem.get('arabgram@v1'), '{"xp":9}');
  equal(disk.mem.get(FORMS_KEY) === '{}' || disk.mem.get(FORMS_KEY) === raw || (disk.mem.get(FORMS_KEY) ?? '').includes('"cards"'), true);
  if (disk.mem.get(FORMS_KEY) !== raw) {
    equal(quarantineValues(disk, FORMS_KEY).includes(raw), true);
  }
});

test('formes : un JSON non objet est conservé, jamais écrasé en silence', async () => {
  const raw = '[]';
  const disk = memory({ [FORMS_KEY]: raw });
  await saveFormBox(disk.storage, FORMS_KEY, { cards: {} });
  assertQuarantined(disk, FORMS_KEY, raw);
});

test('fluidité : un historique valide se relit inchangé, y compris les champs inconnus', async () => {
  const raw = JSON.stringify({ note: 'garde', checks: [fluencyRec] });
  const disk = memory({ [FLUENCY_KEY]: raw, 'arabgram@v1': '{"xp":4}' });
  const parsed = await loadFluency(disk.storage, FLUENCY_KEY);
  equal(parsed.checks.length, 1);
  equal(parsed.checks[0]?.wpm, 12);
  equal(disk.mem.get(FLUENCY_KEY), raw);
  equal(disk.writes.length, 0);
  await saveFluencyCheck(disk.storage, FLUENCY_KEY, { ...fluencyRec, unitId: 3 });
  const saved = JSON.parse(disk.mem.get(FLUENCY_KEY) as string) as { note?: string; checks?: unknown[] };
  equal(saved.note, 'garde');
  equal(saved.checks?.length, 2);
  equal(disk.mem.get('arabgram@v1'), '{"xp":4}');
  equal(quarantineValues(disk, FLUENCY_KEY).length, 0);
});

test('fluidité : un JSON illisible est mis en quarantaine et n’est pas remplacé par {}', async () => {
  const raw = 'non json';
  const disk = memory({ [FLUENCY_KEY]: raw, 'arabgram@v1': '{"xp":4}' });
  equal(parseFluency(raw).checks.length, 0);
  equal((await loadFluency(disk.storage, FLUENCY_KEY)).checks.length, 0);
  equal(disk.mem.get(FLUENCY_KEY), raw);
  assertQuarantined(disk, FLUENCY_KEY, raw);
  await saveFluencyCheck(disk.storage, FLUENCY_KEY, fluencyRec);
  assertQuarantined(disk, FLUENCY_KEY, raw);
  equal(disk.mem.get('arabgram@v1'), '{"xp":4}');
  if (disk.mem.get(FLUENCY_KEY) !== raw) {
    equal(quarantineValues(disk, FLUENCY_KEY).includes(raw), true);
  }
});

test('fluidité : un JSON non objet est conservé, jamais écrasé en silence', async () => {
  const raw = 'null';
  const disk = memory({ [FLUENCY_KEY]: raw });
  await saveFluencyCheck(disk.storage, FLUENCY_KEY, fluencyRec);
  assertQuarantined(disk, FLUENCY_KEY, raw);
});

test('focus : un historique valide se relit inchangé', async () => {
  const raw = JSON.stringify(focusSaved);
  const disk = memory({ 'arabgram:focus@v1': raw, 'arabgram@v1': '{"xp":1}' });
  const store = createFocusStore(disk.storage, 'arabgram:focus@v1');
  const loaded = await store.load();
  equal(loaded.history.length, 1);
  equal(loaded.guideSeen, true);
  equal(disk.mem.get('arabgram:focus@v1'), raw);
  equal(parseFocusData(raw).history[0]?.id, 'r1');
  await store.save({ ...loaded, guideSeen: true });
  equal(JSON.parse(disk.mem.get('arabgram:focus@v1') as string).history[0].id, 'r1');
  equal(disk.mem.get('arabgram@v1'), '{"xp":1}');
  equal(quarantineValues(disk, 'arabgram:focus@v1').length, 0);
});

test('focus : un JSON illisible est mis en quarantaine au chargement et à l’écriture', async () => {
  const raw = '{oops';
  const disk = memory({ 'arabgram:focus@v1': raw, 'arabgram@v1': '{"xp":1}' });
  const store = createFocusStore(disk.storage, 'arabgram:focus@v1');
  const loaded = await store.load();
  equal(loaded.history.length, 0);
  equal(loaded.active, null);
  equal(loaded.guideSeen, false);
  assertQuarantined(disk, 'arabgram:focus@v1', raw);
  equal(disk.mem.get('arabgram:focus@v1'), raw);
  await store.save(emptyFocusData());
  assertQuarantined(disk, 'arabgram:focus@v1', raw);
  equal(disk.mem.get('arabgram@v1'), '{"xp":1}');
  if (disk.mem.get('arabgram:focus@v1') !== raw) {
    equal(quarantineValues(disk, 'arabgram:focus@v1').includes(raw), true);
  }
});

test('focus : un JSON non objet est conservé, jamais écrasé en silence', async () => {
  const raw = '"hello"';
  const disk = memory({ 'arabgram:focus@v1': raw });
  const store = createFocusStore(disk.storage, 'arabgram:focus@v1');
  await store.load();
  await store.save(emptyFocusData());
  assertQuarantined(disk, 'arabgram:focus@v1', raw);
});

test('si la copie de quarantaine échoue, la clé d’origine n’est pas écrasée', async () => {
  const raw = '{broken';
  const mem = new Map<string, string>([
    [FORMS_KEY, raw],
    [FLUENCY_KEY, raw],
    ['arabgram:focus@v1', raw],
  ]);
  const storage = {
    async getItem(key: string) {
      return mem.get(key) ?? null;
    },
    async setItem(key: string, value: string) {
      if (key.includes(':quarantine:')) throw new Error('quota');
      mem.set(key, value);
    },
  };
  await saveFormBox(storage, FORMS_KEY, { cards: {} }).catch(() => undefined);
  await saveFluencyCheck(storage, FLUENCY_KEY, fluencyRec).catch(() => undefined);
  const focus = createFocusStore(storage, 'arabgram:focus@v1');
  await focus.load().catch(() => undefined);
  await focus.save(emptyFocusData()).catch(() => undefined);
  equal(mem.get(FORMS_KEY), raw);
  equal(mem.get(FLUENCY_KEY), raw);
  equal(mem.get('arabgram:focus@v1'), raw);
});
