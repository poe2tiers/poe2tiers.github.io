#!/usr/bin/env node
/**
 * Syncs NeverSink's Path of Exile 2 Loot Filters (7 strictness levels + CHANGELOG.md)
 * from GitHub and outputs structured JSON indices for PoE 2 Tiers.
 *
 * Usage:
 *   node scripts/sync-neversink.mjs
 *   node scripts/sync-neversink.mjs --dry-run
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'src', 'data');
const TIERS_PATH = path.join(DATA_DIR, 'filter-tiers.json');
const CHANGES_PATH = path.join(DATA_DIR, 'tier-changes.json');

const BASE_RAW_URL =
  'https://raw.githubusercontent.com/NeverSinkDev/NeverSink-Filter-for-PoE2/main';

export const STRICTNESS_LEVELS = [
  { key: '0-SOFT', label: 'Soft', file: "NeverSink's filter 2 - 0-SOFT.filter" },
  { key: '1-REGULAR', label: 'Regular', file: "NeverSink's filter 2 - 1-REGULAR.filter" },
  { key: '2-SEMI-STRICT', label: 'Semi-Strict', file: "NeverSink's filter 2 - 2-SEMI-STRICT.filter" },
  { key: '3-STRICT', label: 'Strict', file: "NeverSink's filter 2 - 3-STRICT.filter" },
  { key: '4-VERY-STRICT', label: 'Very Strict', file: "NeverSink's filter 2 - 4-VERY-STRICT.filter" },
  { key: '5-UBER-STRICT', label: 'Uber Strict', file: "NeverSink's filter 2 - 5-UBER-STRICT.filter" },
  { key: '6-UBER-PLUS-STRICT', label: 'Uber Plus Strict', file: "NeverSink's filter 2 - 6-UBER-PLUS-STRICT.filter" },
];

const TIER_RANK = { S: 6, A: 5, B: 4, C: 3, D: 2, E: 1 };

function normalizeTier(rawTier = '', rawType = '') {
  const t = rawTier.toLowerCase().trim();
  if (t === 's' || t === 't1' || t === 'mirror' || t === 'chancing' || t.includes('stier')) return 'S';
  if (t === 'a' || t === 't2' || t.includes('high')) return 'A';
  if (t === 'b' || t === 't3' || t.includes('mid')) return 'B';
  if (t === 'c' || t === 't4') return 'C';
  if (t === 'd' || t === 't5') return 'D';
  if (t === 'e' || t === 't6' || t.includes('low') || t.includes('any')) return 'E';

  if (rawType.includes('leveling')) return 'D';
  if (t.startsWith('stack3')) return 'A';
  if (t.startsWith('stack2')) return 'B';
  if (t.startsWith('stack1')) return 'C';
  return 'C';
}

function mapCategory(rawType = '', classes = [], baseType = '') {
  const typeLower = rawType.toLowerCase();
  const baseLower = baseType.toLowerCase();
  const classLower = classes.join(' ').toLowerCase();

  if (typeLower.includes('omen') || baseLower.startsWith('omen of')) return 'omens';
  if (
    typeLower.includes('socketable') ||
    typeLower.includes('rune') ||
    typeLower.includes('soulcore') ||
    baseLower.includes('rune') ||
    baseLower.includes('soul core') ||
    baseLower.includes('talisman')
  ) {
    return 'runes';
  }
  if (
    typeLower.includes('essence') ||
    typeLower.includes('catalyst') ||
    typeLower.includes('delirium') ||
    typeLower.includes('emotion') ||
    typeLower.includes('fragment') ||
    typeLower.includes('splinter') ||
    typeLower.includes('tablet') ||
    typeLower.includes('breach') ||
    baseLower.includes('essence of') ||
    baseLower.includes('catalyst') ||
    baseLower.includes('distilled ') ||
    baseLower.includes('splinter') ||
    baseLower.includes('simulacrum')
  ) {
    return 'essences';
  }
  if (typeLower.includes('unique') || typeLower.startsWith('uniques')) return 'uniques';
  if (
    typeLower.includes('currency') ||
    baseLower.includes('orb') ||
    baseLower.includes('mirror of kalandra') ||
    baseLower.includes("hinekora's lock") ||
    baseLower.includes('scroll of wisdom') ||
    baseLower.includes('shard')
  ) {
    return 'currency';
  }
  if (
    typeLower.includes('craft') ||
    typeLower.includes('exotic') ||
    typeLower.includes('rare') ||
    typeLower.includes('normalmagic') ||
    typeLower.includes('chancing') ||
    typeLower.includes('gear') ||
    typeLower.includes('jewellery') ||
    classLower.includes('armour') ||
    classLower.includes('helmet') ||
    classLower.includes('glove') ||
    classLower.includes('boot') ||
    classLower.includes('sword') ||
    classLower.includes('bow') ||
    classLower.includes('wand') ||
    classLower.includes('staff') ||
    classLower.includes('mace') ||
    classLower.includes('quarterstaff') ||
    classLower.includes('crossbow') ||
    classLower.includes('sceptre') ||
    classLower.includes('shield') ||
    classLower.includes('focus') ||
    classLower.includes('quiver') ||
    classLower.includes('ring') ||
    classLower.includes('amulet') ||
    classLower.includes('belt')
  ) {
    return 'bases';
  }
  return 'other';
}

function extractQuotedList(line) {
  const matches = [...line.matchAll(/"([^"]+)"/g)];
  return matches.map((m) => m[1]);
}

function parseColor(line) {
  const parts = line.trim().split(/\s+/).slice(1).map(Number);
  if (parts.length < 3 || parts.some(Number.isNaN)) return null;
  const [r, g, b, a = 255] = parts;
  return [r, g, b, a];
}

export function parseFilterFile(content) {
  const lines = content.split(/\r?\n/);
  let version = 'unknown';
  const rules = [];
  let current = null;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('# VERSION:')) {
      version = trimmed.replace('# VERSION:', '').trim();
      continue;
    }

    if (trimmed.startsWith('Show') || trimmed.startsWith('Hide')) {
      if (current) rules.push(current);
      const action = trimmed.startsWith('Show') ? 'Show' : 'Hide';
      const typeMatch = trimmed.match(/\$type->([^\s]+)/);
      const tierMatch = trimmed.match(/\$tier->([^\s]+)/);
      current = {
        action,
        rawType: typeMatch ? typeMatch[1] : '',
        rawTier: tierMatch ? tierMatch[1] : '',
        baseTypes: [],
        classes: [],
        rarities: [],
        isLeveling: false,
        hasAreaLevelConstraint: false,
        style: {
          fontSize: 32,
          textColor: [200, 200, 200, 255],
          borderColor: [0, 0, 0, 0],
          backgroundColor: [15, 15, 18, 220],
          playEffect: null,
          minimapIcon: null,
        },
      };
      continue;
    }

    if (!current) continue;
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (trimmed.startsWith('BaseType')) {
      current.baseTypes.push(...extractQuotedList(trimmed));
    } else if (trimmed.startsWith('Class')) {
      current.classes.push(...extractQuotedList(trimmed));
    } else if (trimmed.startsWith('Rarity')) {
      current.rarities = trimmed.replace(/^Rarity\s*[=<>!]*\s*/, '').split(/\s+/);
    } else if (trimmed.startsWith('AreaLevel')) {
      current.hasAreaLevelConstraint = true;
      if (trimmed.includes('<=') || trimmed.includes('<')) {
        current.isLeveling = true;
      }
    } else if (trimmed.startsWith('SetFontSize')) {
      const size = Number(trimmed.split(/\s+/)[1]);
      if (!Number.isNaN(size)) current.style.fontSize = size;
    } else if (trimmed.startsWith('SetTextColor')) {
      const c = parseColor(trimmed);
      if (c) current.style.textColor = c;
    } else if (trimmed.startsWith('SetBorderColor')) {
      const c = parseColor(trimmed);
      if (c) current.style.borderColor = c;
    } else if (trimmed.startsWith('SetBackgroundColor')) {
      const c = parseColor(trimmed);
      if (c) current.style.backgroundColor = c;
    } else if (trimmed.startsWith('PlayEffect')) {
      current.style.playEffect = trimmed.replace('PlayEffect', '').trim();
    } else if (trimmed.startsWith('MinimapIcon')) {
      current.style.minimapIcon = trimmed.replace('MinimapIcon', '').trim();
    }
  }

  if (current) rules.push(current);
  return { version, rules };
}

function parseChangelog(markdown) {
  const sections = [];
  const lines = markdown.split(/\r?\n/);
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const versionHeader = line.match(/^#\s+\*\*VERSION\s+([^*]+)\*\*(.*)$/i);
    if (versionHeader) {
      if (current) sections.push(current);
      current = {
        version: versionHeader[1].trim(),
        title: versionHeader[2].replace(/^[\s-]+/, '').trim() || 'Filter Update',
        notes: [],
      };
      continue;
    }
    if (current && line.startsWith('- ')) {
      current.notes.push(line.slice(2).trim());
    }
    if (sections.length >= 4 && current && current.notes.length >= 12) break;
  }
  if (current) sections.push(current);
  return sections.slice(0, 4);
}

async function fetchText(url, retries = 2) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
      }
      return await res.text();
    } catch (err) {
      if (attempt === retries) {
        try {
          const { stdout } = await execFileAsync('curl', ['-fsSL', url], {
            maxBuffer: 25 * 1024 * 1024,
          });
          return stdout;
        } catch {
          throw err;
        }
      }
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
}

async function readExistingJson(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  console.log(`[sync-neversink] Fetching ${STRICTNESS_LEVELS.length} filters + CHANGELOG.md${isDryRun ? ' (dry-run)' : ''}...`);

  const changelogMd = await fetchText(`${BASE_RAW_URL}/CHANGELOG.md`);
  const filterTexts = [];
  for (const lvl of STRICTNESS_LEVELS) {
    filterTexts.push(await fetchText(`${BASE_RAW_URL}/${encodeURIComponent(lvl.file)}`));
  }

  let detectedVersion = 'unknown';
  const itemMap = new Map();

  for (let i = 0; i < STRICTNESS_LEVELS.length; i++) {
    const lvl = STRICTNESS_LEVELS[i];
    const parsed = parseFilterFile(filterTexts[i]);
    if (parsed.version !== 'unknown') detectedVersion = parsed.version;

    for (const rule of parsed.rules) {
      if (rule.baseTypes.length === 0) continue;
      // Skip pure leveling overrides if an endgame rule already exists for this BaseType
      for (const baseType of rule.baseTypes) {
        if (!baseType || baseType === 'Gold') continue;
        const key = baseType;
        if (!itemMap.has(key)) {
          itemMap.set(key, {
            baseType,
            category: mapCategory(rule.rawType, rule.classes, baseType),
            rawType: rule.rawType || 'general',
            rawTier: rule.rawTier || 'normal',
            tier: normalizeTier(rule.rawTier, rule.rawType),
            classes: rule.classes,
            strictness: {},
            _isLevelingOnly: rule.isLeveling,
          });
        }

        const entry = itemMap.get(key);
        // Prefer non-leveling endgame rule metadata
        if (entry._isLevelingOnly && !rule.isLeveling) {
          entry.category = mapCategory(rule.rawType, rule.classes, baseType);
          entry.rawType = rule.rawType || entry.rawType;
          entry.rawTier = rule.rawTier || entry.rawTier;
          entry.tier = normalizeTier(rule.rawTier, rule.rawType);
          entry._isLevelingOnly = false;
        }

        if (!entry.strictness[lvl.key] || (entry._isLevelingOnly && !rule.isLeveling)) {
          entry.strictness[lvl.key] = {
            action: rule.action,
            tier: normalizeTier(rule.rawTier, rule.rawType),
            rawTier: rule.rawTier,
            style: rule.style,
          };
        }
      }
    }
  }

  // Finalize items: fill any missing strictness levels with sensible fallback & attach defaultStyle
  const items = [];
  for (const entry of itemMap.values()) {
    delete entry._isLevelingOnly;
    let lastKnown = null;
    for (const lvl of STRICTNESS_LEVELS) {
      if (entry.strictness[lvl.key]) {
        lastKnown = entry.strictness[lvl.key];
      } else if (lastKnown) {
        entry.strictness[lvl.key] = { ...lastKnown };
      } else {
        entry.strictness[lvl.key] = {
          action: 'Show',
          tier: entry.tier,
          rawTier: entry.rawTier,
          style: {
            fontSize: 32,
            textColor: [200, 200, 200, 255],
            borderColor: [0, 0, 0, 0],
            backgroundColor: [15, 15, 18, 220],
            playEffect: null,
            minimapIcon: null,
          },
        };
      }
    }
    const semi = entry.strictness['2-SEMI-STRICT'] || entry.strictness['0-SOFT'];
    entry.defaultStyle = semi.style;
    items.push(entry);
  }

  items.sort((a, b) => {
    const rankDiff = (TIER_RANK[b.tier] || 0) - (TIER_RANK[a.tier] || 0);
    if (rankDiff !== 0) return rankDiff;
    return a.baseType.localeCompare(b.baseType);
  });

  const categoryCounts = items.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {});

  const outputTiers = {
    version: detectedVersion,
    syncedAt: new Date().toISOString(),
    source: 'NeverSinkDev/NeverSink-Filter-for-PoE2',
    strictnessLevels: STRICTNESS_LEVELS.map(({ key, label }) => ({ key, label })),
    totalItems: items.length,
    categoryCounts,
    items,
  };

  // Compute tier changes against previous snapshot
  const prevTiers = await readExistingJson(TIERS_PATH);
  const prevMap = new Map((prevTiers?.items || []).map((it) => [it.baseType, it]));
  const upgrades = [];
  const downgrades = [];
  const newlyAdded = [];

  for (const item of items) {
    const prev = prevMap.get(item.baseType);
    if (!prev) {
      if (prevTiers) newlyAdded.push({ baseType: item.baseType, category: item.category, toTier: item.tier });
      continue;
    }
    const oldRank = TIER_RANK[prev.tier] || 0;
    const newRank = TIER_RANK[item.tier] || 0;
    if (newRank > oldRank) {
      upgrades.push({
        baseType: item.baseType,
        category: item.category,
        fromTier: prev.tier,
        toTier: item.tier,
      });
    } else if (newRank < oldRank) {
      downgrades.push({
        baseType: item.baseType,
        category: item.category,
        fromTier: prev.tier,
        toTier: item.tier,
      });
    }
  }

  const releaseNotes = parseChangelog(changelogMd);
  const outputChanges = {
    version: detectedVersion,
    comparedFromVersion: prevTiers?.version || detectedVersion,
    syncedAt: outputTiers.syncedAt,
    upgrades: upgrades.slice(0, 100),
    downgrades: downgrades.slice(0, 100),
    newlyAdded: newlyAdded.slice(0, 100),
    releaseNotes,
  };

  console.log(`[sync-neversink] Version: ${detectedVersion}`);
  console.log(`[sync-neversink] Indexed ${items.length} unique BaseTypes`);
  console.log(`[sync-neversink] Categories:`, categoryCounts);
  console.log(`[sync-neversink] Changes: +${upgrades.length} upgrades, -${downgrades.length} downgrades, ${newlyAdded.length} new`);

  if (!isDryRun) {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(TIERS_PATH, JSON.stringify(outputTiers, null, 2), 'utf8');
    await fs.writeFile(CHANGES_PATH, JSON.stringify(outputChanges, null, 2), 'utf8');
    console.log(`[sync-neversink] Wrote ${TIERS_PATH} and ${CHANGES_PATH}`);
  } else {
    console.log('[sync-neversink] Dry run complete — no files written.');
  }
}

main().catch((err) => {
  console.error('[sync-neversink] Error:', err);
  process.exit(1);
});
