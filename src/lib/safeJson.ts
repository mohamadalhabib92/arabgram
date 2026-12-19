/**
 * Lecture JSON des clés secondaires.
 * Une valeur illisible ou non objet n’est jamais remplacée par `{}` sans copie.
 * Les octets d’origine sont recopiés sous `${clé}:quarantine:${horodatage}`.
 * La clé d’origine reste en place tant que cette copie n’a pas réussi.
 */

export type JsonStorage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};

export function quarantineKey(storageKey: string, at: number): string {
  return `${storageKey}:quarantine:${at}`;
}

export function parseStoredObject(raw: string | null): { ok: true; value: Record<string, unknown> | null } | { ok: false; raw: string } {
  if (raw == null) return { ok: true, value: null };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ok: true, value: parsed as Record<string, unknown> };
    }
    return { ok: false, raw };
  } catch {
    return { ok: false, raw };
  }
}

export async function quarantineRaw(storage: JsonStorage, key: string, raw: string, at = Date.now()): Promise<string> {
  const qk = quarantineKey(key, at);
  await storage.setItem(qk, raw);
  return qk;
}

/** Copie les octets illisibles. En cas d’échec, la clé d’origine n’est pas touchée. */
export async function preserveUnreadable(storage: JsonStorage, key: string, raw: string, at = Date.now()): Promise<boolean> {
  try {
    await quarantineRaw(storage, key, raw, at);
    return true;
  } catch {
    return false;
  }
}

/**
 * Lit un objet JSON. Valeur absente ⇒ null.
 * Valeur illisible ⇒ quarantaine, puis null (l’appelant rend un état vide en mémoire).
 */
export async function readStoredObject(storage: JsonStorage, key: string, at = Date.now()): Promise<Record<string, unknown> | null> {
  const raw = await storage.getItem(key);
  const parsed = parseStoredObject(raw);
  if (parsed.ok) return parsed.value;
  await preserveUnreadable(storage, key, parsed.raw, at);
  return null;
}

/**
 * Base d’une écriture. Si la valeur actuelle est illisible, elle est d’abord
 * copiée en quarantaine. Si cette copie échoue, l’écriture est refusée.
 */
export async function baseForWrite(storage: JsonStorage, key: string, at = Date.now()): Promise<Record<string, unknown>> {
  const raw = await storage.getItem(key);
  const parsed = parseStoredObject(raw);
  if (parsed.ok) return parsed.value ?? {};
  const kept = await preserveUnreadable(storage, key, parsed.raw, at);
  if (!kept) throw new Error('quarantine-failed');
  return {};
}
