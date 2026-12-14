export type Locale = 'en' | 'jp' | 'kr' | 'tw';

export const LOCALES: readonly Locale[] = ['en', 'jp', 'kr', 'tw'] as const;

export const SITE_URL = 'https://poe2tiers.github.io';

export const LOCALE_META: Record<
  Locale,
  {
    code: Locale;
    hreflang: string;
    htmlLang: string;
    label: string;
    shortLabel: string;
    prefix: string;
  }
> = {
  en: {
    code: 'en',
    hreflang: 'en',
    htmlLang: 'en',
    label: 'English',
    shortLabel: 'EN',
    prefix: '',
  },
  jp: {
    code: 'jp',
    hreflang: 'ja',
    htmlLang: 'ja',
    label: '日本語',
    shortLabel: 'JP',
    prefix: '/jp',
  },
  kr: {
    code: 'kr',
    hreflang: 'ko',
    htmlLang: 'ko',
    label: '한국어',
    shortLabel: 'KR',
    prefix: '/kr',
  },
  tw: {
    code: 'tw',
    hreflang: 'zh-Hant',
    htmlLang: 'zh-Hant',
    label: '繁體中文',
    shortLabel: '繁中',
    prefix: '/tw',
  },
};

export const CATEGORIES = [
  'currency',
  'omens',
  'runes',
  'essences',
  'bases',
  'uniques',
] as const;

export type CategorySlug = (typeof CATEGORIES)[number];

export function localizedPath(locale: Locale, subPath = '/'): string {
  const cleanSub = subPath.startsWith('/') ? subPath : `/${subPath}`;
  const normalized = cleanSub.endsWith('/') ? cleanSub : `${cleanSub}/`;
  const prefix = LOCALE_META[locale].prefix;
  if (!prefix) return normalized;
  return normalized === '/' ? `${prefix}/` : `${prefix}${normalized}`;
}

export function getHreflangLinks(subPath = '/') {
  const links = LOCALES.map((loc) => ({
    hreflang: LOCALE_META[loc].hreflang,
    href: `${SITE_URL}${localizedPath(loc, subPath)}`,
  }));
  links.push({
    hreflang: 'x-default',
    href: `${SITE_URL}${localizedPath('en', subPath)}`,
  });
  return links;
}

export interface UIMessages {
  siteName: string;
  tagline: string;
  nav: {
    home: string;
    lookup: string;
    patcher: string;
    diff: string;
    changelog: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    metaDesc: string;
    ctaLookup: string;
    ctaPatcher: string;
    statsIndexed: string;
    statsStrictness: string;
    statsVersion: string;
  };
  tools: {
    lookupTitle: string;
    lookupDesc: string;
    patcherTitle: string;
    patcherDesc: string;
    diffTitle: string;
    diffDesc: string;
    changelogTitle: string;
    changelogDesc: string;
    openTool: string;
  };
  lookupUI: {
    searchPlaceholder: string;
    allCategories: string;
    allTiers: string;
    baseType: string;
    category: string;
    tier: string;
    strictnessMatrix: string;
    previewTitle: string;
    previewHint: string;
    show: string;
    hide: string;
    noResults: string;
    showingCount: string;
    nativeMatch: string;
  };
  patcherUI: {
    title: string;
    subtitle: string;
    armorLabel: string;
    weaponLabel: string;
    minItemLevel: string;
    rarityLabel: string;
    searchBaseLabel: string;
    searchBasePlaceholder: string;
    selectedBases: string;
    clearBases: string;
    outputTitle: string;
    outputHint: string;
    copyBtn: string;
    copiedBtn: string;
    validSyntax: string;
    anyOption: string;
  };
  diffUI: {
    title: string;
    subtitle: string;
    fromLabel: string;
    toLabel: string;
    categoryLabel: string;
    newlyHiddenTab: string;
    stillShownTab: string;
    noDiff: string;
    itemCol: string;
    tierCol: string;
    fromActionCol: string;
    toActionCol: string;
  };
  changelogUI: {
    title: string;
    subtitle: string;
    upgradesTitle: string;
    downgradesTitle: string;
    newItemsTitle: string;
    releaseNotesTitle: string;
    noSnapshotDiff: string;
    versionLabel: string;
  };
  categories: Record<
    CategorySlug,
    {
      name: string;
      shortDesc: string;
      seoTitle: string;
      seoDesc: string;
      faq: Array<{ q: string; a: string }>;
    }
  >;
  footer: {
    mitNotice: string;
    fanDisclaimer: string;
    sisterSiteLabel: string;
    sisterSiteName: string;
    lastSynced: string;
  };
  notFound: {
    title: string;
    desc: string;
    backHome: string;
  };
  retention: {
    watchlist: string;
    addToPatch: string;
    patched: string;
    tradeSearch: string;
    questTip: string;
    questTipLink: string;
    versionUpdated: string;
    viewChanges: string;
    profileLabel: string;
    newProfilePlaceholder: string;
    saveProfileBtn: string;
    deleteProfileBtn: string;
    downloadFilterBtn: string;
  };
}

export const UI_MESSAGES: Record<Locale, UIMessages> = {
  en: {
    siteName: 'PoE 2 Tiers',
    tagline: 'NeverSink Filter Lookup & Patcher',
    nav: {
      home: 'Overview',
      lookup: 'Tier Lookup',
      patcher: 'Filter Patcher',
      diff: 'Strictness Diff',
      changelog: 'Tier Changes',
    },
    hero: {
      badge: 'Daily Auto-Synced with NeverSinkDev',
      title: 'Instant Path of Exile 2 Loot Filter Lookup & 30-Second Patcher',
      subtitle:
        'Search any PoE 2 item across English, Japanese, Korean, and Traditional Chinese. Inspect all 7 NeverSink strictness levels, preview real in-game drop labels, and generate valid BaseType rules without opening FilterBlade.',
      metaDesc:
        'Search PoE 2 NeverSink filter tiers in EN/JP/KR/TW. Preview all 7 strictness levels, in-game drop labels, and generate Line 1 BaseType Show rules in 30 seconds.',
      ctaLookup: 'Search Item Tiers',
      ctaPatcher: 'Generate Filter Patch',
      statsIndexed: 'Indexed BaseTypes',
      statsStrictness: 'Strictness Levels',
      statsVersion: 'NeverSink Version',
    },
    tools: {
      lookupTitle: '4-Language Tier Lookup',
      lookupDesc:
        'Check Show/Hide status across all 7 strictness presets and preview exact in-game label colors, borders, and drop beams.',
      patcherTitle: '30-Second Snippet Patcher',
      patcherDesc:
        'Search bases in EN/JP/KR/TW and generate ready-to-paste English BaseType Show rules for line 1 of your .filter file.',
      diffTitle: '7-Level Strictness Diff',
      diffDesc:
        'Compare any two strictness levels side-by-side to see exactly what gets hidden before upgrading your filter.',
      changelogTitle: 'Daily Tier Movement',
      changelogDesc:
        'Track economy-driven S/A/B tier upgrades, downgrades, and official NeverSink release notes.',
      openTool: 'Open Tool',
    },
    lookupUI: {
      searchPlaceholder: 'Search by English, 日本語, 한국어, or 繁體中文 name (e.g. Divine Orb, 神聖石)...',
      allCategories: 'All Categories',
      allTiers: 'All Tiers',
      baseType: 'BaseType',
      category: 'Category',
      tier: 'Tier',
      strictnessMatrix: '7-Strictness Matrix (0 Soft → 6 Uber+)',
      previewTitle: 'In-Game Loot Label Preview',
      previewHint: 'Click any item row to inspect its exact NeverSink Semi-Strict drop label & beam.',
      show: 'SHOW',
      hide: 'HIDE',
      noResults: 'No matching items found. Try clearing filters or searching in English.',
      showingCount: 'Showing',
      nativeMatch: 'Localized',
    },
    patcherUI: {
      title: '30-Second Filter Snippet Patcher',
      subtitle:
        'Paste the generated Show block at line 1 of your NeverSink .filter file to override hiding rules for your build.',
      armorLabel: 'Armour / Defence Preference',
      weaponLabel: 'Weapon / Offhand Class',
      minItemLevel: 'Minimum ItemLevel',
      rarityLabel: 'Target Rarity',
      searchBaseLabel: 'Add Specific BaseTypes (EN / JP / KR / TW)',
      searchBasePlaceholder: 'Type item or base name in any language...',
      selectedBases: 'Selected English BaseTypes',
      clearBases: 'Clear all',
      outputTitle: 'Generated PoE 2 .filter Override (Line 1)',
      outputHint: 'Valid PoE 2 loot filter syntax using official English BaseType identifiers.',
      copyBtn: 'Copy Snippet',
      copiedBtn: 'Copied!',
      validSyntax: 'Syntax Verified: Ready for Line 1',
      anyOption: 'Any / Skip',
    },
    diffUI: {
      title: '7-Level Strictness Diff Comparator',
      subtitle:
        'Compare two NeverSink strictness presets to see which items become hidden when you step up.',
      fromLabel: 'Current Strictness',
      toLabel: 'Target Strictness',
      categoryLabel: 'Filter Category',
      newlyHiddenTab: 'Newly Hidden Items',
      stillShownTab: 'Retained High-Value Items',
      noDiff: 'No items changed visibility between these two strictness levels in this category.',
      itemCol: 'Item / BaseType',
      tierCol: 'Tier',
      fromActionCol: 'Current',
      toActionCol: 'Target',
    },
    changelogUI: {
      title: 'NeverSink Tier Changes & Economy Board',
      subtitle:
        'Automated daily snapshot comparison of NeverSink-Filter-for-PoE2 plus upstream release notes.',
      upgradesTitle: 'Tier Upgrades (Rising Value)',
      downgradesTitle: 'Tier Downgrades (Falling Value)',
      newItemsTitle: 'Newly Indexed BaseTypes',
      releaseNotesTitle: 'Upstream NeverSink Release Notes',
      noSnapshotDiff:
        'No tier shifts detected since the previous sync snapshot. Upstream release highlights are shown below.',
      versionLabel: 'Version',
    },
    categories: {
      currency: {
        name: 'Currency',
        shortDesc: 'Orbs, Mirrors, Shards & Crafting Currency',
        seoTitle: 'PoE 2 Currency Filter Tiers (NeverSink)',
        seoDesc:
          'Complete Path of Exile 2 Currency tier list from NeverSink filter. Check Divine Orb, Exalted Orb, and Chaos Orb across all 7 strictness levels.',
        faq: [
          {
            q: 'Which PoE 2 currencies are S-Tier in NeverSink?',
            a: 'Items like Mirror of Kalandra, Divine Orb, Hinekora’s Lock, and Perfect Jeweller’s Orb are placed in S-Tier with maximum font size, bright red/white highlight, beam, and minimap icon.',
          },
          {
            q: 'When does NeverSink hide Scrolls of Wisdom or Orb of Transmutation?',
            a: 'Scrolls of Wisdom and low leveling orbs are hidden once you enter endgame (AreaLevel > 64) on Semi-Strict and above.',
          },
        ],
      },
      omens: {
        name: 'Omens',
        shortDesc: 'Ritual Omens & Meta Crafting Modifiers',
        seoTitle: 'PoE 2 Omens Filter Tiers (NeverSink)',
        seoDesc:
          'Look up all Path of Exile 2 Ritual Omens in NeverSink’s filter. See which Omens are S/A tier and how they render on the ground.',
        faq: [
          {
            q: 'Are high-tier Ritual Omens ever hidden on Uber Strict?',
            a: 'Top crafting Omens remain visible across all strictness levels, while common low-value Omens are filtered out in Very Strict and above.',
          },
        ],
      },
      runes: {
        name: 'Runes & Soul Cores',
        shortDesc: 'Socketables, Runes, Soul Cores & Talismans',
        seoTitle: 'PoE 2 Runes & Soul Cores Filter Tiers',
        seoDesc:
          'Search every Path of Exile 2 Rune and Soul Core tier in NeverSink’s loot filter across all 7 strictness levels.',
        faq: [
          {
            q: 'How does NeverSink tier Soul Cores vs regular Runes?',
            a: 'Rare Soul Cores are highlighted in higher tiers (S/A/B) with beams and map icons, whereas common basic Runes are gradually hidden from Strict upwards.',
          },
        ],
      },
      essences: {
        name: 'Essences & Catalysts',
        shortDesc: 'Essences, Catalysts, Distilled Emotions & Splinters',
        seoTitle: 'PoE 2 Essences & Catalysts Filter Tiers',
        seoDesc:
          'Check Path of Exile 2 Essence, Breach Catalyst, Delirium Distilled Emotion, and Splinter tiers in NeverSink’s filter.',
        faq: [
          {
            q: 'Are Lesser Essences hidden in endgame?',
            a: 'Lesser Essences are shown during campaign leveling (AreaLevel <= 64) and hidden in higher strictness endgame presets.',
          },
        ],
      },
      bases: {
        name: 'Crafting Bases',
        shortDesc: 'Endgame Armour, Weapons, Jewellery & Exotic Bases',
        seoTitle: 'PoE 2 Crafting Bases Filter Tiers',
        seoDesc:
          'Browse Path of Exile 2 meta crafting bases, chancing bases, and exotic bases in NeverSink’s filter, with 4-language search.',
        faq: [
          {
            q: 'How do I highlight a specific crafting base in my filter?',
            a: 'Use the 30-Second Snippet Patcher on this site: search your base in EN/JP/KR/TW and paste the generated English BaseType rule at line 1 of your .filter file.',
          },
        ],
      },
      uniques: {
        name: 'Uniques',
        shortDesc: 'Tier 1–4 Unique Item Bases & Chancing Targets',
        seoTitle: 'PoE 2 Unique Filter Tiers (T1–T4)',
        seoDesc:
          'Inspect Path of Exile 2 Unique item tiers (Tier 1 to Tier 4) in NeverSink’s filter and see which Unique bases are hidden on strict presets.',
        faq: [
          {
            q: 'Does NeverSink hide Tier 4 Uniques?',
            a: 'On Strict and Very Strict+, low-value Tier 4 unique bases may be hidden unless they share a multi-unique base with a valuable unique.',
          },
        ],
      },
    },
    footer: {
      mitNotice:
        'Filter data parsed from NeverSinkDev/NeverSink-Filter-for-PoE2 under the MIT License.',
      fanDisclaimer:
        'Unofficial Path of Exile 2 fan utility. Not affiliated with Grinding Gear Games or NeverSink.',
      sisterSiteLabel: 'Sister Site:',
      sisterSiteName: 'PoE 2 Quests & Passives Guide',
      lastSynced: 'Last Synced',
    },
    notFound: {
      title: '404 — Filter Rule Not Found',
      desc: 'The page or category you requested does not exist. Jump back to the Tier Lookup or Snippet Patcher.',
      backHome: 'Back to Home',
    },
    retention: {
      watchlist: 'Watchlist',
      addToPatch: '+ Patch',
      patched: '✓ Patched',
      tradeSearch: 'PoE 2 Trade',
      questTip: 'Leveling through the campaign? Check permanent passive & resistance quests on',
      questTipLink: 'PoE 2 Quests',
      versionUpdated: 'Filter updated since your last visit:',
      viewChanges: 'View Tier Changes',
      profileLabel: 'Build Profile',
      newProfilePlaceholder: 'New build name (e.g. Deadeye)...',
      saveProfileBtn: 'Save Profile',
      deleteProfileBtn: 'Delete',
      downloadFilterBtn: 'Download .filter',
    },
  },
  jp: {
    siteName: 'PoE 2 Tiers',
    tagline: 'NeverSink フィルター検索＆パッチ生成',
    nav: {
      home: 'ホーム',
      lookup: 'Tier検索',
      patcher: 'パッチ生成',
      diff: '厳格度比較',
      changelog: 'Tier変動',
    },
    hero: {
      badge: 'NeverSinkDev 毎日自動同期',
      title: 'PoE 2 フィルター Tier 速查 & 30秒パッチ生成器',
      subtitle:
        '日本語・英語・韓国語・繁体字中国語でアイテムを検索。NeverSink 全7段階の厳格度での表示/非表示、ゲーム内ドロップラベルの見た目を確認し、日本語入力から正しい英語 BaseType ルールを生成できます。',
      metaDesc:
        'PoE 2 NeverSink フィルターを日本語・英語・韓国語・繁中で検索。7段階の厳格度判定、ドロップ表示プレビュー、英語 BaseType 補丁を30秒で生成。',
      ctaLookup: 'アイテムTierを検索',
      ctaPatcher: 'パッチコードを生成',
      statsIndexed: '収録 BaseType 数',
      statsStrictness: '厳格度レベル',
      statsVersion: 'NeverSink バージョン',
    },
    tools: {
      lookupTitle: '4言語対応 Tier 検索',
      lookupDesc:
        '7段階の厳格度ごとの Show/Hide 判定と、ゲーム内の文字色・背景色・枠線・ビームをリアルタイムでプレビュー。',
      patcherTitle: '30秒ローカルパッチ生成',
      patcherDesc:
        '日本語の装備ベース名から .filter 必須の英語 BaseType Show ルールを自動生成。1行目に貼るだけで使えます。',
      diffTitle: '7段階 厳格度差分比較',
      diffDesc:
        '2つの厳格度（例：Semi-Strict vs Strict）を比較し、新しく非表示になるアイテムを一目で確認。',
      changelogTitle: '日次 Tier 変動ボード',
      changelogDesc:
        '相場変動による S/A/B Tier の昇格・降格と、NeverSink 公式リリースノートを確認。',
      openTool: 'ツールを開く',
    },
    lookupUI: {
      searchPlaceholder: '日本語・英語・韓国語・繁中で検索（例: 神聖のオーブ, Divine Orb）...',
      allCategories: '全カテゴリ',
      allTiers: '全Tier',
      baseType: 'BaseType',
      category: 'カテゴリ',
      tier: 'Tier',
      strictnessMatrix: '7段階厳格度マトリクス (0 Soft → 6 Uber+)',
      previewTitle: 'ゲーム内ドロップラベル プレビュー',
      previewHint: '行をクリックすると Semi-Strict 基準のゲーム内ドロップ表示を再現します。',
      show: '表示',
      hide: '非表示',
      noResults: '一致するアイテムがありません。条件を緩めて検索してください。',
      showingCount: '表示中',
      nativeMatch: '日本語名',
    },
    patcherUI: {
      title: '30秒 フィルターパッチ生成器',
      subtitle:
        '生成された Show ブロックを NeverSink .filter ファイルの1行目に貼り付けるだけで、非表示ルールを上書きできます。',
      armorLabel: '防具・防御タイプ',
      weaponLabel: '武器・オフハンド種別',
      minItemLevel: '最低 ItemLevel',
      rarityLabel: '対象レアリティ',
      searchBaseLabel: '特定の BaseType を追加（日/英/韓/繁対応）',
      searchBasePlaceholder: '日本語または英語でベース名を入力...',
      selectedBases: '選択中の英語 BaseType',
      clearBases: 'すべてクリア',
      outputTitle: '生成された PoE 2 .filter コード（1行目用）',
      outputHint: 'PoE 2 フィルター仕様に準拠した公式英語 BaseType 構文です。',
      copyBtn: 'コードをコピー',
      copiedBtn: 'コピー完了！',
      validSyntax: '構文チェック済：1行目に貼り付け可能',
      anyOption: '指定なし',
    },
    diffUI: {
      title: '7段階 厳格度差分比較ツール',
      subtitle:
        '厳格度を上げる前に、どのアイテムが非表示（Hide）に変わるかを確認できます。',
      fromLabel: '現在の厳格度',
      toLabel: '比較先の厳格度',
      categoryLabel: 'カテゴリ絞り込み',
      newlyHiddenTab: '新しく非表示になるアイテム',
      stillShownTab: '引き続き表示される主要アイテム',
      noDiff: 'このカテゴリでは2つの厳格度間で表示状態の変化はありません。',
      itemCol: 'アイテム / BaseType',
      tierCol: 'Tier',
      fromActionCol: '現在',
      toActionCol: '変更後',
    },
    changelogUI: {
      title: 'NeverSink Tier 変動 & 相場ボード',
      subtitle:
        'NeverSink-Filter-for-PoE2 の日次スナップショット比較と公式アップデート履歴。',
      upgradesTitle: 'Tier 昇格（価値上昇）',
      downgradesTitle: 'Tier 降格（価値低下）',
      newItemsTitle: '新規追加 BaseType',
      releaseNotesTitle: 'NeverSink 公式リリースノート',
      noSnapshotDiff:
        '前回同期からの Tier 変動はありません。以下に公式リリースノートを表示しています。',
      versionLabel: 'バージョン',
    },
    categories: {
      currency: {
        name: 'カレンシー (Currency)',
        shortDesc: 'オーブ・ミラー・破片・クラフト通貨',
        seoTitle: 'PoE 2 カレンシー フィルター Tier 一覧 (NeverSink)',
        seoDesc:
          'Path of Exile 2 のカレンシー（神聖のオーブ、高貴なオーブ等）の NeverSink Tier 一覧と7段階厳格度ごとの表示判定。',
        faq: [
          {
            q: 'NeverSink で S-Tier に分類される通貨は？',
            a: 'カランドラの鏡、神聖のオーブ、ヒネコラのロック、完璧な宝飾職人のオーブなどが S-Tier として最大強調表示されます。',
          },
        ],
      },
      omens: {
        name: 'お告げ (Omens)',
        shortDesc: 'リチュアルのお告げ・メタクラフト素材',
        seoTitle: 'PoE 2 お告げ (Omens) フィルター Tier 一覧 (NeverSink)',
        seoDesc:
          'Path of Exile 2 のリチュアル「お告げ」の NeverSink フィルター Tier とドロップ表示を確認。',
        faq: [
          {
            q: 'お告げは Uber Strict で非表示になりますか？',
            a: '高額なお告げは全厳格度で表示されますが、安価なお告げは Very Strict 以上で非表示になります。',
          },
        ],
      },
      runes: {
        name: 'ルーン＆ソウルコア',
        shortDesc: 'ソケット用ルーン・ソウルコア・タリスマン',
        seoTitle: 'PoE 2 ルーン・ソウルコア フィルター Tier 一覧 (NeverSink)',
        seoDesc:
          'PoE 2 のルーンとソウルコアの NeverSink フィルター Tier と厳格度別の表示設定を一覧で確認。',
        faq: [
          {
            q: 'ソウルコアと通常ルーンの扱いの違いは？',
            a: '希少なソウルコアは高 Tier（S/A/B）として光柱付きで強調され、一般的なルーンは Strict 以上で段階的に非表示になります。',
          },
        ],
      },
      essences: {
        name: 'エッセンス＆カタリスト',
        shortDesc: 'エッセンス・カタリスト・蒸留された感情・破片',
        seoTitle: 'PoE 2 エッセンス・カタリスト フィルター Tier 一覧',
        seoDesc:
          'PoE 2 のエッセンス、ブリーチ・カタリスト、デリリウム感情、各種破片の NeverSink Tier 一覧。',
        faq: [
          {
            q: '下級エッセンスはエンドゲームで非表示になりますか？',
            a: 'キャンペーン中（AreaLevel <= 64）は表示されますが、エンドゲームの高厳格度設定では非表示になります。',
          },
        ],
      },
      bases: {
        name: 'クラフトベース',
        shortDesc: 'エンドゲーム防具・武器・アクセサリ・特殊ベース',
        seoTitle: 'PoE 2 エンドゲーム クラフトベース Tier 一覧 (NeverSink)',
        seoDesc:
          'PoE 2 の人気クラフトベースや特殊ベースの NeverSink フィルター Tier を日本語で検索。',
        faq: [
          {
            q: '特定のベース装備だけを強調表示するには？',
            a: '本サイトの「30秒パッチ生成」で日本語ベース名を検索し、生成された英語 BaseType ルールを .filter の1行目に貼り付けてください。',
          },
        ],
      },
      uniques: {
        name: 'ユニーク装備',
        shortDesc: 'Tier 1〜4 ユニークベース・チャンス対象',
        seoTitle: 'PoE 2 ユニーク装備 Tier 1〜4 一覧 (NeverSink)',
        seoDesc:
          'NeverSink フィルターにおける PoE 2 ユニーク装備の Tier 1〜4 分類と厳格度別の表示判定。',
        faq: [
          {
            q: 'Tier 4 ユニークは非表示になりますか？',
            a: 'Strict 以上の設定では、高額ユニークとベースを共有しない安価な Tier 4 ユニークは非表示になる場合があります。',
          },
        ],
      },
    },
    footer: {
      mitNotice:
        'フィルターデータは NeverSinkDev/NeverSink-Filter-for-PoE2（MIT License）から自動解析しています。',
      fanDisclaimer:
        '非公式 Path of Exile 2 ファンツールです。Grinding Gear Games および NeverSink とは無関係です。',
      sisterSiteLabel: '姉妹サイト:',
      sisterSiteName: 'PoE 2 クエスト＆パッシブ攻略',
      lastSynced: '最終同期',
    },
    notFound: {
      title: '404 — ページが見つかりません',
      desc: '指定されたページまたはカテゴリは存在しません。Tier 検索またはパッチ生成ツールへお戻りください。',
      backHome: 'ホームへ戻る',
    },
    retention: {
      watchlist: 'お気に入り',
      addToPatch: '+ パッチ',
      patched: '✓ 追加済',
      tradeSearch: '公式トレード',
      questTip: 'キャンペーン攻略中ですか？パッシブ書や耐性クエストの報酬を',
      questTipLink: 'PoE 2 Quests で確認',
      versionUpdated: '前回訪問時からフィルターが更新されました:',
      viewChanges: '変更点を見る',
      profileLabel: 'ビルド設定',
      newProfilePlaceholder: '新規ビルド名 (例: デッドアイ)...',
      saveProfileBtn: '保存',
      deleteProfileBtn: '削除',
      downloadFilterBtn: '.filter を保存',
    },
  },
  kr: {
    siteName: 'PoE 2 Tiers',
    tagline: 'NeverSink 필터 조회 & 패치 생성기',
    nav: {
      home: '홈',
      lookup: 'Tier 조회',
      patcher: '패치 생성',
      diff: '엄격도 비교',
      changelog: 'Tier 변동',
    },
    hero: {
      badge: 'NeverSinkDev 매일 자동 동기화',
      title: 'PoE 2 필터 Tier 조회 & 30초 패치 생성기',
      subtitle:
        '한국어·영어·일본어·번체중국어로 아이템을 검색하세요. NeverSink 7단계 엄격도별 표시 여부와 인게임 드롭 라벨 미리보기를 확인하고, 한국어 검색만으로 유효한 영문 BaseType 규칙을 즉시 생성할 수 있습니다.',
      metaDesc:
        'PoE 2 NeverSink 필터 등급을 한국어·영어·일본어·번체로 조회하세요. 7단계 엄격도 비교, 인게임 드롭 미리보기, 영문 BaseType 패치 코드 30초 생성 지원.',
      ctaLookup: '아이템 Tier 검색',
      ctaPatcher: '필터 패치 생성',
      statsIndexed: '등록된 BaseType',
      statsStrictness: '엄격도 단계',
      statsVersion: 'NeverSink 버전',
    },
    tools: {
      lookupTitle: '4개 언어 Tier 조회기',
      lookupDesc:
        '7단계 엄격도별 Show/Hide 상태와 인게임 텍스트·배경·테두리 색상 및 드롭 빔을 실시간으로 확인합니다.',
      patcherTitle: '30초 부분 강조 패치 생성기',
      patcherDesc:
        '한국어 베이스명으로 검색해 .filter 파일 첫 줄에 바로 붙여넣을 수 있는 영문 BaseType Show 코드를 생성합니다.',
      diffTitle: '7단계 엄격도 차이 비교기',
      diffDesc:
        '두 엄격도(예: Semi-Strict vs Strict)를 비교하여 새로 숨겨지는 아이템과 유지되는 고가 아이템을 확인합니다.',
      changelogTitle: '일간 Tier 변동 보드',
      changelogDesc:
        '시세 변화에 따른 S/A/B 등급 승급·강등 내역과 NeverSink 공식 릴리스 노트를 확인합니다.',
      openTool: '도구 열기',
    },
    lookupUI: {
      searchPlaceholder: '한국어, 영어, 일본어, 번체로 검색 (예: 신성한 오브, Divine Orb)...',
      allCategories: '전체 카테고리',
      allTiers: '전체 Tier',
      baseType: 'BaseType',
      category: '카테고리',
      tier: 'Tier',
      strictnessMatrix: '7단계 엄격도 매트릭스 (0 Soft → 6 Uber+)',
      previewTitle: '인게임 드롭 라벨 미리보기',
      previewHint: '항목을 클릭하면 Semi-Strict 기준의 실제 인게임 드롭 라벨을 표시합니다.',
      show: '표시',
      hide: '숨김',
      noResults: '일치하는 아이템이 없습니다. 검색어나 필터를 조정해 보세요.',
      showingCount: '표시 중',
      nativeMatch: '한국어명',
    },
    patcherUI: {
      title: '30초 필터 스니펫 패치 생성기',
      subtitle:
        '생성된 Show 블록을 NeverSink .filter 파일의 첫 번째 줄에 붙여넣으면 숨김 규칙을 덮어쓸 수 있습니다.',
      armorLabel: '방어구 / 방어 기제 선호',
      weaponLabel: '무기 / 보조장비 유형',
      minItemLevel: '최소 ItemLevel',
      rarityLabel: '대상 희귀도',
      searchBaseLabel: '특정 BaseType 추가 (한/영/일/번 지원)',
      searchBasePlaceholder: '한국어 또는 영어로 베이스 이름을 입력하세요...',
      selectedBases: '선택된 영문 BaseType',
      clearBases: '모두 지우기',
      outputTitle: '생성된 PoE 2 .filter 코드 (1행 붙여넣기용)',
      outputHint: 'PoE 2 공식 영문 BaseType 문법을 준수하는 유효한 필터 코드입니다.',
      copyBtn: '코드 복사',
      copiedBtn: '복사됨!',
      validSyntax: '문법 검증 완료: 1행에 바로 사용 가능',
      anyOption: '전체 / 선택 안 함',
    },
    diffUI: {
      title: '7단계 엄격도 차이 비교기',
      subtitle:
        '엄격도를 높이기 전에 어떤 아이템이 숨김(Hide)으로 바뀌는지 미리 확인하세요.',
      fromLabel: '현재 엄격도',
      toLabel: '목표 엄격도',
      categoryLabel: '카테고리 필터',
      newlyHiddenTab: '새로 숨겨지는 아이템',
      stillShownTab: '유지되는 주요 아이템',
      noDiff: '이 카테고리에서는 두 엄격도 간 표시 변화가 없습니다.',
      itemCol: '아이템 / BaseType',
      tierCol: 'Tier',
      fromActionCol: '현재',
      toActionCol: '변경 후',
    },
    changelogUI: {
      title: 'NeverSink Tier 변동 & 시세 보드',
      subtitle:
        'NeverSink-Filter-for-PoE2 일간 스냅샷 비교 및 공식 패치 노트.',
      upgradesTitle: 'Tier 승급 (가치 상승)',
      downgradesTitle: 'Tier 강등 (가치 하락)',
      newItemsTitle: '신규 등록 BaseType',
      releaseNotesTitle: 'NeverSink 공식 릴리스 노트',
      noSnapshotDiff:
        '이전 동기화 이후 Tier 변동 사항이 없습니다. 아래 공식 릴리스 노트를 확인하세요.',
      versionLabel: '버전',
    },
    categories: {
      currency: {
        name: '화폐 (Currency)',
        shortDesc: '오브, 거울, 파편 및 제작 화폐',
        seoTitle: 'PoE 2 화폐 필터 Tier 목록 (NeverSink)',
        seoDesc:
          'Path of Exile 2 화폐(신성한 오브, 엑잘티드 오브 등)의 NeverSink 필터 등급과 7단계 엄격도별 표시 여부를 확인하세요.',
        faq: [
          {
            q: 'NeverSink에서 S-Tier 화폐는 무엇인가요?',
            a: '칼란드라의 거울, 신성한 오브, 히네코라의 자물쇠, 완벽한 쥬얼러 오브 등이 S-Tier로 분류되어 최대 강조 표시됩니다.',
          },
        ],
      },
      omens: {
        name: '징조 (Omens)',
        shortDesc: '의식 징조 및 메타 제작 아이템',
        seoTitle: 'PoE 2 징조 (Omens) 필터 Tier 목록 (NeverSink)',
        seoDesc:
          'Path of Exile 2 의식 징조 아이템들의 NeverSink 필터 Tier와 엄격도별 표시 상태를 조회하세요.',
        faq: [
          {
            q: '고가 징조도 Uber Strict에서 숨겨지나요?',
            a: '핵심 제작용 징조는 모든 엄격도에서 표시되며, 저가 징조만 Very Strict 이상에서 숨겨집니다.',
          },
        ],
      },
      runes: {
        name: '룬 & 영혼 핵',
        shortDesc: '홈 장착용 룬, 영혼 핵, 부적',
        seoTitle: 'PoE 2 룬 & 영혼 핵 필터 Tier 목록 (NeverSink)',
        seoDesc:
          'PoE 2 룬과 영혼 핵의 NeverSink 필터 등급 및 7단계 엄격도별 필터링 기준을 확인하세요.',
        faq: [
          {
            q: '영혼 핵과 일반 룬의 등급 차이는 어떻게 되나요?',
            a: '희귀 영혼 핵은 S/A/B 등급으로 빛기둥과 함께 강조되며, 일반 룬은 Strict 이상에서 점진적으로 숨겨집니다.',
          },
        ],
      },
      essences: {
        name: '에센스 & 기폭제',
        shortDesc: '에센스, 기폭제, 정제된 감정, 파편',
        seoTitle: 'PoE 2 에센스 & 기폭제 필터 Tier 목록 (NeverSink)',
        seoDesc:
          'PoE 2 에센스, 균열 기폭제, 환영 감정 및 각종 파편의 NeverSink 필터 Tier를 조회하세요.',
        faq: [
          {
            q: '하급 에센스는 엔드게임에서 숨겨지나요?',
            a: '액트 육성 구간(AreaLevel <= 64)에서는 표시되지만 엔드게임 고엄격도 필터에서는 숨겨집니다.',
          },
        ],
      },
      bases: {
        name: '제작 베이스',
        shortDesc: '엔드게임 방어구, 무기, 장신구 및 특수 베이스',
        seoTitle: 'PoE 2 제작 베이스 필터 Tier 목록 (NeverSink)',
        seoDesc:
          'PoE 2 메타 제작 베이스와 특수 베이스의 NeverSink 필터 Tier를 한국어로 검색하세요.',
        faq: [
          {
            q: '원하는 베이스 장비만 필터에서 강조하려면 어떻게 하나요?',
            a: '이 사이트의 30초 패치 생성기에서 한국어 베이스명을 검색한 뒤, 생성된 영문 BaseType 코드를 .filter 첫 줄에 붙여넣으세요.',
          },
        ],
      },
      uniques: {
        name: '고유 아이템',
        shortDesc: 'Tier 1–4 고유 베이스 및 기회의 오브 대상',
        seoTitle: 'PoE 2 고유 아이템 Tier 1–4 필터 목록 (NeverSink)',
        seoDesc:
          'NeverSink 필터 기준 PoE 2 고유 아이템(Tier 1~4)의 등급과 엄격도별 숨김 여부를 확인하세요.',
        faq: [
          {
            q: 'Tier 4 고유 아이템은 필터에서 숨겨지나요?',
            a: 'Strict 및 Very Strict 이상에서는 고가 고유 아이템과 베이스를 공유하지 않는 저가 Tier 4 고유 아이템이 숨겨질 수 있습니다.',
          },
        ],
      },
    },
    footer: {
      mitNotice:
        '필터 데이터는 MIT 라이선스 하에 NeverSinkDev/NeverSink-Filter-for-PoE2에서 파싱되었습니다.',
      fanDisclaimer:
        '비공식 Path of Exile 2 팬 유틸리티입니다. Grinding Gear Games 또는 NeverSink와 무관합니다.',
      sisterSiteLabel: '자매 사이트:',
      sisterSiteName: 'PoE 2 퀘스트 & 패시브 가이드',
      lastSynced: '최근 동기화',
    },
    notFound: {
      title: '404 — 페이지를 찾을 수 없습니다',
      desc: '요청하신 페이지 또는 카테고리가 존재하지 않습니다. Tier 조회 또는 패치 생성기로 이동하세요.',
      backHome: '홈으로 돌아가기',
    },
    retention: {
      watchlist: '관심 목록',
      addToPatch: '+ 패치',
      patched: '✓ 추가됨',
      tradeSearch: '공식 거래소',
      questTip: '액트 육성 중이신가요? 영구 패시브 및 저항 퀘스트 보상을 확인하세요:',
      questTipLink: 'PoE 2 Quests 바로가기',
      versionUpdated: '마지막 방문 이후 필터가 업데이트되었습니다:',
      viewChanges: '변동 내역 보기',
      profileLabel: '빌드 프로필',
      newProfilePlaceholder: '새 빌드 이름 (예: 데드아이)...',
      saveProfileBtn: '저장',
      deleteProfileBtn: '삭제',
      downloadFilterBtn: '.filter 다운로드',
    },
  },
  tw: {
    siteName: 'PoE 2 Tiers',
    tagline: 'NeverSink 過濾器速查 & 補丁生成器',
    nav: {
      home: '首頁',
      lookup: 'Tier 速查',
      patcher: '補丁生成',
      diff: '嚴格度對比',
      changelog: 'Tier 變動',
    },
    hero: {
      badge: '每日自動同步 NeverSinkDev',
      title: 'PoE 2 NeverSink 過濾器速查 & 30 秒補丁生成器',
      subtitle:
        '支援繁體中文、日文、韓文、英文四語搜尋。一秒查詢全 7 檔嚴格度的顯示/隱藏狀態與遊戲內掉落標籤預覽，並將繁中裝備底材直接轉為合法的英文 BaseType 過濾規則。',
      metaDesc:
        '支援繁體中文、日、韓、英四語搜尋 PoE 2 NeverSink 過濾器分級。即時查看 7 檔嚴格度顯示狀態、遊戲內掉落標籤預覽，並 30 秒生成合法英文 BaseType 補丁。',
      ctaLookup: '查詢物品分級',
      ctaPatcher: '生成過濾補丁',
      statsIndexed: '已收錄 BaseType',
      statsStrictness: '嚴格度分級',
      statsVersion: 'NeverSink 版本',
    },
    tools: {
      lookupTitle: '四語過濾分級速查器',
      lookupDesc:
        '查看任意物品在 7 檔嚴格度下的 Show/Hide 狀態與 S–E 分級，並即時預覽遊戲內真實掉落標籤配色與光柱。',
      patcherTitle: '30 秒局部高亮補丁生成器',
      patcherDesc:
        '輸入繁中底材名稱，自動轉換為 PoE 2 必須使用的英文 BaseType Show 規則，貼到 .filter 第一行即可生效。',
      diffTitle: '7 檔嚴格度差異對比器',
      diffDesc:
        '對比任意兩個嚴格度（如 Semi-Strict vs Strict），清楚列出升級後會新增隱藏的物品清單。',
      changelogTitle: '每日經濟 Tier 變動榜',
      changelogDesc:
        '追蹤近期 S/A/B 升檔（漲價）或降檔（跌價）的熱門物品與 NeverSink 官方更新日誌。',
      openTool: '開啟工具',
    },
    lookupUI: {
      searchPlaceholder: '輸入繁體中文、英文、日文或韓文搜尋（例如：神聖石, Divine Orb）...',
      allCategories: '全部分類',
      allTiers: '全部 Tier',
      baseType: 'BaseType',
      category: '分類',
      tier: 'Tier',
      strictnessMatrix: '7 檔嚴格度矩陣 (0 Soft → 6 Uber+)',
      previewTitle: '遊戲內掉落標籤真實預覽',
      previewHint: '點擊下方任意物品列，即可預覽 Semi-Strict 下的遊戲內文字、邊框與光柱效果。',
      show: '顯示',
      hide: '隱藏',
      noResults: '找不到符合條件的物品，請嘗試放寬篩選或改用英文關鍵字。',
      showingCount: '顯示中',
      nativeMatch: '繁中譯名',
    },
    patcherUI: {
      title: '30 秒過濾器高亮補丁生成器',
      subtitle:
        '將生成的 Show 規則貼到 NeverSink .filter 檔案的第 1 行，即可覆蓋後續的隱藏設定。',
      armorLabel: '護甲 / 防禦偏好',
      weaponLabel: '武器 / 副手類型',
      minItemLevel: '最低物品等級 (ItemLevel)',
      rarityLabel: '目標稀有度',
      searchBaseLabel: '指定 BaseType 底材（支援繁中/英/日/韓）',
      searchBasePlaceholder: '輸入繁中或英文底材名稱...',
      selectedBases: '已選取的英文 BaseType',
      clearBases: '全部清除',
      outputTitle: '生成的 PoE 2 .filter 覆蓋規則（第 1 行專用）',
      outputHint: '已自動轉換為 PoE 2 過濾器語法規範的英文 BaseType 識別碼。',
      copyBtn: '一鍵複製代碼',
      copiedBtn: '已複製！',
      validSyntax: '語法驗證通過：可直接貼至第 1 行',
      anyOption: '不限 / 略過',
    },
    diffUI: {
      title: '7 檔嚴格度差異對比器',
      subtitle:
        '在調高過濾器嚴格度前，先確認哪些物品會被新增隱藏，避免漏撿關鍵裝備。',
      fromLabel: '目前嚴格度',
      toLabel: '目標嚴格度',
      categoryLabel: '分類篩選',
      newlyHiddenTab: '新增隱藏物品',
      stillShownTab: '保留顯示的高價值物品',
      noDiff: '此分類在這兩個嚴格度之間沒有顯示狀態差異。',
      itemCol: '物品 / BaseType',
      tierCol: 'Tier',
      fromActionCol: '目前',
      toActionCol: '目標',
    },
    changelogUI: {
      title: 'NeverSink Tier 變動與經濟榜單',
      subtitle:
        '每日自動比對 NeverSink-Filter-for-PoE2 快照變動與官方版本更新說明。',
      upgradesTitle: 'Tier 升檔（價值上升）',
      downgradesTitle: 'Tier 降檔（價值下降）',
      newItemsTitle: '新增收錄 BaseType',
      releaseNotesTitle: 'NeverSink 官方更新日誌',
      noSnapshotDiff:
        '與上次同步快照相比暫無 Tier 升降變動，下方顯示最新 NeverSink 官方更新重點。',
      versionLabel: '版本',
    },
    categories: {
      currency: {
        name: '通貨 (Currency)',
        shortDesc: '神聖石、崇高石、卡蘭德的魔鏡與製作通貨',
        seoTitle: 'PoE 2 通貨過濾分級清單 (NeverSink) — S/A/B/C 速查',
        seoDesc:
          '完整收錄 Path of Exile 2 通貨在 NeverSink 過濾器中的 S/A/B/C 分級與 7 檔嚴格度顯示狀態。',
        faq: [
          {
            q: 'NeverSink 中哪些 PoE 2 通貨屬於 S-Tier？',
            a: '卡蘭德的魔鏡、神聖石、希涅科拉的鎖與完美工匠石等頂級通貨皆列為 S-Tier，具備最大字體、紅底白字與光柱提示。',
          },
        ],
      },
      omens: {
        name: '預兆 (Omens)',
        shortDesc: '祭祀預兆與高階工藝詞綴道具',
        seoTitle: 'PoE 2 預兆 (Omens) 過濾分級清單 (NeverSink)',
        seoDesc:
          '查詢 Path of Exile 2 所有祭祀預兆在 NeverSink 過濾器中的 Tier 分級與嚴格度顯示設定。',
        faq: [
          {
            q: '高階預兆在 Uber Strict 下會被隱藏嗎？',
            a: '核心工藝預兆在所有嚴格度下皆會保持顯示，僅低價常見預兆會在 Very Strict 以上隱藏。',
          },
        ],
      },
      runes: {
        name: '符文 & 靈魂核心',
        shortDesc: '插槽符文、靈魂核心與護符',
        seoTitle: 'PoE 2 符文與靈魂核心過濾分級清單 (NeverSink)',
        seoDesc:
          '查詢 PoE 2 符文與靈魂核心在 NeverSink 過濾器 7 檔嚴格度中的顯示與分級。',
        faq: [
          {
            q: '靈魂核心與一般符文在過濾器中有何差異？',
            a: '稀有靈魂核心會以 S/A/B 高亮與光柱顯示，而普通基礎符文則會從 Strict 起逐步隱藏。',
          },
        ],
      },
      essences: {
        name: '精華 & 催化劑',
        shortDesc: '精華、催化劑、精煉情感與裂片',
        seoTitle: 'PoE 2 精華、催化劑與裂片過濾分級清單 (NeverSink)',
        seoDesc:
          '查看 Path of Exile 2 精華、裂痕催化劑、譫妄情感與各式裂片在 NeverSink 過濾器中的分級。',
        faq: [
          {
            q: '低階精華在異界終局會被隱藏嗎？',
            a: '劇情拓荒期（AreaLevel <= 64）會顯示低階精華，進入終局高嚴格度後會自動隱藏。',
          },
        ],
      },
      bases: {
        name: '高熱裝備底材',
        shortDesc: '終局護甲、武器、飾品與特殊工藝底材',
        seoTitle: 'PoE 2 終局裝備底材過濾分級清單 (NeverSink)',
        seoDesc:
          '支援繁體中文搜尋 PoE 2 熱門工藝底材與特殊底材在 NeverSink 過濾器中的分級。',
        faq: [
          {
            q: '如何單獨高亮我想要的繁中底材？',
            a: '使用本站「30 秒補丁生成器」，輸入繁中底材名稱即可自動轉為英文 BaseType Show 規則並貼到 .filter 第一行。',
          },
        ],
      },
      uniques: {
        name: '傳奇裝備',
        shortDesc: 'Tier 1–4 傳奇底材與機會石目標',
        seoTitle: 'PoE 2 傳奇裝備 Tier 1–4 過濾分級清單 (NeverSink)',
        seoDesc:
          '查詢 NeverSink 過濾器對 PoE 2 傳奇裝備（T1 至 T4）的分級與嚴格度隱藏規則。',
        faq: [
          {
            q: 'Tier 4 傳奇裝備會被過濾器隱藏嗎？',
            a: '在 Strict 與 Very Strict 以上版本中，若該底材沒有高價多傳奇共用，低價 Tier 4 傳奇可能會被隱藏。',
          },
        ],
      },
    },
    footer: {
      mitNotice:
        '過濾器數據依據 MIT 授權條款解析自 NeverSinkDev/NeverSink-Filter-for-PoE2。',
      fanDisclaimer:
        '非官方 Path of Exile 2 玩家工具網站，與 Grinding Gear Games 及 NeverSink 無隸屬關係。',
      sisterSiteLabel: '友站連結：',
      sisterSiteName: 'PoE 2 任務與天賦速查',
      lastSynced: '最後同步',
    },
    notFound: {
      title: '404 — 找不到過濾規則頁面',
      desc: '您請求的頁面或分類不存在，請返回首頁或使用 Tier 速查與補丁生成器。',
      backHome: '返回首頁',
    },
    retention: {
      watchlist: '關注清單',
      addToPatch: '+ 加入補丁',
      patched: '✓ 已加入',
      tradeSearch: '官方市集',
      questTip: '正在劇情拓荒嗎？立即查詢全章節永久天賦書與抗性獎勵：',
      questTipLink: '前往 PoE 2 Quests',
      versionUpdated: '自您上次造訪後過濾器已更新：',
      viewChanges: '查看 Tier 變動',
      profileLabel: '流派存檔',
      newProfilePlaceholder: '新流派名稱 (例如：銳眼弓)...',
      saveProfileBtn: '儲存流派',
      deleteProfileBtn: '刪除',
      downloadFilterBtn: '下載 .filter',
    },
  },
};
