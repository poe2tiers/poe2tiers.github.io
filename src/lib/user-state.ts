export interface PatchProfile {
  id: string;
  name: string;
  armorClass: string;
  weaponClass: string;
  minItemLevel: number;
  rarity: string;
  selectedBases: string[];
}

const KEYS = {
  watchlist: 'poe2tiers_watchlist',
  profiles: 'poe2tiers_patch_profiles',
  activeProfileId: 'poe2tiers_active_profile',
  strictness: 'poe2tiers_strictness',
  lastVersion: 'poe2tiers_last_version',
} as const;

export const DEFAULT_PROFILE: PatchProfile = {
  id: 'default',
  name: 'Default Build',
  armorClass: 'any',
  weaponClass: 'any',
  minItemLevel: 82,
  rarity: 'Any',
  selectedBases: ['Gemini Bow', 'Ancestral Tiara'],
};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function getWatchlist(): string[] {
  return readJson<string[]>(KEYS.watchlist, []);
}

export function toggleWatchlistItem(baseType: string): string[] {
  const current = getWatchlist();
  const next = current.includes(baseType)
    ? current.filter((b) => b !== baseType)
    : [baseType, ...current];
  writeJson(KEYS.watchlist, next);
  return next;
}

export function getPreferredStrictness(fallback = '2-SEMI-STRICT'): string {
  if (!isBrowser()) return fallback;
  return window.localStorage.getItem(KEYS.strictness) || fallback;
}

export function setPreferredStrictness(strictness: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.strictness, strictness);
  } catch {
    // Ignore
  }
}

export function getLastSeenVersion(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(KEYS.lastVersion);
}

export function setLastSeenVersion(version: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.lastVersion, version);
  } catch {
    // Ignore
  }
}

export function getPatchProfiles(): PatchProfile[] {
  const saved = readJson<PatchProfile[]>(KEYS.profiles, []);
  return saved.length > 0 ? saved : [DEFAULT_PROFILE];
}

export function savePatchProfiles(profiles: PatchProfile[]): void {
  writeJson(KEYS.profiles, profiles);
}

export function getActiveProfileId(): string {
  if (!isBrowser()) return DEFAULT_PROFILE.id;
  return window.localStorage.getItem(KEYS.activeProfileId) || DEFAULT_PROFILE.id;
}

export function setActiveProfileId(id: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.activeProfileId, id);
  } catch {
    // Ignore
  }
}

export function toggleBaseInActiveProfile(baseType: string): string[] {
  const profiles = getPatchProfiles();
  const activeId = getActiveProfileId();
  const idx = profiles.findIndex((p) => p.id === activeId);
  const targetIdx = idx >= 0 ? idx : 0;
  const target = { ...profiles[targetIdx] };
  const exists = target.selectedBases.includes(baseType);
  target.selectedBases = exists
    ? target.selectedBases.filter((b) => b !== baseType)
    : [...target.selectedBases, baseType];
  profiles[targetIdx] = target;
  savePatchProfiles(profiles);
  return target.selectedBases;
}
