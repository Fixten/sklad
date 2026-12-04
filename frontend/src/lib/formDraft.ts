export interface FormDraftEnvelope {
  version: 1;
  savedAt: string;
  values: unknown;
}

export function readFormDraft(key: string): FormDraftEnvelope | undefined {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") {
      localStorage.removeItem(key);
      return undefined;
    }
    const envelope = parsed as Partial<FormDraftEnvelope>;
    if (envelope.version !== 1 || typeof envelope.savedAt !== "string") {
      localStorage.removeItem(key);
      return undefined;
    }
    if (!("values" in envelope)) {
      localStorage.removeItem(key);
      return undefined;
    }
    return envelope as FormDraftEnvelope;
  } catch {
    localStorage.removeItem(key);
    return undefined;
  }
}

export function writeFormDraft(key: string, values: unknown) {
  const envelope: FormDraftEnvelope = {
    version: 1,
    savedAt: new Date().toISOString(),
    values,
  };
  localStorage.setItem(key, JSON.stringify(envelope));
}

export function clearFormDraft(key: string) {
  localStorage.removeItem(key);
}

export function hasFormDraft(key: string) {
  return readFormDraft(key) !== undefined;
}
