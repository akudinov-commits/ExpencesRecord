export type CurrencyMode = 'remember' | 'fixed' | 'ask';
export interface Preferences {
  version: 1;
  categoryMode: CurrencyMode;
  fixedCategory?: string;
  lastUsedCategory?: string;
  categories: string[];
  currencies: string[];
  mode: CurrencyMode;
  fixed?: string;
  lastUsed?: string;
}

export const defaults = (): Preferences => ({ version: 1, categories: [], currencies: [], mode: 'remember', categoryMode: 'remember' });
export function isPhone(userAgent: string): boolean {
  return /iPhone|iPod/i.test(userAgent) || /Android/i.test(userAgent) && /Mobile/i.test(userAgent);
}

const key = 'expences-record.expense-preferences';
const categoryPattern = /^[a-z][a-z0-9-]{0,63}$/;
const currencyPattern = /^[A-Z]{3}$/;
function validList(value: unknown, pattern: RegExp): boolean {
  return Array.isArray(value) && value.length <= 128 &&
    value.every(item => typeof item === 'string' && pattern.test(item)) && new Set(value).size === value.length;
}
function validCode(value: unknown): boolean {
  return value === undefined || typeof value === 'string' && currencyPattern.test(value);
}
type StoredPreferences = Omit<Preferences, 'categoryMode'> & { categoryMode?: CurrencyMode };
function valid(value: unknown): value is StoredPreferences {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return Object.keys(record).every(name => ['version', 'categories', 'currencies', 'mode', 'fixed', 'lastUsed', 'categoryMode', 'fixedCategory', 'lastUsedCategory'].includes(name)) &&
    record.version === 1 && validList(record.categories, categoryPattern) && validList(record.currencies, currencyPattern) &&
    (record.mode === 'remember' || record.mode === 'fixed' || record.mode === 'ask') &&
    validCode(record.fixed) && validCode(record.lastUsed) &&
    (record.categoryMode === undefined || record.categoryMode === 'remember' || record.categoryMode === 'fixed' || record.categoryMode === 'ask') &&
    [record.fixedCategory, record.lastUsedCategory].every(item => item === undefined || typeof item === 'string' && categoryPattern.test(item));
}
function withinLimit(raw: string): boolean { return new TextEncoder().encode(raw).length <= 32768; }
export function createPreferences(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null) {
  return {
    read(): Preferences {
      try {
        const raw = storage?.getItem(key);
        if (!raw || !withinLimit(raw)) return defaults();
        const value: unknown = JSON.parse(raw);
        return valid(value) ? { ...value, categoryMode: value.categoryMode ?? 'remember' } : defaults();
      } catch { return defaults(); }
    },
    save(value: Preferences): boolean {
      try {
        const raw = JSON.stringify(value);
        if (!storage || !valid(value) || !withinLimit(raw)) return false;
        storage.setItem(key, raw);
        return true;
      } catch { return false; }
    },
    reset(): boolean {
      try {
        if (!storage) return false;
        storage.removeItem(key);
        return true;
      } catch { return false; }
    },
  };
}
export function browserPreferences() {
  let storage: Storage | null = null;
  try { storage = window.localStorage; } catch { /* Storage may be blocked. */ }
  return createPreferences(storage);
}
