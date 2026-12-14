import type { APIRoute } from 'astro';
import { CATEGORIES, SITE_URL } from '../i18n/ui';
import { filterTiers, i18nItems } from '../lib/filter-data';

export const GET: APIRoute = () => {
  const topByCat = CATEGORIES.map((cat) => {
    const items = filterTiers.items
      .filter((it) => it.category === cat)
      .slice(0, 20)
      .map((it) => {
        const loc = i18nItems[it.baseType];
        const names = loc ? `${it.baseType} (${loc.jp} / ${loc.kr} / ${loc.tw})` : it.baseType;
        const semi = it.strictness['2-SEMI-STRICT']?.action || 'Show';
        const uber = it.strictness['5-UBER-STRICT']?.action || 'Show';
        return `  - ${names} | Tier: ${it.tier} | Semi-Strict: ${semi} | Uber-Strict: ${uber}`;
      })
      .join('\n');
    return `### ${cat.toUpperCase()} (${SITE_URL}/tier/${cat}/)\n${items}`;
  }).join('\n\n');

  const body = `# PoE 2 Tiers — Full Reference Dataset

- Source: NeverSinkDev/NeverSink-Filter-for-PoE2 (MIT License)
- Version: ${filterTiers.version}
- Synced At: ${filterTiers.syncedAt}
- Total Indexed BaseTypes: ${filterTiers.totalItems}

## Strictness Levels
${filterTiers.strictnessLevels.map((s) => `- ${s.key} (${s.label})`).join('\n')}

## Top Items by Category
${topByCat}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
