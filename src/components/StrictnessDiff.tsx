import { useMemo, useState } from 'preact/hooks';
import { UI_MESSAGES, type Locale } from '../i18n/ui';
import { filterTiers, i18nItems } from '../lib/filter-data';

interface Props {
  locale: Locale;
}

export default function StrictnessDiff({ locale }: Props) {
  const t = UI_MESSAGES[locale].diffUI;
  const catNames = UI_MESSAGES[locale].categories;
  const lookupT = UI_MESSAGES[locale].lookupUI;

  const [fromLevel, setFromLevel] = useState('2-SEMI-STRICT');
  const [toLevel, setToLevel] = useState('3-STRICT');
  const [category, setCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<'hidden' | 'retained'>('hidden');

  const { newlyHidden, stillShown } = useMemo(() => {
    const hidden: typeof filterTiers.items = [];
    const retained: typeof filterTiers.items = [];

    for (const item of filterTiers.items) {
      if (category !== 'all' && item.category !== category) continue;
      const fromAct = item.strictness[fromLevel]?.action || 'Show';
      const toAct = item.strictness[toLevel]?.action || 'Show';

      if (fromAct === 'Show' && toAct === 'Hide') {
        hidden.push(item);
      } else if (toAct === 'Show' && (item.tier === 'S' || item.tier === 'A' || item.tier === 'B')) {
        retained.push(item);
      }
    }

    return {
      newlyHidden: hidden.slice(0, 100),
      stillShown: retained.slice(0, 100),
    };
  }, [fromLevel, toLevel, category]);

  const rows = activeTab === 'hidden' ? newlyHidden : stillShown;

  return (
    <div class="space-y-6">
      {/* Controls */}
      <div class="grid gap-4 rounded-xl border border-border-subtle bg-bg-surface p-4 sm:grid-cols-3">
        <div>
          <label class="mb-1.5 block text-xs font-medium text-text-secondary">
            {t.fromLabel}
          </label>
          <select
            value={fromLevel}
            onChange={(e) => setFromLevel((e.target as HTMLSelectElement).value)}
            class="w-full rounded-lg border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-gold-primary focus:outline-none"
          >
            {filterTiers.strictnessLevels.map((lvl) => (
              <option value={lvl.key}>{lvl.key}</option>
            ))}
          </select>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-medium text-text-secondary">
            {t.toLabel}
          </label>
          <select
            value={toLevel}
            onChange={(e) => setToLevel((e.target as HTMLSelectElement).value)}
            class="w-full rounded-lg border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-gold-primary focus:outline-none"
          >
            {filterTiers.strictnessLevels.map((lvl) => (
              <option value={lvl.key}>{lvl.key}</option>
            ))}
          </select>
        </div>

        <div>
          <label class="mb-1.5 block text-xs font-medium text-text-secondary">
            {t.categoryLabel}
          </label>
          <select
            value={category}
            onChange={(e) => setCategory((e.target as HTMLSelectElement).value)}
            class="w-full rounded-lg border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-gold-primary focus:outline-none"
          >
            <option value="all">{lookupT.allCategories}</option>
            {(['currency', 'omens', 'runes', 'essences', 'bases', 'uniques'] as const).map(
              (cat) => (
                <option value={cat}>{catNames[cat].name}</option>
              )
            )}
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('hidden')}
          class={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
            activeTab === 'hidden'
              ? 'border-red-500/50 bg-red-500/15 text-red-200'
              : 'border-border-subtle bg-bg-surface text-text-secondary hover:text-text-primary'
          }`}
        >
          {t.newlyHiddenTab} ({newlyHidden.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('retained')}
          class={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
            activeTab === 'retained'
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
              : 'border-border-subtle bg-bg-surface text-text-secondary hover:text-text-primary'
          }`}
        >
          {t.stillShownTab} ({stillShown.length})
        </button>
      </div>

      {/* Diff Table */}
      <div class="overflow-x-auto rounded-xl border border-border-subtle bg-bg-surface">
        {rows.length === 0 ? (
          <div class="p-8 text-center text-sm text-text-muted">{t.noDiff}</div>
        ) : (
          <table class="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr class="border-b border-border-subtle bg-bg-elevated/60 text-xs uppercase tracking-wider text-text-muted">
                <th class="px-4 py-3">{t.itemCol}</th>
                <th class="px-3 py-3">{t.tierCol}</th>
                <th class="px-3 py-3 text-center">{t.fromActionCol}</th>
                <th class="px-3 py-3 text-center">{t.toActionCol}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-subtle/60">
              {rows.map((item) => {
                const fromAct = item.strictness[fromLevel]?.action || 'Show';
                const toAct = item.strictness[toLevel]?.action || 'Show';
                const loc = i18nItems[item.baseType];
                return (
                  <tr key={item.baseType} class="hover:bg-bg-elevated/40">
                    <td class="px-4 py-2.5">
                      <div class="font-medium text-text-primary">{item.baseType}</div>
                      {loc && locale !== 'en' && (
                        <div class="text-xs text-text-muted">{loc[locale]}</div>
                      )}
                    </td>
                    <td class="px-3 py-2.5 font-mono text-xs font-bold text-gold-bright">
                      {item.tier}
                    </td>
                    <td class="px-3 py-2.5 text-center">
                      <span
                        class={`rounded px-2 py-0.5 font-mono text-xs ${
                          fromAct === 'Show'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-zinc-800 text-zinc-500'
                        }`}
                      >
                        {fromAct === 'Show' ? lookupT.show : lookupT.hide}
                      </span>
                    </td>
                    <td class="px-3 py-2.5 text-center">
                      <span
                        class={`rounded px-2 py-0.5 font-mono text-xs ${
                          toAct === 'Show'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-red-500/20 text-red-300'
                        }`}
                      >
                        {toAct === 'Show' ? lookupT.show : lookupT.hide}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
