import filterTiersRaw from '../data/filter-tiers.json';
import tierChangesRaw from '../data/tier-changes.json';
import i18nItemsRaw from '../data/i18n-items.json';

export interface FilterStyle {
  fontSize: number;
  textColor: [number, number, number, number];
  borderColor: [number, number, number, number];
  backgroundColor: [number, number, number, number];
  playEffect: string | null;
  minimapIcon: string | null;
}

export interface StrictnessEntry {
  action: 'Show' | 'Hide';
  tier: string;
  rawTier: string;
  style: FilterStyle;
}

export interface FilterItem {
  baseType: string;
  category: 'currency' | 'omens' | 'runes' | 'essences' | 'bases' | 'uniques' | 'other';
  rawType: string;
  rawTier: string;
  tier: string;
  classes: string[];
  strictness: Record<string, StrictnessEntry>;
  defaultStyle: FilterStyle;
}

export interface FilterTiersData {
  version: string;
  syncedAt: string;
  source: string;
  strictnessLevels: Array<{ key: string; label: string }>;
  totalItems: number;
  categoryCounts: Record<string, number>;
  items: FilterItem[];
}

export interface TierChangeEntry {
  baseType: string;
  category: string;
  fromTier?: string;
  toTier: string;
}

export interface TierChangesData {
  version: string;
  comparedFromVersion: string;
  syncedAt: string;
  upgrades: TierChangeEntry[];
  downgrades: TierChangeEntry[];
  newlyAdded: TierChangeEntry[];
  releaseNotes: Array<{
    version: string;
    title: string;
    notes: string[];
  }>;
}

export interface LocalizedItemEntry {
  en: string;
  jp: string;
  kr: string;
  tw: string;
  category: string;
}

export const filterTiers = filterTiersRaw as FilterTiersData;
export const tierChanges = tierChangesRaw as TierChangesData;
export const i18nItems = i18nItemsRaw as Record<string, LocalizedItemEntry>;

export function rgbaToCss(rgba: [number, number, number, number] | undefined, fallback = 'rgba(20,20,24,0.9)'): string {
  if (!rgba || rgba.length < 3) return fallback;
  const [r, g, b, a = 255] = rgba;
  return `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(2)})`;
}

export function getBeamColor(playEffect: string | null): string | null {
  if (!playEffect) return null;
  const token = playEffect.split(/\s+/)[0]?.toLowerCase();
  const map: Record<string, string> = {
    red: '#ef4444',
    orange: '#f97316',
    yellow: '#eab308',
    white: '#f8fafc',
    blue: '#3b82f6',
    green: '#22c55e',
    purple: '#a855f7',
    pink: '#ec4899',
    cyan: '#06b6d4',
    brown: '#a16207',
    grey: '#9ca3af',
  };
  return map[token] || '#eab308';
}
