import type { APIRoute } from 'astro';
import { CATEGORIES, LOCALES, SITE_URL, localizedPath } from '../i18n/ui';
import { filterTiers } from '../lib/filter-data';

export const GET: APIRoute = () => {
  const lines = [
    '# PoE 2 Tiers — NeverSink Filter Lookup & Patcher',
    '',
    `> Daily auto-synced Path of Exile 2 loot filter tier database (${filterTiers.totalItems} indexed BaseTypes, NeverSink v${filterTiers.version}).`,
    '> Supports English (/), Japanese (/jp/), Korean (/kr/), and Traditional Chinese (/tw/).',
    '',
    '## Core Interactive Tools',
    `- [Tier Lookup](${SITE_URL}/lookup/): 4-language search across 7 NeverSink strictness levels with in-game loot label preview.`,
    `- [Snippet Patcher](${SITE_URL}/patcher/): Convert EN/JP/KR/TW item or base names into valid English BaseType Show rules for line 1 of your .filter.`,
    `- [Strictness Diff](${SITE_URL}/diff/): Compare any two NeverSink strictness levels (0-SOFT to 6-UBER-PLUS-STRICT).`,
    `- [Tier Changelog](${SITE_URL}/changelog/): Daily economy tier movement and NeverSink release notes.`,
    '',
    '## Category Tier Lists',
    ...CATEGORIES.map(
      (cat) => `- [${cat.toUpperCase()}](${SITE_URL}/tier/${cat}/): Filter tiers & strictness visibility for PoE 2 ${cat}.`
    ),
    '',
    '## Localized Editions',
    ...LOCALES.map(
      (loc) => `- ${loc.toUpperCase()}: ${SITE_URL}${localizedPath(loc, '/')}`
    ),
    '',
    '## Attribution',
    '- Upstream Source: https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2 (MIT License)',
    '- Sister Site: https://poe2quests.github.io/',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
