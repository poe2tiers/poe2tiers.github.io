#!/usr/bin/env node
/**
 * Generates src/data/i18n-items.json covering 300-500 core PoE 2 BaseTypes
 * across Currency, Omens, Runes & Soul Cores, Catalysts/Essences/Fragments,
 * and Meta Bases & Uniques in EN / JP / KR / TW.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const TIERS_PATH = path.join(ROOT_DIR, 'src', 'data', 'filter-tiers.json');
const OUT_PATH = path.join(ROOT_DIR, 'src', 'data', 'i18n-items.json');

// Exact translations for core PoE 2 items (Currency, Uniques, Omens, Fragments, Meta Bases)
const EXACT_TRANSLATIONS = {
  // === Core Currency ===
  'Mirror of Kalandra': { jp: 'カランドラの鏡', kr: '칼란드라의 거울', tw: '卡蘭德的魔鏡' },
  'Divine Orb': { jp: '神聖のオーブ', kr: '신성한 오브', tw: '神聖石' },
  "Hinekora's Lock": { jp: 'ヒネコラのロック', kr: '히네코라의 자물쇠', tw: '希涅科拉的鎖' },
  'Exalted Orb': { jp: '高貴なオーブ', kr: '엑잘티드 오브', tw: '崇高石' },
  'Greater Exalted Orb': { jp: '上級高貴なオーブ', kr: '상급 엑잘티드 오브', tw: '高階崇高石' },
  'Perfect Exalted Orb': { jp: '完璧な高貴なオーブ', kr: '완벽한 엑잘티드 오브', tw: '完美崇高石' },
  'Chaos Orb': { jp: '混沌のオーブ', kr: '카오스 오브', tw: '混沌石' },
  'Greater Chaos Orb': { jp: '上級混沌のオーブ', kr: '상급 카오스 오브', tw: '高階混沌石' },
  'Perfect Chaos Orb': { jp: '完璧な混沌のオーブ', kr: '완벽한 카오스 오브', tw: '完美混沌石' },
  'Orb of Annulment': { jp: '消滅のオーブ', kr: '소멸의 오브', tw: '無效石' },
  'Fracturing Orb': { jp: 'フラクチャーオーブ', kr: '분열의 오브', tw: '破裂石' },
  'Orb of Chance': { jp: 'チャンスのオーブ', kr: '기회의 오브', tw: '機會石' },
  'Orb of Alchemy': { jp: '錬金術のオーブ', kr: '연금술의 오브', tw: '點金石' },
  'Regal Orb': { jp: '王者のオーブ', kr: '제왕의 오브', tw: '富豪石' },
  'Greater Regal Orb': { jp: '上級王者のオーブ', kr: '상급 제왕의 오브', tw: '高階富豪石' },
  'Perfect Regal Orb': { jp: '完璧な王者のオーブ', kr: '완벽한 제왕의 오브', tw: '完美富豪石' },
  'Vaal Orb': { jp: 'ヴァールオーブ', kr: '바알 오브', tw: '瓦爾寶珠' },
  'Vaal Cultivation Orb': { jp: 'ヴァール育成オーブ', kr: '바알 배양 오브', tw: '瓦爾培育寶珠' },
  "Artificer's Orb": { jp: '工匠のオーブ', kr: '장인의 오브', tw: '工匠石' },
  "Lesser Jeweller's Orb": { jp: '下級宝飾職人のオーブ', kr: '하급 쥬얼러 오브', tw: '低階工匠珠寶石' },
  "Greater Jeweller's Orb": { jp: '上級宝飾職人のオーブ', kr: '상급 쥬얼러 오브', tw: '高階工匠珠寶石' },
  "Perfect Jeweller's Orb": { jp: '完璧な宝飾職人のオーブ', kr: '완벽한 쥬얼러 오브', tw: '完美工匠珠寶石' },
  'Orb of Augmentation': { jp: '増強のオーブ', kr: '확장의 오브', tw: '增幅石' },
  'Greater Orb of Augmentation': { jp: '上級増強のオーブ', kr: '상급 확장의 오브', tw: '高階增幅石' },
  'Perfect Orb of Augmentation': { jp: '完璧な増強のオーブ', kr: '완벽한 확장의 오브', tw: '完美增幅石' },
  'Orb of Transmutation': { jp: '変成のオーブ', kr: '변화의 오브', tw: '蛻變石' },
  'Greater Orb of Transmutation': { jp: '上級変成のオーブ', kr: '상급 변화의 오브', tw: '高階蛻變石' },
  'Perfect Orb of Transmutation': { jp: '完璧な変成のオーブ', kr: '완벽한 변화의 오브', tw: '完美蛻變石' },
  "Gemcutter's Prism": { jp: 'ジェムカッターのプリズム', kr: '세공사의 프리즘', tw: '寶石匠的稜鏡' },
  "Armourer's Scrap": { jp: '防具職人のスクラップ', kr: '방어구 장인의 고철', tw: '護甲片' },
  "Blacksmith's Whetstone": { jp: '鍛冶屋の砥石', kr: '대장장이의 숫돌', tw: '磨刀石' },
  "Arcanist's Etcher": { jp: '神秘家のエッチング', kr: '비전술사의 식각기', tw: '奧術師的蝕刻器' },
  "Glassblower's Bauble": { jp: 'ガラス職人のバブル', kr: '유리직공의 방울', tw: '玻璃彈珠' },
  'Scroll of Wisdom': { jp: '知恵の巻物', kr: '지혜의 두루마리', tw: '知識卷軸' },
  'Albino Rhoa Feather': { jp: 'アルビノロアの羽', kr: '알비노 로아 깃털', tw: '白化羽毛' },
  'Chance Shard': { jp: 'チャンスの欠片', kr: '기회의 파편', tw: '機會石碎片' },
  'Transmutation Shard': { jp: '変成の欠片', kr: '변화의 파편', tw: '蛻變石碎片' },
  'Regal Shard': { jp: '王者の欠片', kr: '제왕의 파편', tw: '富豪石碎片' },
  "Artificer's Shard": { jp: '工匠の欠片', kr: '장인의 파편', tw: '工匠石碎片' },

  // === Omens ===
  'Omen of Whittling': { jp: '削りのお告げ', kr: '깎기의 징조', tw: '削切之預兆' },
  'Omen of Sinistral Annulment': { jp: '左方消滅のお告げ', kr: '좌측 소멸의 징조', tw: '左旋無效之預兆' },
  'Omen of Dextral Annulment': { jp: '右方消滅のお告げ', kr: '우측 소멸의 징조', tw: '右旋無效之預兆' },
  'Omen of Sinistral Erasure': { jp: '左方抹消のお告げ', kr: '좌측 말소의 징조', tw: '左旋抹除之預兆' },
  'Omen of Dextral Erasure': { jp: '右方抹消のお告げ', kr: '우측 말소의 징조', tw: '右旋抹除之預兆' },
  'Omen of Sinistral Exaltation': { jp: '左方高貴のお告げ', kr: '좌측 고양의 징조', tw: '左旋崇高之預兆' },
  'Omen of Dextral Exaltation': { jp: '右方高貴のお告げ', kr: '우측 고양의 징조', tw: '右旋崇高之預兆' },
  'Omen of Greater Exaltation': { jp: '大いなる高貴のお告げ', kr: '거대한 고양의 징조', tw: '高階崇高之預兆' },
  'Omen of Catalysing Exaltation': { jp: '触媒高貴のお告げ', kr: '촉매 고양의 징조', tw: '催化崇高之預兆' },
  'Omen of Corruption': { jp: '堕落のお告げ', kr: '타락의 징조', tw: '腐化之預兆' },
  'Omen of Amelioration': { jp: '改善のお告げ', kr: '개선의 징조', tw: '改善之預兆' },
  'Omen of Light': { jp: '光のお告げ', kr: '빛의 징조', tw: '光明之預兆' },
  'Omen of Chance': { jp: '好機のお告げ', kr: '기회의 징조', tw: '機緣之預兆' },
  'Omen of Sanctification': { jp: '聖別のお告げ', kr: '성화의 징조', tw: '聖化之預兆' },
  'Omen of Putrefaction': { jp: '腐敗のお告げ', kr: '부패의 징조', tw: '腐朽之預兆' },
  'Omen of Abyssal Echoes': { jp: '深淵の残響のお告げ', kr: '심연의 메아리 징조', tw: '深淵迴響之預兆' },
  'Omen of Resurgence': { jp: '復活のお告げ', kr: '재기의 징조', tw: '復甦之預兆' },
  'Omen of Refreshment': { jp: '回復のお告げ', kr: '원기 회복의 징조', tw: '重振之預兆' },
  'Omen of Bartering': { jp: '取引のお告げ', kr: '물물교환의 징조', tw: '交易之預兆' },
  'Omen of Reinforcements': { jp: '援軍のお告げ', kr: '증원의 징조', tw: '增援之預兆' },
  'Omen of Secret Compartments': { jp: '隠し部屋のお告げ', kr: '비밀 공간의 징조', tw: '密室之預兆' },
  'Omen of the Ancients': { jp: '古代のお告げ', kr: '고대인의 징조', tw: '遠古之預兆' },
  'Omen of the Blessed': { jp: '祝福されし者のお告げ', kr: '축복받은 자의 징조', tw: '受祝之預兆' },
  'Omen of the Hunt': { jp: '狩猟のお告げ', kr: '사냥의 징조', tw: '狩獵之預兆' },

  // === Fragments / Splinters / Keys ===
  'Breach Splinter': { jp: 'ブリーチの欠片', kr: '균열 파편', tw: '裂痕裂片' },
  'Breachstone': { jp: 'ブリーチストーン', kr: '균열석', tw: '裂痕石' },
  'Simulacrum Splinter': { jp: 'シミュラクラムの欠片', kr: '시뮬라크럼 파편', tw: '譫妄裂片' },
  'Simulacrum': { jp: 'シミュラクラム', kr: '시뮬라크럼', tw: '幻像異界' },
  'An Audience with the King': { jp: '王への謁見', kr: '왕과의 알현', tw: '覲見帝王' },
  'Cowardly Fate': { jp: '臆病な運命', kr: '비겁한 운명', tw: '怯懦命運' },
  'Deadly Fate': { jp: '死の運命', kr: '치명적인 운명', tw: '致命命運' },
  'Victorious Fate': { jp: '勝利の運命', kr: '승리의 운명', tw: '勝利命運' },
  'Expedition Logbook': { jp: 'エクスペディションログブック', kr: '탐험 일지', tw: '探險日誌' },
  'Djinn Barya': { jp: 'ジンのバリャ', kr: '진 바리아', tw: '巨靈之幣' },
  'Inscribed Ultimatum': { jp: '刻まれた最後通牒', kr: '새겨진 결전', tw: '銘刻最後通牒' },

  // === Popular Meta Bases & Uniques ===
  'Breach Ring': { jp: 'ブリーチリング', kr: '균열 반지', tw: '裂痕戒指' },
  'Amethyst Ring': { jp: 'アメジストの指輪', kr: '자수정 반지', tw: '紫晶戒指' },
  'Prismatic Ring': { jp: 'プリズマティックリング', kr: '프리즘 반지', tw: '三相戒指' },
  'Gold Ring': { jp: 'ゴールドの指輪', kr: '금 반지', tw: '金戒指' },
  'Ruby Ring': { jp: 'ルビーの指輪', kr: '루비 반지', tw: '紅玉戒指' },
  'Sapphire Ring': { jp: 'サファイアの指輪', kr: '사파이어 반지', tw: '藍玉戒指' },
  'Topaz Ring': { jp: 'トパーズの指輪', kr: '토파즈 반지', tw: '黃玉戒指' },
  'Stellar Amulet': { jp: 'ステラアミュレット', kr: '스텔라 목걸이', tw: '星辰項鍊' },
  'Solar Amulet': { jp: 'ソーラーアミュレット', kr: '태양 목걸이', tw: '烈陽項鍊' },
  'Amber Amulet': { jp: 'アンバーアミュレット', kr: '호박 목걸이', tw: '琥珀項鍊' },
  'Jade Amulet': { jp: 'ジェイドアミュレット', kr: '비취 목걸이', tw: '翠玉項鍊' },
  'Lapis Amulet': { jp: 'ラピスアミュレット', kr: '청금석 목걸이', tw: '海玉項鍊' },
  'Heavy Belt': { jp: 'ヘビーベルト', kr: '무거운 허리띠', tw: '重革腰帶' },
  'Utility Belt': { jp: 'ユーティリティベルト', kr: '다용도 허리띠', tw: '實用腰帶' },
  'Ingenuity': { jp: 'インジェニュイティ', kr: '독창성', tw: '獨創' },
  'Headhunter': { jp: 'ヘッドハンター', kr: '헤드헌터', tw: '獵首' },
  'Grand Regalia': { jp: 'グランドレガリア', kr: '웅장한 예복', tw: '宏偉華服' },
  'Ancestral Tiara': { jp: 'アンセストラルティアラ', kr: '선조의 티아라', tw: '先祖頭冠' },
  'Kamasan Tiara': { jp: 'カマサンのティアラ', kr: '카마사 티아라', tw: '卡瑪薩頭冠' },
  'Vile Robe': { jp: 'ヴァイルローブ', kr: '사악한 로브', tw: '邪惡長袍' },
  'Altar Robe': { jp: 'アルターローブ', kr: '제단 로브', tw: '祭壇長袍' },
  'Gemini Bow': { jp: 'ジェミニボウ', kr: '쌍둥이 활', tw: '雙子之弓' },
  'Dualstring Bow': { jp: 'デュアルストリングボウ', kr: '이중 시위 활', tw: '雙弦弓' },
  'Warmonger Bow': { jp: 'ウォーモンガーボウ', kr: '전쟁광 활', tw: '好戰者之弓' },
  'Artillery Bow': { jp: 'アーティラリーボウ', kr: '포병 활', tw: '火砲之弓' },
  'Composite Bow': { jp: 'コンポジットボウ', kr: '합성 활', tw: '複合弓' },
  'Siphoning Wand': { jp: 'サイフォニングワンド', kr: '착취의 마법봉', tw: '虹吸法杖' },
  'Attuned Wand': { jp: 'アチューンドワンド', kr: '조율된 마법봉', tw: '調諧法杖' },
  'Acrid Wand': { jp: 'アクリッドワンド', kr: '매운 마법봉', tw: '辛辣法杖' },
  'Rattling Sceptre': { jp: 'ラトリングセプター', kr: '딸랑이는 셉터', tw: '響骨權杖' },
  'Omen Sceptre': { jp: 'オーメンセプター', kr: '징조의 셉터', tw: '預兆權杖' },
  'Stoic Sceptre': { jp: 'ストイックセプター', kr: '스토익 셉터', tw: '斯多葛權杖' },
  'Crescent Quarterstaff': { jp: 'クレセントクォータースタッフ', kr: '초승달 육척봉', tw: '新月細杖' },
  'Gothic Quarterstaff': { jp: 'ゴシッククォータースタッフ', kr: '고딕 육척봉', tw: '哥德細杖' },
  'Aegis Quarterstaff': { jp: 'イージスクォータースタッフ', kr: '이지스 육척봉', tw: '神盾細杖' },
  'Aeonic Quarterstaff': { jp: 'エオニッククォータースタッフ', kr: '이오닉 육척봉', tw: '永恆細杖' },
  'Antler Focus': { jp: 'アントラーフォーカス', kr: '사슴뿔 집중구', tw: '鹿角法器' },
  'Tonal Focus': { jp: 'トーナルフォーカス', kr: '음조 집중구', tw: '音調法器' },
  'Crystal Focus': { jp: 'クリスタルフォーカス', kr: '수정 집중구', tw: '水晶法器' },
  'Broadhead Quiver': { jp: 'ブロードヘッド矢筒', kr: '광두 화살통', tw: '寬頭箭袋' },
  'Primed Quiver': { jp: 'プライムド矢筒', kr: '장전된 화살통', tw: '蓄勢箭袋' },
  'Penetrating Quiver': { jp: 'ペネトレーティング矢筒', kr: '관통 화살통', tw: '穿透箭袋' },
  'Sanctuary Sword': { jp: 'サンクチュアリソード', kr: '성역의 검', tw: '聖殿長劍' },
  'Ancestral Sword': { jp: 'アンセストラルソード', kr: '선조의 검', tw: '先祖長劍' },
  'Fierce Greathelm': { jp: 'フィアースグレートヘルム', kr: '사나운 그레이트헬름', tw: '兇猛巨盔' },
  'Hunter Hood': { jp: 'ハンターフード', kr: '사냥꾼의 두건', tw: '獵者之帽' },
  'Martyr Crown': { jp: 'マータークラウン', kr: '순교자의 왕관', tw: '殉道者王冠' },
  'Heavy Crown': { jp: 'ヘビークラウン', kr: '무거운 왕관', tw: '沉重王冠' },
  'Abyssal Cuirass': { jp: 'アビサルキュイラス', kr: '심연의 흉갑', tw: '深淵胸甲' },
  'Maraketh Cuirass': { jp: 'マラケスキュイラス', kr: '마라케스 흉갑', tw: '馬拉克斯胸甲' },
  'Iron Cuirass': { jp: 'アイアンキュイラス', kr: '철 흉갑', tw: '鐵製胸甲' },
  'Full Plate': { jp: 'フルプレート', kr: '전신 판금 갑옷', tw: '重裝鎧甲' },
  'Pathfinder Coat': { jp: 'パスファインダーコート', kr: '패스파인더 코트', tw: '追獵者外套' },
  'Adorned Coat': { jp: 'アドーンドコート', kr: '장식된 코트', tw: '華麗外套' },
  'Bronze Greaves': { jp: 'ブロンズグリーヴ', kr: '청동 각반', tw: '青銅脛甲' },
  'Iron Greaves': { jp: 'アイアングリーヴ', kr: '철 각반', tw: '鐵製脛甲' },
  'Ancient Gauntlets': { jp: 'エンシェントガントレット', kr: '고대 건틀릿', tw: '遠古護手' },
  'Doubled Gauntlets': { jp: 'ダブルドガントレット', kr: '이중 건틀릿', tw: '雙層護手' },
  'Aegis Buckler': { jp: 'イージスバックラー', kr: '이지스 버클러', tw: '神盾輕盾' },
  'Ancient Buckler': { jp: 'エンシェントバックラー', kr: '고대 버클러', tw: '遠古輕盾' },
  'Iron Buckler': { jp: 'アイアンバックラー', kr: '철 버클러', tw: '鐵製輕盾' },
  'Barricade Tower Shield': { jp: 'バリケードタワーシールド', kr: '바리케이드 타워 실드', tw: '壁壘塔盾' },
  'Emblem Crest Shield': { jp: 'エンブレムクレストシールド', kr: '문장 문양 방패', tw: '徽記紋章盾' },
};

// Pattern-based dictionary for Essences, Catalysts, Distilled Emotions, Runes, Soul Cores
const ESSENCE_ATTRS = {
  'Abrasion': { jp: '摩耗', kr: '마모', tw: '磨損' },
  'Alacrity': { jp: '敏捷', kr: '민첩', tw: '迅捷' },
  'Battle': { jp: '戦闘', kr: '전투', tw: '戰鬥' },
  'Command': { jp: '指揮', kr: '지휘', tw: '號令' },
  'Electricity': { jp: '電撃', kr: '번개', tw: '雷電' },
  'Enhancement': { jp: '強化', kr: '강화', tw: '強化' },
  'Flames': { jp: '炎', kr: '화염', tw: '烈焰' },
  'Grounding': { jp: '接地', kr: '접지', tw: '接地' },
  'Haste': { jp: 'ヘイスト', kr: '가속', tw: '急速' },
  'Horror': { jp: '恐怖', kr: '공포', tw: '恐懼' },
  'Hysteria': { jp: 'ヒステリー', kr: '히스테리', tw: '歇斯底里' },
  'Ice': { jp: '氷', kr: '냉기', tw: '寒冰' },
  'Insanity': { jp: '狂気', kr: '광기', tw: '瘋狂' },
  'Insulation': { jp: '絶縁', kr: '절연', tw: '絕緣' },
  'Opulence': { jp: '富裕', kr: '풍요', tw: '富足' },
  'Ruin': { jp: '破滅', kr: '파멸', tw: '毀滅' },
  'Seeking': { jp: '探求', kr: '탐구', tw: '追尋' },
  'Sorcery': { jp: '魔術', kr: '마술', tw: '巫術' },
  'Thawing': { jp: '解凍', kr: '해동', tw: '融解' },
  'the Body': { jp: '肉体', kr: '육체', tw: '肉體' },
  'the Breach': { jp: 'ブリーチ', kr: '균열', tw: '裂痕' },
  'the Infinite': { jp: '無限', kr: '무한', tw: '無盡' },
  'the Mind': { jp: '精神', kr: '정신', tw: '心靈' },
};

const RUNE_NAMES = {
  'Desert': { jp: '砂漠', kr: '사막', tw: '沙漠' },
  'Glacial': { jp: '氷河', kr: '빙하', tw: '冰川' },
  'Storm': { jp: '嵐', kr: '폭풍', tw: '風暴' },
  'Iron': { jp: '鉄', kr: '철', tw: '鋼鐵' },
  'Body': { jp: '肉体', kr: '육체', tw: '肉體' },
  'Mind': { jp: '精神', kr: '정신', tw: '心靈' },
  'Rebirth': { jp: '再生', kr: '부활', tw: '重生' },
  'Inspiration': { jp: '霊感', kr: '영감', tw: '靈感' },
  'Stone': { jp: '石', kr: '돌', tw: '堅石' },
  'Vision': { jp: '視覚', kr: '시야', tw: '視野' },
  'Adept': { jp: '熟練', kr: '숙련', tw: '精通' },
  'Alacrity': { jp: '敏捷', kr: '민첩', tw: '迅捷' },
  'Leadership': { jp: '統率', kr: '지도력', tw: '領袖' },
  'Tithing': { jp: '寄進', kr: '십일조', tw: '什一奉獻' },
  'Robust': { jp: '頑健', kr: '강건', tw: '強健' },
  'Resolve': { jp: '決意', kr: '결의', tw: '決心' },
};

const CATALYST_NAMES = {
  'Flesh': { jp: '肉体', kr: '육신', tw: '血肉' },
  'Neural': { jp: '神経', kr: '신경', tw: '神經' },
  'Carapace': { jp: '甲殻', kr: '갑각', tw: '甲殼' },
  'Uul-Netol': { jp: 'ウルネトル', kr: '울네톨', tw: '烏爾尼多' },
  'Xoph': { jp: 'ゾフ', kr: '조프', tw: '索伏' },
  'Tul': { jp: 'トゥル', kr: '툴', tw: '托爾' },
  'Esh': { jp: 'エシュ', kr: '에쉬', tw: '艾許' },
  'Chayula': { jp: 'チャユラ', kr: '차율라', tw: '夏烏拉' },
  'Reaver': { jp: 'リーヴァー', kr: '약탈자', tw: '掠奪者' },
  'Sibilant': { jp: 'シビラント', kr: '치찰음', tw: '嘶鳴' },
  'Skittering': { jp: 'スキッタリング', kr: '질주', tw: '疾走' },
  'Adaptive': { jp: '適応', kr: '적응', tw: '適應' },
  'Necrotic': { jp: '壊死', kr: '괴사', tw: '死靈' },
};

const EMOTION_NAMES = {
  'Ire': { jp: '怒り', kr: '분노', tw: '憤怒' },
  'Guilt': { jp: '罪悪感', kr: '죄책감', tw: '罪惡' },
  'Greed': { jp: '強欲', kr: '탐욕', tw: '貪婪' },
  'Paranoia': { jp: '妄執', kr: '편집증', tw: '偏執' },
  'Envy': { jp: '嫉妬', kr: '선망', tw: '嫉妒' },
  'Disgust': { jp: '嫌悪', kr: '혐오', tw: '厭惡' },
  'Despair': { jp: '絶望', kr: '절망', tw: '絕望' },
  'Fear': { jp: '恐怖', kr: '공포', tw: '恐懼' },
  'Suffering': { jp: '苦悩', kr: '고통', tw: '苦難' },
  'Isolation': { jp: '孤立', kr: '고립', tw: '孤立' },
  'Contempt': { jp: '軽蔑', kr: '경멸', tw: '輕蔑' },
  'Ferocity': { jp: '獰猛', kr: '흉포', tw: '兇猛' },
  'Melancholy': { jp: '憂鬱', kr: '우울', tw: '憂鬱' },
};

function translateByPattern(baseType) {
  if (EXACT_TRANSLATIONS[baseType]) return EXACT_TRANSLATIONS[baseType];

  // Essences: [Lesser|Greater|Perfect] Essence of <Attr>
  const essMatch = baseType.match(/^(?:(Lesser|Greater|Perfect)\s+)?Essence of (.+)$/);
  if (essMatch) {
    const tier = essMatch[1];
    const attr = ESSENCE_ATTRS[essMatch[2]];
    if (attr) {
      const jpP = tier === 'Lesser' ? '下級' : tier === 'Greater' ? '上級' : tier === 'Perfect' ? '完璧な' : '';
      const krP = tier === 'Lesser' ? '하급 ' : tier === 'Greater' ? '상급 ' : tier === 'Perfect' ? '완벽한 ' : '';
      const twP = tier === 'Lesser' ? '低階' : tier === 'Greater' ? '高階' : tier === 'Perfect' ? '完美' : '';
      return {
        jp: `${jpP}${attr.jp}のエッセンス`,
        kr: `${krP}${attr.kr}의 에센스`,
        tw: `${twP}${attr.tw}精華`,
      };
    }
  }

  // Runes: [Lesser|Greater|Perfect] <Name> Rune
  const runeMatch = baseType.match(/^(?:(Lesser|Greater|Perfect)\s+)?([A-Za-z]+)\s+Rune$/);
  if (runeMatch) {
    const tier = runeMatch[1];
    const rn = RUNE_NAMES[runeMatch[2]];
    if (rn) {
      const jpP = tier === 'Lesser' ? '下級' : tier === 'Greater' ? '上級' : tier === 'Perfect' ? '完璧な' : '';
      const krP = tier === 'Lesser' ? '하급 ' : tier === 'Greater' ? '상급 ' : tier === 'Perfect' ? '완벽한 ' : '';
      const twP = tier === 'Lesser' ? '低階' : tier === 'Greater' ? '高階' : tier === 'Perfect' ? '完美' : '';
      return {
        jp: `${jpP}${rn.jp}のルーン`,
        kr: `${krP}${rn.kr}의 룬`,
        tw: `${twP}${rn.tw}符文`,
      };
    }
  }

  // Catalysts: [Refined] <Name>['s] Catalyst
  const catMatch = baseType.match(/^(?:(Refined)\s+)?([A-Za-z-]+?)(?:'s)?\s+Catalyst$/);
  if (catMatch) {
    const ref = catMatch[1];
    const cn = CATALYST_NAMES[catMatch[2]];
    if (cn) {
      return {
        jp: `${ref ? '精製された' : ''}${cn.jp}のカタリスト`,
        kr: `${ref ? '정제된 ' : ''}${cn.kr}의 기폭제`,
        tw: `${ref ? '精煉' : ''}${cn.tw}催化劑`,
      };
    }
  }

  // Distilled / Liquid Emotions
  const emoMatch = baseType.match(/^(?:(Distilled|Potent Liquid|Concentrated Liquid|Ancient Potent Liquid)\s+)([A-Za-z]+)$/);
  if (emoMatch) {
    const prefix = emoMatch[1];
    const em = EMOTION_NAMES[emoMatch[2]];
    if (em) {
      const jpP = prefix.includes('Concentrated') ? '濃縮された' : prefix.includes('Ancient') ? '古代の' : '蒸留された';
      const krP = prefix.includes('Concentrated') ? '농축된 ' : prefix.includes('Ancient') ? '고대의 ' : '정제된 ';
      const twP = prefix.includes('Concentrated') ? '濃縮' : prefix.includes('Ancient') ? '遠古' : '精煉';
      return {
        jp: `${jpP}${em.jp}`,
        kr: `${krP}${em.kr}`,
        tw: `${twP}${em.tw}`,
      };
    }
  }

  // Soul Cores: <Leader>'s Soul Core of <Attr> or Soul Core of <Attr>
  const scMatch = baseType.match(/Soul Core of ([A-Za-z]+)$/);
  if (scMatch) {
    const attr = scMatch[1];
    return {
      jp: `${attr}のソウルコア`,
      kr: `${attr}의 영혼 핵`,
      tw: `${attr}靈魂核心`,
    };
  }

  return null;
}

async function main() {
  const tiersRaw = await fs.readFile(TIERS_PATH, 'utf8');
  const tiersData = JSON.parse(tiersRaw);

  const dictionary = {};
  for (const item of tiersData.items) {
    const tr = translateByPattern(item.baseType);
    if (tr) {
      dictionary[item.baseType] = {
        en: item.baseType,
        jp: tr.jp,
        kr: tr.kr,
        tw: tr.tw,
        category: item.category,
      };
    }
  }

  // Also include any exact translations that might be useful even if multi-word
  for (const [en, tr] of Object.entries(EXACT_TRANSLATIONS)) {
    if (!dictionary[en]) {
      dictionary[en] = {
        en,
        jp: tr.jp,
        kr: tr.kr,
        tw: tr.tw,
        category: 'currency',
      };
    }
  }

  const count = Object.keys(dictionary).length;
  await fs.writeFile(OUT_PATH, JSON.stringify(dictionary, null, 2), 'utf8');
  console.log(`[generate-i18n-items] Wrote ${count} localized items to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
