import { useEffect, useMemo, useState } from 'preact/hooks';
import { CATEGORIES, UI_MESSAGES, localizedPath, type Locale } from '../i18n/ui';
import {
  filterTiers,
  getBeamColor,
  i18nItems,
  rgbaToCss,
  type FilterItem,
} from '../lib/filter-data';
import {
  getActiveProfileId,
  getLastSeenVersion,
  getPatchProfiles,
  getPreferredStrictness,
  getWatchlist,
  setLastSeenVersion,
  setPreferredStrictness,
  toggleBaseInActiveProfile,
  toggleWatchlistItem,
} from '../lib/user-state';

interface Props {
  locale: Locale;
  initialCategory?: string;
  hideCategoryFilter?: boolean;
  defaultStrictness?: string;
}

const TIER_BADGE: Record<string, string> = {
  S: 'bg-red-950/80 text-red-300 border-red-500/60',
  A: 'bg-amber-950/80 text-amber-300 border-amber-500/60',
  B: 'bg-yellow-950/70 text-yellow-200 border-yellow-500/50',
  C: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/50',
  D: 'bg-sky-950/70 text-sky-300 border-sky-500/50',
  E: 'bg-zinc-900 text-zinc-400 border-zinc-700',
};

export default function TierLookup({
  locale,
  initialCategory = 'all',
  hideCategoryFilter = false,
  defaultStrictness = '2-SEMI-STRICT',
}: Props) {
  const t = UI_MESSAGES[locale].lookupUI;
  const ret = UI_MESSAGES[locale].retention;
  const catNames = UI_MESSAGES[locale].categories;

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [tierFilter, setTierFilter] = useState('all');
  const [activeStrictness, setActiveStrictness] = useState(defaultStrictness);
  const [clickedBase, setClickedBase] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [patchedBases, setPatchedBases] = useState<string[]>([]);
  const [showWatchlistOnly, setShowWatchlistOnly] = useState(false);
  const [updatedFromVersion, setUpdatedFromVersion] = useState<string | null>(null);

  useEffect(() => {
    setWatchlist(getWatchlist());
    const profiles = getPatchProfiles();
    const activeId = getActiveProfileId();
    const active = profiles.find((p) => p.id === activeId) || profiles[0];
    setPatchedBases(active?.selectedBases || []);
    setActiveStrictness(getPreferredStrictness(defaultStrictness));

    const prevVer = getLastSeenVersion();
    if (prevVer && prevVer !== filterTiers.version) {
      setUpdatedFromVersion(prevVer);
    }
    setLastSeenVersion(filterTiers.version);
  }, [defaultStrictness]);

  const handleStrictnessChange = (key: string) => {
    setActiveStrictness(key);
    setPreferredStrictness(key);
  };

  const handleToggleWatch = (e: Event, baseType: string) => {
    e.stopPropagation();
    setWatchlist(toggleWatchlistItem(baseType));
  };

  const handleTogglePatch = (e: Event, baseType: string) => {
    e.stopPropagation();
    setPatchedBases(toggleBaseInActiveProfile(baseType));
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return filterTiers.items.filter((item) => {
      if (showWatchlistOnly && !watchlist.includes(item.baseType)) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (tierFilter !== 'all' && item.tier !== tierFilter) return false;
      if (!q) return true;
      if (item.baseType.toLowerCase().includes(q)) return true;
      const loc = i18nItems[item.baseType];
      if (!loc) return false;
      return (
        loc.jp.toLowerCase().includes(q) ||
        loc.kr.toLowerCase().includes(q) ||
        loc.tw.toLowerCase().includes(q)
      );
    });
  }, [query, category, tierFilter, showWatchlistOnly, watchlist]);

  const visibleRows = useMemo(() => filtered.slice(0, 60), [filtered]);

  const selectedItem: FilterItem | undefined = useMemo(() => {
    if (clickedBase) {
      const found = visibleRows.find((i) => i.baseType === clickedBase);
      if (found) return found;
    }
    if (!query.trim() && !showWatchlistOnly) {
      const divine = visibleRows.find((i) => i.baseType === 'Divine Orb');
      if (divine) return divine;
    }
    return visibleRows[0];
  }, [clickedBase, visibleRows, query, showWatchlistOnly]);

  const activeEntry = selectedItem?.strictness[activeStrictness];
  const previewStyle = activeEntry?.style || selectedItem?.defaultStyle;
  const beamColor = getBeamColor(previewStyle?.playEffect ?? null);
  const selectedLocalized = selectedItem ? i18nItems[selectedItem.baseType] : undefined;
  const isLevelingStrictness =
    activeStrictness === '0-SOFT' || activeStrictness === '1-REGULAR';

  return (
    <div class="space-y-4">
      {/* Version Update Banner (shown if upstream version changed since last visit) */}
      {updatedFromVersion && (
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-gold-primary/50 bg-gold-primary/10 px-3.5 py-2 text-xs">
          <span class="text-text-primary">
            {ret.versionUpdated}{' '}
            <strong class="font-mono text-gold-bright">
              v{updatedFromVersion} → v{filterTiers.version}
            </strong>
          </span>
          <a
            href={localizedPath(locale, '/changelog/')}
            class="font-semibold text-gold-bright underline-offset-4 hover:underline"
          >
            {ret.viewChanges} →
          </a>
        </div>
      )}

      {/* Workbench Toolbar */}
      <div class="poe-panel rounded-sm p-3.5 sm:p-4 space-y-3">
        <div class="grid gap-2.5 md:grid-cols-12">
          <div class="md:col-span-6">
            <input
              type="search"
              value={query}
              onInput={(e) => {
                setQuery((e.target as HTMLInputElement).value);
                setClickedBase(null);
              }}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              class="w-full rounded-sm border border-border-subtle bg-bg-primary px-3.5 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-gold-primary focus:outline-none"
            />
          </div>

          <div class="md:col-span-4">
            <div class="flex h-full items-center gap-1 rounded-sm border border-border-subtle bg-bg-primary p-1">
              {filterTiers.strictnessLevels.map((lvl, idx) => {
                const isSelected = activeStrictness === lvl.key;
                return (
                  <button
                    key={lvl.key}
                    type="button"
                    title={lvl.key}
                    onClick={() => handleStrictnessChange(lvl.key)}
                    class={`flex-1 rounded-xs py-1 font-mono text-[11px] font-semibold transition ${
                      isSelected
                        ? 'bg-gold-primary text-bg-primary'
                        : 'text-text-muted hover:bg-bg-elevated hover:text-text-primary'
                    }`}
                  >
                    {idx}
                  </button>
                );
              })}
            </div>
          </div>

          <div class="md:col-span-2">
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter((e.target as HTMLSelectElement).value)}
              aria-label={t.tier}
              class="w-full rounded-sm border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-gold-primary focus:outline-none"
            >
              <option value="all">{t.allTiers}</option>
              {['S', 'A', 'B', 'C', 'D', 'E'].map((tier) => (
                <option value={tier}>Tier {tier}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Quick Pills + Watchlist Pill */}
        <div class="flex flex-wrap items-center gap-1.5 border-t border-border-subtle/60 pt-2.5">
          <button
            type="button"
            onClick={() => {
              setShowWatchlistOnly(!showWatchlistOnly);
              setClickedBase(null);
            }}
            class={`rounded-sm border px-2.5 py-1 text-xs font-semibold transition ${
              showWatchlistOnly
                ? 'border-gold-bright bg-gold-primary/20 text-gold-bright'
                : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-gold-bright'
            }`}
          >
            ★ {ret.watchlist} ({watchlist.length})
          </button>

          {!hideCategoryFilter && (
            <>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setShowWatchlistOnly(false);
                  setClickedBase(null);
                }}
                class={`rounded-sm border px-2.5 py-1 text-xs font-medium transition ${
                  category === 'all' && !showWatchlistOnly
                    ? 'border-gold-primary/60 bg-gold-primary/15 text-gold-bright'
                    : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
                }`}
              >
                {t.allCategories}
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setShowWatchlistOnly(false);
                    setClickedBase(null);
                  }}
                  class={`rounded-sm border px-2.5 py-1 text-xs font-medium transition ${
                    category === cat
                      ? 'border-gold-primary/60 bg-gold-primary/15 text-gold-bright'
                      : 'border-border-subtle bg-bg-primary text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {catNames[cat].name}
                </button>
              ))}
            </>
          )}
        </div>

        {/* Contextual Campaign Tip -> PoE2Quests when using Soft/Regular */}
        {isLevelingStrictness && (
          <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle/50 pt-2 text-xs text-text-muted">
            <span>{ret.questTip}</span>
            <a
              href="https://poe2quests.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              class="font-semibold text-gold-bright underline-offset-4 hover:underline"
            >
              {ret.questTipLink} →
            </a>
          </div>
        )}
      </div>

      {/* In-Game Loot Label Stage + External Trade/PoE2DB Hub */}
      {selectedItem && previewStyle && (
        <div class="poe-panel rounded-sm p-4">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-display text-xs font-bold uppercase tracking-widest text-gold-bright">
                  {t.previewTitle}
                </span>
                <span class="rounded-xs border border-border-subtle bg-bg-primary px-1.5 py-0.5 font-mono text-[10px] text-text-muted">
                  {activeStrictness}
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                <span class="font-semibold text-text-primary">{selectedItem.baseType}</span>
                {selectedLocalized && locale !== 'en' && (
                  <span class="text-gold-bright">{selectedLocalized[locale]}</span>
                )}
                <span class="font-mono text-[11px] text-text-muted">
                  FontSize {previewStyle.fontSize}
                  {previewStyle.playEffect ? ` · Beam: ${previewStyle.playEffect}` : ''}
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-2 pt-0.5">
                <a
                  href={`https://poe2db.tw/us/search?q=${encodeURIComponent(selectedItem.baseType)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="rounded-xs border border-border-subtle bg-bg-primary px-2 py-0.5 font-mono text-[11px] text-text-secondary transition hover:border-gold-primary/60 hover:text-gold-bright"
                >
                  PoE2DB ↗
                </a>
                <a
                  href="https://www.pathofexile.com/trade2/search/poe2/Standard"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="rounded-xs border border-border-subtle bg-bg-primary px-2 py-0.5 font-mono text-[11px] text-text-secondary transition hover:border-gold-primary/60 hover:text-gold-bright"
                >
                  {ret.tradeSearch} ↗
                </a>
              </div>
            </div>

            <div class="relative flex min-h-[84px] min-w-[280px] items-center justify-center overflow-hidden rounded-sm border border-border-subtle bg-[#050507] px-8 py-4">
              {beamColor && activeEntry?.action !== 'Hide' && (
                <div
                  class="pointer-events-none absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 opacity-80 blur-[1.5px]"
                  style={{
                    background: `linear-gradient(to top, ${beamColor}, transparent)`,
                  }}
                />
              )}
              <div
                class={`relative z-10 rounded-xs px-4 py-1 font-mono font-bold tracking-wide shadow-xl transition ${
                  activeEntry?.action === 'Hide' ? 'opacity-35 line-through' : ''
                }`}
                style={{
                  color: rgbaToCss(previewStyle.textColor, '#ede6d8'),
                  backgroundColor: rgbaToCss(previewStyle.backgroundColor, 'rgba(15,15,18,0.92)'),
                  border: `2px solid ${rgbaToCss(previewStyle.borderColor, 'transparent')}`,
                  fontSize: `${Math.min(22, Math.max(13, Math.round(previewStyle.fontSize * 0.44)))}px`,
                }}
              >
                {selectedItem.baseType.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Header */}
      <div class="flex items-center justify-between text-xs text-text-muted">
        <span>
          {t.showingCount}: <strong class="font-mono text-text-primary">{visibleRows.length}</strong> /{' '}
          <span class="font-mono">{filtered.length}</span>
        </span>
        <a
          href={localizedPath(locale, '/patcher/')}
          class="font-mono text-[11px] text-gold-bright hover:underline"
        >
          {ret.patched}: {patchedBases.length} →
        </a>
      </div>

      {/* High-Density PoE Workbench Table */}
      <div class="poe-panel overflow-x-auto rounded-sm">
        {visibleRows.length === 0 ? (
          <div class="p-8 text-center text-sm text-text-muted">{t.noResults}</div>
        ) : (
          <table class="w-full min-w-[740px] border-collapse text-left text-sm">
            <thead>
              <tr class="border-b border-border-subtle bg-bg-elevated/80 text-[11px] uppercase tracking-wider text-text-muted">
                <th class="w-8 px-2 py-2.5 text-center">★</th>
                <th class="px-3 py-2.5">{t.baseType}</th>
                <th class="px-3 py-2.5">In-Game Tag ({activeStrictness.split('-')[0]})</th>
                <th class="px-3 py-2.5 text-center">{t.tier}</th>
                <th class="px-3 py-2.5">Strictness (0→6)</th>
                <th class="px-3 py-2.5 text-right">Patch</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-subtle/50">
              {visibleRows.map((item) => {
                const isSelected = selectedItem?.baseType === item.baseType;
                const loc = i18nItems[item.baseType];
                const st = item.strictness[activeStrictness];
                const stStyle = st?.style || item.defaultStyle;
                const isHidden = st?.action === 'Hide';
                const rowBeam = getBeamColor(stStyle.playEffect);
                const firstHideIdx = filterTiers.strictnessLevels.findIndex(
                  (lvl) => item.strictness[lvl.key]?.action === 'Hide'
                );
                const isWatched = watchlist.includes(item.baseType);
                const isPatched = patchedBases.includes(item.baseType);

                return (
                  <tr
                    key={item.baseType}
                    onClick={() => setClickedBase(item.baseType)}
                    class={`cursor-pointer transition ${
                      isSelected ? 'bg-gold-primary/12' : 'hover:bg-bg-elevated/60'
                    }`}
                  >
                    <td class="px-2 py-2 text-center">
                      <button
                        type="button"
                        onClick={(e) => handleToggleWatch(e, item.baseType)}
                        aria-label={`Watch ${item.baseType}`}
                        class={`text-sm transition ${
                          isWatched ? 'text-gold-bright' : 'text-zinc-600 hover:text-text-secondary'
                        }`}
                      >
                        {isWatched ? '★' : '☆'}
                      </button>
                    </td>

                    <td class="px-3 py-2">
                      <div class="font-medium text-text-primary">{item.baseType}</div>
                      {loc && (
                        <div class="mt-0.5 text-xs text-text-muted">
                          {locale === 'en'
                            ? `${loc.jp} · ${loc.kr} · ${loc.tw}`
                            : `${loc[locale]} · ${loc.en}`}
                        </div>
                      )}
                    </td>

                    <td class="px-3 py-2">
                      <div class="inline-flex items-center gap-1.5">
                        {rowBeam && !isHidden && (
                          <span
                            class="inline-block h-5 w-1 rounded-xs"
                            style={{ backgroundColor: rowBeam }}
                            title={`Beam: ${stStyle.playEffect}`}
                          />
                        )}
                        <span
                          class={`inline-block rounded-xs px-2 py-0.5 font-mono text-[11px] font-bold tracking-wide ${
                            isHidden ? 'opacity-35 line-through' : ''
                          }`}
                          style={{
                            color: rgbaToCss(stStyle.textColor, '#ede6d8'),
                            backgroundColor: rgbaToCss(
                              stStyle.backgroundColor,
                              'rgba(15,15,18,0.9)'
                            ),
                            border: `1px solid ${rgbaToCss(
                              stStyle.borderColor,
                              'rgba(255,255,255,0.12)'
                            )}`,
                          }}
                        >
                          {item.baseType}
                        </span>
                      </div>
                    </td>

                    <td class="px-3 py-2 text-center">
                      <span
                        class={`inline-flex items-center rounded-xs border px-2 py-0.5 font-mono text-xs font-bold ${
                          TIER_BADGE[item.tier] || TIER_BADGE.E
                        }`}
                      >
                        {item.tier}
                      </span>
                    </td>

                    <td class="px-3 py-2">
                      <div class="flex items-center gap-2">
                        <div class="flex items-center gap-1" aria-label="Strictness visibility 0 to 6">
                          {filterTiers.strictnessLevels.map((lvl) => {
                            const shown = item.strictness[lvl.key]?.action === 'Show';
                            const isCurrent = lvl.key === activeStrictness;
                            return (
                              <span
                                key={lvl.key}
                                title={`${lvl.key}: ${shown ? t.show : t.hide}`}
                                class={`h-3 w-3 rounded-[1px] transition ${
                                  shown
                                    ? 'bg-emerald-500/80'
                                    : 'border border-zinc-700/60 bg-zinc-800'
                                } ${
                                  isCurrent
                                    ? 'ring-1 ring-gold-bright ring-offset-1 ring-offset-bg-primary'
                                    : ''
                                }`}
                              />
                            );
                          })}
                        </div>
                        <span class="font-mono text-[11px] text-text-muted">
                          {firstHideIdx === -1 ? '7/7' : `@${firstHideIdx}`}
                        </span>
                      </div>
                    </td>

                    <td class="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={(e) => handleTogglePatch(e, item.baseType)}
                        class={`rounded-xs border px-2 py-0.5 font-mono text-[11px] transition ${
                          isPatched
                            ? 'border-emerald-500/50 bg-emerald-950/40 text-emerald-300'
                            : 'border-border-subtle bg-bg-primary text-text-secondary hover:border-gold-primary/60 hover:text-gold-bright'
                        }`}
                      >
                        {isPatched ? ret.patched : ret.addToPatch}
                      </button>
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
