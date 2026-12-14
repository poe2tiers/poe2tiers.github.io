import { UI_MESSAGES, type Locale } from '../i18n/ui';
import { i18nItems, tierChanges } from '../lib/filter-data';

interface Props {
  locale: Locale;
}

export default function TierChangelog({ locale }: Props) {
  const t = UI_MESSAGES[locale].changelogUI;
  const hasSnapshotDiff =
    tierChanges.upgrades.length > 0 ||
    tierChanges.downgrades.length > 0 ||
    tierChanges.newlyAdded.length > 0;

  return (
    <div class="space-y-8">
      <div class="flex flex-wrap items-center gap-3 text-xs text-text-muted">
        <span class="rounded-md border border-border-subtle bg-bg-surface px-2.5 py-1">
          {t.versionLabel}:{' '}
          <strong class="font-mono text-gold-bright">{tierChanges.version}</strong>
        </span>
        <span class="rounded-md border border-border-subtle bg-bg-surface px-2.5 py-1 font-mono">
          {tierChanges.syncedAt.slice(0, 10)}
        </span>
      </div>

      {!hasSnapshotDiff ? (
        <div class="rounded-xl border border-border-subtle bg-bg-surface p-5 text-sm text-text-secondary">
          {t.noSnapshotDiff}
        </div>
      ) : (
        <div class="grid gap-6 md:grid-cols-2">
          {/* Upgrades */}
          <div class="rounded-xl border border-emerald-500/30 bg-bg-surface p-5">
            <h3 class="mb-3 text-sm font-semibold text-emerald-300">
              ↑ {t.upgradesTitle} ({tierChanges.upgrades.length})
            </h3>
            <ul class="divide-y divide-border-subtle/60 text-sm">
              {tierChanges.upgrades.slice(0, 30).map((u) => {
                const loc = i18nItems[u.baseType];
                return (
                  <li key={u.baseType} class="flex items-center justify-between py-2">
                    <div>
                      <span class="font-medium text-text-primary">{u.baseType}</span>
                      {loc && locale !== 'en' && (
                        <span class="ml-2 text-xs text-text-muted">{loc[locale]}</span>
                      )}
                    </div>
                    <span class="font-mono text-xs text-emerald-300">
                      {u.fromTier} → {u.toTier}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Downgrades */}
          <div class="rounded-xl border border-red-500/30 bg-bg-surface p-5">
            <h3 class="mb-3 text-sm font-semibold text-red-300">
              ↓ {t.downgradesTitle} ({tierChanges.downgrades.length})
            </h3>
            <ul class="divide-y divide-border-subtle/60 text-sm">
              {tierChanges.downgrades.slice(0, 30).map((d) => {
                const loc = i18nItems[d.baseType];
                return (
                  <li key={d.baseType} class="flex items-center justify-between py-2">
                    <div>
                      <span class="font-medium text-text-primary">{d.baseType}</span>
                      {loc && locale !== 'en' && (
                        <span class="ml-2 text-xs text-text-muted">{loc[locale]}</span>
                      )}
                    </div>
                    <span class="font-mono text-xs text-red-300">
                      {d.fromTier} → {d.toTier}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Upstream Release Notes */}
      <section class="space-y-4">
        <h2 class="text-lg font-bold text-text-primary">{t.releaseNotesTitle}</h2>
        <div class="grid gap-4 md:grid-cols-2">
          {tierChanges.releaseNotes.map((rel) => (
            <article
              key={rel.version}
              class="rounded-xl border border-border-subtle bg-bg-surface p-5"
            >
              <div class="mb-2 flex items-center justify-between">
                <span class="font-mono text-sm font-bold text-gold-bright">
                  v{rel.version}
                </span>
                <span class="text-xs text-text-muted">{rel.title}</span>
              </div>
              <ul class="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-text-secondary">
                {rel.notes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
