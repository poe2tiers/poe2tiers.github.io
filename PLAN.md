# PoE 2 NeverSink 过滤器差异化工具站建站规划（`poe2tiers`）

> 上游数据源：[`NeverSinkDev/NeverSink-Filter-for-PoE2`](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2)（MIT License）
> 技术栈：`pnpm` + 最新版 **Astro + Preact + Tailwind CSS v4** + GitHub Actions 每日自动同步 + Adsterra + Umami（托管于 `poe2tiers.github.io`）

---

## 一、已确认的产品定位与核心配置

### 1. 站点定位与域名
- **站点名称**：**PoE 2 Tiers — NeverSink Filter Lookup & Patcher**
- **独立仓库 / 域名**：`poe2tiers.github.io`（与 `poe2quests.github.io` 互链导流，形成“任务速查 + 掉落过滤”双站矩阵）
- **合规声明**：页脚明确标注 **MIT 开源归属（NeverSinkDev）** 与 **非官方粉丝工具声明**。

### 2. 四语国际化路由与 `hreflang` 规范（英 / 日 / 韩 / 繁体中文）
- **English（默认根路径）**：`/`、`/lookup/`、`/patcher/`、`/diff/`、`/tier/<category>/`、`/changelog/`
- **日本語（Japanese）**：`/jp/`、`/jp/lookup/`、`/jp/patcher/`、`/jp/diff/`、`/jp/tier/<category>/`、`/jp/changelog/`
- **한국어（Korean）**：`/kr/`、`/kr/lookup/`、`/kr/patcher/`、`/kr/diff/`、`/kr/tier/<category>/`、`/kr/changelog/`
- **繁體中文（Traditional Chinese）**：`/tw/`、`/tw/lookup/`、`/tw/patcher/`、`/tw/diff/`、`/tw/tier/<category>/`、`/tw/changelog/`
- 每个页面双向声明 5 条 `hreflang`：
  - `<link rel="alternate" hreflang="en" href="https://poe2tiers.github.io/..." />`
  - `<link rel="alternate" hreflang="ja" href="https://poe2tiers.github.io/jp/..." />`
  - `<link rel="alternate" hreflang="ko" href="https://poe2tiers.github.io/kr/..." />`
  - `<link rel="alternate" hreflang="zh-Hant" href="https://poe2tiers.github.io/tw/..." />`
  - `<link rel="alternate" hreflang="x-default" href="https://poe2tiers.github.io/..." />`

### 3. 四语本地化词库范围（第一阶段）
- 优先覆盖 **300–500 条核心高热词条**，建立 `src/data/i18n-items.json`（英文 `BaseType` ↔ 日文 ↔ 韩文 ↔ 繁中）：
  1. **通货（Currency）**
  2. **预兆（Omens）**
  3. **符文 & 灵魂核心（Runes & Soul Cores）**
  4. **催化剂 / 精华 / 裂片（Catalysts, Essences & Fragments）**
  5. **高热装备底材 & 核心暗金（Meta Bases & Uniques，如 `Fierce Greathelm`、`Sanctuary Sword` 等）**
- 解决日/韩/台服玩家的核心痛点：**输入母语装备名，直接生成 PoE 2 `.filter` 语法必须使用的英文 `BaseType` 规则代码**。

---

## 二、上游数据解析与每日自动同步架构

### 1. 解析脚本（`scripts/sync-neversink.mjs`）
从 `https://raw.githubusercontent.com/NeverSinkDev/NeverSink-Filter-for-PoE2/main/` 拉取 7 个严格度 `.filter` 文件与 `CHANGELOG.md`：
- `NeverSink's filter 2 - 0-SOFT.filter`
- `NeverSink's filter 2 - 1-REGULAR.filter`
- `NeverSink's filter 2 - 2-SEMI-STRICT.filter`
- `NeverSink's filter 2 - 3-STRICT.filter`
- `NeverSink's filter 2 - 4-VERY-STRICT.filter`
- `NeverSink's filter 2 - 5-UBER-STRICT.filter`
- `NeverSink's filter 2 - 6-UBER-PLUS-STRICT.filter`

提取字段：
- 元注释：`# $type->...`、`# $tier->...`
- 过滤动作：`Show` / `Hide`、7 档严格度状态矩阵
- 视觉样式：`SetTextColor`、`SetBorderColor`、`SetBackgroundColor`、`SetFontSize`、`PlayEffect`、`MinimapIcon`
- 输出产物：
  - `src/data/filter-tiers.json`（全量规则索引）
  - `src/data/tier-changes.json`（与上次快照对比生成的升降档榜单）

### 2. GitHub Actions 自动流水线（`.github/workflows/sync-and-deploy.yml`）
- 触发器：每日定时 `cron: '0 4 * * *'` + `push`（`main`）+ `workflow_dispatch`
- 环境：`actions/checkout@v6` + `actions/setup-node@v6`（Node 24）+ `corepack enable pnpm`
- 流程：拉取最新 `.filter` → 运行 `node scripts/sync-neversink.mjs` → `pnpm build`（`astro check && astro build`）→ 部署至 GitHub Pages。

---

## 三、四大差异化交互工具模块（`src/components/`）

1. **`TierLookup.tsx`（多语过滤分级速查器）**
   - 支持英/日/韩/繁中实时搜索，1 秒查看任意物品在 7 档严格度下的 `Show / Hide` 状态与 `S / A / B / C / D / E` 分级。
   - 点击条目右侧/下方实时渲染**游戏内掉落标签真实预览框**（还原 `.filter` 文字色、背景色、边框色与光柱标记）。
2. **`SnippetPatcher.tsx`（30 秒局部高亮补丁生成器）**
   - 针对不想碰 FilterBlade 复杂界面的新手与日/韩/台服玩家：选择护甲偏好、武器类型、最低 `ItemLevel` 或搜索母语底材名 → 自动转为英文 `BaseType` 并生成可直接粘贴到 `.filter` 第 1 行的 `Show` 补丁代码（带一键复制与语法校验）。
3. **`StrictnessDiff.tsx`（7 档严格度差异对比器）**
   - 选择任意两个严格度（默认 `2-SEMI-STRICT` vs `3-STRICT`），直观列出升级后**新增隐藏的物品清单**与**保留的高价值条目**，消除玩家不敢调高严格度的顾虑。
4. **`TierChangelog.tsx`（每日经济 Tier 变动榜）**
   - 展示近期从 `S / A / B` 升档（涨价）或降档（跌价）的热门物品，提升老玩家回访率。

---

## 四、页面矩阵、SEO 与商业化清单

- **页面体量**：
  - 4 套语言主页（`/`、`/jp/`、`/kr/`、`/tw/`）
  - 4 套独立工具页（`lookup`、`patcher`、`diff`、`changelog` × 4 语 = 16 页）
  - 核心分类 SEO 专题页（`currency`、`omens`、`runes`、`essences`、`bases`、`uniques` × 4 语 = 24 页）
  - 合计 **44 个高精准静态页面** + `404.html`
- **SEO & AI SEO**：
  - `trailingSlash: 'always'`、自指 `canonical`、4 语双向 `hreflang`
  - 自定义 `sitemap.xml.ts`（含 44 个 URL 与 `xhtml:link`）、`robots.txt.ts`、`llms.txt.ts`、`llms-full.txt.ts`
  - 结构化数据：`WebSite`、`Dataset`、`FAQPage`、`BreadcrumbList`
- **广告与统计**：
  - 复用零 CLS 响应式 `AdBanner.astro`（仅在配置真实 Key 或 `dev` 模式渲染）+ 底部 `NativeAd.astro`
  - 接入 Umami 统计与 GSC 验证 meta
- **校验标准**：
  - `node scripts/sync-neversink.mjs --dry-run` 解析无报错
  - `ASTRO_TELEMETRY_DISABLED=1 pnpm build`（`astro check` **0 errors, 0 warnings, 0 hints**）
  - 无头 Chromium 验证 `1440×900` 与 `390×844` 首屏、交互与零横向溢出
