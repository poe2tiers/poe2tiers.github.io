import { useEffect, useMemo, useState } from 'preact/hooks';
import { UI_MESSAGES, type Locale } from '../i18n/ui';
import { filterTiers, i18nItems } from '../lib/filter-data';
import {
  DEFAULT_PROFILE,
  getActiveProfileId,
  getPatchProfiles,
  savePatchProfiles,
  setActiveProfileId,
  type PatchProfile,
} from '../lib/user-state';

interface Props {
  locale: Locale;
}

const ARMOUR_CLASSES = [
  'Body Armours',
  'Helmets',
  'Gloves',
  'Boots',
  'Shields',
  'Foci',
];

const WEAPON_CLASSES = [
  'Bows',
  'Wands',
  'Sceptres',
  'Quarterstaves',
  'Crossbows',
  'One Hand Swords',
  'Two Hand Swords',
  'Spears',
  'Quivers',
];

export default function SnippetPatcher({ locale }: Props) {
  const t = UI_MESSAGES[locale].patcherUI;
  const ret = UI_MESSAGES[locale].retention;

  const [profiles, setProfiles] = useState<PatchProfile[]>([DEFAULT_PROFILE]);
  const [activeId, setActiveId] = useState<string>(DEFAULT_PROFILE.id);
  const [newProfileName, setNewProfileName] = useState('');

  const [armorClass, setArmorClass] = useState('any');
  const [weaponClass, setWeaponClass] = useState('any');
  const [minItemLevel, setMinItemLevel] = useState(82);
  const [rarity, setRarity] = useState('Any');
  const [baseSearch, setBaseSearch] = useState('');
  const [selectedBases, setSelectedBases] = useState<string[]>(DEFAULT_PROFILE.selectedBases);
  const [copied, setCopied] = useState(false);

  const loadProfileFields = (p: PatchProfile) => {
    setArmorClass(p.armorClass);
    setWeaponClass(p.weaponClass);
    setMinItemLevel(p.minItemLevel);
    setRarity(p.rarity);
    setSelectedBases(p.selectedBases);
  };

  useEffect(() => {
    const saved = getPatchProfiles();
    const savedActiveId = getActiveProfileId();
    const current = saved.find((p) => p.id === savedActiveId) || saved[0];
    setProfiles(saved);
    setActiveId(current.id);
    loadProfileFields(current);
  }, []);

  const persistCurrent = (
    patch: Partial<Omit<PatchProfile, 'id' | 'name'>>
  ) => {
    setProfiles((prev) => {
      const next = prev.map((p) =>
        p.id === activeId ? { ...p, ...patch } : p
      );
      savePatchProfiles(next);
      return next;
    });
  };

  const switchProfile = (id: string) => {
    const found = profiles.find((p) => p.id === id);
    if (!found) return;
    setActiveId(id);
    setActiveProfileId(id);
    loadProfileFields(found);
  };

  const createProfile = () => {
    const name = newProfileName.trim();
    if (!name) return;
    const id = `build_${Date.now()}`;
    const created: PatchProfile = {
      id,
      name,
      armorClass,
      weaponClass,
      minItemLevel,
      rarity,
      selectedBases,
    };
    const next = [...profiles, created];
    setProfiles(next);
    savePatchProfiles(next);
    setActiveId(id);
    setActiveProfileId(id);
    setNewProfileName('');
  };

  const deleteActiveProfile = () => {
    if (profiles.length <= 1) return;
    const next = profiles.filter((p) => p.id !== activeId);
    setProfiles(next);
    savePatchProfiles(next);
    setActiveId(next[0].id);
    setActiveProfileId(next[0].id);
    loadProfileFields(next[0]);
  };

  const suggestions = useMemo(() => {
    const q = baseSearch.trim().toLowerCase();
    if (!q) return [];
    return filterTiers.items
      .filter((item) => {
        if (selectedBases.includes(item.baseType)) return false;
        if (item.baseType.toLowerCase().includes(q)) return true;
        const loc = i18nItems[item.baseType];
        if (!loc) return false;
        return (
          loc.jp.toLowerCase().includes(q) ||
          loc.kr.toLowerCase().includes(q) ||
          loc.tw.toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [baseSearch, selectedBases]);

  const addBase = (base: string) => {
    if (!selectedBases.includes(base)) {
      const next = [...selectedBases, base];
      setSelectedBases(next);
      persistCurrent({ selectedBases: next });
    }
    setBaseSearch('');
  };

  const removeBase = (base: string) => {
    const next = selectedBases.filter((b) => b !== base);
    setSelectedBases(next);
    persistCurrent({ selectedBases: next });
  };

  const applyPreset = (preset: 'bows' | 'jewellery' | 'uniques') => {
    if (preset === 'bows') {
      const patch = {
        armorClass: 'any',
        weaponClass: 'Bows',
        rarity: 'Any',
        minItemLevel: 82,
        selectedBases: ['Gemini Bow', 'Dualstring Bow', 'Warmonger Bow'],
      };
      loadProfileFields({ id: activeId, name: '', ...patch });
      persistCurrent(patch);
    } else if (preset === 'jewellery') {
      const patch = {
        armorClass: 'any',
        weaponClass: 'any',
        rarity: 'Rare',
        minItemLevel: 80,
        selectedBases: ['Breach Ring', 'Amethyst Ring', 'Stellar Amulet'],
      };
      loadProfileFields({ id: activeId, name: '', ...patch });
      persistCurrent(patch);
    } else {
      const patch = {
        armorClass: 'any',
        weaponClass: 'any',
        rarity: 'Unique',
        minItemLevel: 0,
        selectedBases: [],
      };
      loadProfileFields({ id: activeId, name: '', ...patch });
      persistCurrent(patch);
    }
  };

  const snippet = useMemo(() => {
    const lines = [
      '# PoE2Tiers.github.io - Custom Line 1 Override',
      'Show',
    ];

    const classes: string[] = [];
    if (armorClass !== 'any') classes.push(`"${armorClass}"`);
    if (weaponClass !== 'any') classes.push(`"${weaponClass}"`);
    if (classes.length > 0) {
      lines.push(`\tClass == ${classes.join(' ')}`);
    }

    if (selectedBases.length > 0) {
      lines.push(`\tBaseType == ${selectedBases.map((b) => `"${b}"`).join(' ')}`);
    }

    if (rarity !== 'Any') {
      lines.push(`\tRarity == ${rarity}`);
    }

    if (minItemLevel > 0) {
      lines.push(`\tItemLevel >= ${minItemLevel}`);
    }

    lines.push(
      '\tSetFontSize 42',
      '\tSetTextColor 255 255 255 255',
      '\tSetBorderColor 235 190 90 255',
      '\tSetBackgroundColor 45 25 10 245',
      '\tPlayEffect Yellow',
      '\tMinimapIcon 1 Yellow Star'
    );
    return lines.join('\n');
  }, [armorClass, weaponClass, selectedBases, rarity, minItemLevel]);

  const previewLabel =
    selectedBases[0] ||
    (weaponClass !== 'any' ? weaponClass : armorClass !== 'any' ? armorClass : 'CUSTOM BASE');

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored in headless/non-HTTPS contexts
    }
  };

  const downloadSnippet = () => {
    const blob = new Blob([snippet + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'poe2tiers-patch.filter';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div class="space-y-4">
      {/* Saved Build Profiles Bar */}
      <div class="poe-panel flex flex-col gap-3 rounded-sm p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-mono text-xs uppercase tracking-wider text-gold-bright">
            {ret.profileLabel}:
          </span>
          <select
            value={activeId}
            onChange={(e) => switchProfile((e.target as HTMLSelectElement).value)}
            aria-label={ret.profileLabel}
            class="rounded-sm border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary focus:border-gold-primary focus:outline-none"
          >
            {profiles.map((p) => (
              <option value={p.id}>{p.name}</option>
            ))}
          </select>
          {profiles.length > 1 && (
            <button
              type="button"
              onClick={deleteActiveProfile}
              class="rounded-xs border border-red-500/40 px-2 py-1 text-xs text-red-300 hover:bg-red-950/40"
            >
              {ret.deleteProfileBtn}
            </button>
          )}
        </div>

        <div class="flex items-center gap-2">
          <input
            type="text"
            value={newProfileName}
            onInput={(e) => setNewProfileName((e.target as HTMLInputElement).value)}
            placeholder={ret.newProfilePlaceholder}
            class="w-48 rounded-sm border border-border-subtle bg-bg-primary px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-gold-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={createProfile}
            class="rounded-sm border border-gold-primary/60 bg-gold-primary/15 px-3 py-1.5 text-xs font-semibold text-gold-bright hover:bg-gold-primary/25"
          >
            {ret.saveProfileBtn}
          </button>
        </div>
      </div>

      <div class="grid gap-5 lg:grid-cols-12">
        {/* Left Configuration Workbench */}
        <div class="poe-panel space-y-5 rounded-sm p-5 lg:col-span-6">
          {/* 1-Click Presets */}
          <div class="flex flex-wrap items-center gap-2 border-b border-border-subtle/70 pb-3">
            <span class="font-mono text-[11px] uppercase tracking-wider text-text-muted">
              Presets:
            </span>
            <button
              type="button"
              onClick={() => applyPreset('bows')}
              class="rounded-xs border border-border-subtle bg-bg-primary px-2.5 py-1 text-xs text-text-secondary hover:border-gold-primary/60 hover:text-gold-bright"
            >
              iLvl 82+ Bows
            </button>
            <button
              type="button"
              onClick={() => applyPreset('jewellery')}
              class="rounded-xs border border-border-subtle bg-bg-primary px-2.5 py-1 text-xs text-text-secondary hover:border-gold-primary/60 hover:text-gold-bright"
            >
              Breach Rings & Amulets
            </button>
            <button
              type="button"
              onClick={() => applyPreset('uniques')}
              class="rounded-xs border border-border-subtle bg-bg-primary px-2.5 py-1 text-xs text-text-secondary hover:border-gold-primary/60 hover:text-gold-bright"
            >
              Show All Uniques
            </button>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-medium text-text-secondary">
                {t.armorLabel}
              </label>
              <select
                value={armorClass}
                onChange={(e) => {
                  const val = (e.target as HTMLSelectElement).value;
                  setArmorClass(val);
                  persistCurrent({ armorClass: val });
                }}
                class="w-full rounded-sm border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-gold-primary focus:outline-none"
              >
                <option value="any">{t.anyOption}</option>
                {ARMOUR_CLASSES.map((c) => (
                  <option value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-medium text-text-secondary">
                {t.weaponLabel}
              </label>
              <select
                value={weaponClass}
                onChange={(e) => {
                  const val = (e.target as HTMLSelectElement).value;
                  setWeaponClass(val);
                  persistCurrent({ weaponClass: val });
                }}
                class="w-full rounded-sm border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-gold-primary focus:outline-none"
              >
                <option value="any">{t.anyOption}</option>
                {WEAPON_CLASSES.map((c) => (
                  <option value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-xs font-medium text-text-secondary">
                {t.minItemLevel}: <span class="font-mono text-gold-bright">{minItemLevel}</span>
              </label>
              <input
                type="range"
                min="0"
                max="84"
                value={minItemLevel}
                onInput={(e) => {
                  const val = Number((e.target as HTMLInputElement).value);
                  setMinItemLevel(val);
                  persistCurrent({ minItemLevel: val });
                }}
                class="mt-2 w-full accent-gold-primary"
              />
            </div>

            <div>
              <label class="mb-1.5 block text-xs font-medium text-text-secondary">
                {t.rarityLabel}
              </label>
              <select
                value={rarity}
                onChange={(e) => {
                  const val = (e.target as HTMLSelectElement).value;
                  setRarity(val);
                  persistCurrent({ rarity: val });
                }}
                class="w-full rounded-sm border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-gold-primary focus:outline-none"
              >
                {['Any', 'Normal', 'Magic', 'Rare', 'Unique'].map((r) => (
                  <option value={r}>{r === 'Any' ? t.anyOption : r}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 4-Lang BaseType Search */}
          <div>
            <label class="mb-1.5 block text-xs font-medium text-text-secondary">
              {t.searchBaseLabel}
            </label>
            <input
              type="search"
              value={baseSearch}
              onInput={(e) => setBaseSearch((e.target as HTMLInputElement).value)}
              placeholder={t.searchBasePlaceholder}
              class="w-full rounded-sm border border-border-subtle bg-bg-primary px-3.5 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-gold-primary focus:outline-none"
            />
            {suggestions.length > 0 && (
              <ul class="mt-2 divide-y divide-border-subtle rounded-sm border border-border-subtle bg-bg-elevated">
                {suggestions.map((item) => {
                  const loc = i18nItems[item.baseType];
                  return (
                    <li key={item.baseType}>
                      <button
                        type="button"
                        onClick={() => addBase(item.baseType)}
                        class="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-gold-primary/15"
                      >
                        <span class="font-medium text-text-primary">{item.baseType}</span>
                        {loc && (
                          <span class="text-text-muted">
                            {locale === 'en' ? `${loc.jp} / ${loc.tw}` : loc[locale]}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Selected BaseTypes */}
          <div>
            <div class="mb-2 flex items-center justify-between">
              <span class="text-xs font-medium text-text-secondary">{t.selectedBases}</span>
              {selectedBases.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBases([]);
                    persistCurrent({ selectedBases: [] });
                  }}
                  class="text-xs text-text-muted hover:text-text-primary"
                >
                  {t.clearBases}
                </button>
              )}
            </div>
            <div class="flex flex-wrap gap-1.5">
              {selectedBases.map((base) => (
                <span
                  key={base}
                  class="inline-flex items-center gap-1.5 rounded-xs border border-gold-primary/50 bg-gold-primary/10 px-2.5 py-1 font-mono text-xs text-gold-bright"
                >
                  {base}
                  <button
                    type="button"
                    onClick={() => removeBase(base)}
                    aria-label={`Remove ${base}`}
                    class="text-text-muted hover:text-text-primary"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right WYSIWYG Drop Preview + Generated Code */}
        <div class="poe-panel flex flex-col justify-between gap-4 rounded-sm p-5 lg:col-span-6">
          <div class="space-y-4">
            {/* Live In-Game Ground Preview */}
            <div class="relative flex min-h-[76px] items-center justify-center overflow-hidden rounded-sm border border-border-subtle bg-[#050507] px-6 py-3">
              <div
                class="pointer-events-none absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 opacity-75 blur-[1.5px]"
                style={{ background: 'linear-gradient(to top, #eab308, transparent)' }}
              />
              <div
                class="relative z-10 rounded-xs px-4 py-1 font-mono text-base font-bold tracking-wide shadow-xl"
                style={{
                  color: '#ffffff',
                  backgroundColor: 'rgba(45, 25, 10, 0.96)',
                  border: '2px solid rgba(235, 190, 90, 1)',
                }}
              >
                {previewLabel.toUpperCase()}
                {minItemLevel > 0 ? ` (iLvl ${minItemLevel}+)` : ''}
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 class="text-sm font-semibold text-text-primary">{t.outputTitle}</h3>
                <p class="text-xs text-text-muted">{t.outputHint}</p>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  onClick={downloadSnippet}
                  class="rounded-sm border border-border-subtle bg-bg-primary px-3 py-2 text-xs font-semibold text-text-primary transition hover:border-gold-primary/60"
                >
                  {ret.downloadFilterBtn}
                </button>
                <button
                  type="button"
                  onClick={copySnippet}
                  class="poe-btn-primary font-display shrink-0 rounded-xs px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition"
                >
                  {copied ? t.copiedBtn : t.copyBtn}
                </button>
              </div>
            </div>

            <pre class="overflow-x-auto rounded-sm border border-border-subtle bg-[#060608] p-4 font-mono text-xs leading-relaxed text-emerald-300">
              <code>{snippet}</code>
            </pre>
          </div>

          <div class="flex items-center gap-2 rounded-sm border border-emerald-500/30 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-300">
            <span>✓</span>
            <span>{t.validSyntax}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
