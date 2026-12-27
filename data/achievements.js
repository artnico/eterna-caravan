/**
 * 実績（アチーブメント）＆キャラバン称号マスターデータ（全36種・純粋データモジュール）
 */

export const ACHIEVEMENT_CATEGORIES = [
  { id: "all", label: "すべて" },
  { id: "battle", label: "⚔ 戦闘" },
  { id: "adventure", label: "🗺 冒険" },
  { id: "growth", label: "👑 育成" },
  { id: "treasure", label: "💎 トレハン" }
];

export const ACHIEVEMENT_BONUS_LABELS = {
  expGainPct: "EXP",
  goldGainPct: "G",
  jobExpPct: "ジョブEXP",
  dropRatePct: "ドロップ率",
  rarityUpPct: "レア度UP",
  masteryExpBonusPct: "熟練度EXP"
};

export const ACHIEVEMENTS = [
  // === ⚔ 戦闘・討伐（10件） ===
  {
    id: "ach_kills_50",
    category: "battle",
    name: "初陣の旅人",
    description: "累計討伐数が50体に到達する。",
    awardTitle: "旅立ちの剣士",
    condition: { type: "total_kills", target: 50 },
    rewards: { gold: 150 },
    bonus: { expGainPct: 1 }
  },
  {
    id: "ach_kills_300",
    category: "battle",
    name: "百戦錬磨",
    description: "累計討伐数が300体に到達する。",
    awardTitle: "熟練の冒険者",
    condition: { type: "total_kills", target: 300 },
    rewards: { gold: 800, shardCount: 1 },
    bonus: { expGainPct: 2 }
  },
  {
    id: "ach_kills_1000",
    category: "battle",
    name: "千魔討伐",
    description: "累計討伐数が1,000体に到達する。",
    awardTitle: "千魔を斬る者",
    condition: { type: "total_kills", target: 1000 },
    rewards: { gold: 3000, shardCount: 2 },
    bonus: { expGainPct: 2, goldGainPct: 2 }
  },
  {
    id: "ach_kills_3000",
    category: "battle",
    name: "万象の覇者",
    description: "累計討伐数が3,000体に到達する。",
    awardTitle: "戦場の覇者",
    condition: { type: "total_kills", target: 3000 },
    rewards: { gold: 10000, protectStone: 1 },
    bonus: { expGainPct: 3, goldGainPct: 3 }
  },
  {
    id: "ach_boss_5",
    category: "battle",
    name: "強敵撃破",
    description: "ボスを累計5体撃破する。",
    awardTitle: "ボスハンター",
    condition: { type: "boss_kills", target: 5 },
    rewards: { gold: 500 },
    bonus: { goldGainPct: 2 }
  },
  {
    id: "ach_boss_25",
    category: "battle",
    name: "巨悪討伐者",
    description: "ボスを累計25体撃破する。",
    awardTitle: "魔神殺し",
    condition: { type: "boss_kills", target: 25 },
    rewards: { gold: 3500, shardCount: 2 },
    bonus: { dropRatePct: 2 }
  },
  {
    id: "ach_reactions_25",
    category: "battle",
    name: "連携の芽生え",
    description: "状態異常・元素リアクションを25回発動させる。",
    awardTitle: "連携の使い手",
    condition: { type: "reactions", target: 25 },
    rewards: { gold: 400 },
    bonus: { jobExpPct: 2 }
  },
  {
    id: "ach_reactions_150",
    category: "battle",
    name: "元素共鳴師",
    description: "状態異常・元素リアクションを150回発動させる。",
    awardTitle: "共鳴の戦術家",
    condition: { type: "reactions", target: 150 },
    rewards: { gold: 2500, shardCount: 1 },
    bonus: { jobExpPct: 3 }
  },
  {
    id: "ach_dmg_3000",
    category: "battle",
    name: "剛撃の一閃",
    description: "最大単発ダメージが3,000に到達する。",
    awardTitle: "剛撃の担い手",
    condition: { type: "max_damage", target: 3000 },
    rewards: { gold: 1200 },
    bonus: { expGainPct: 1 }
  },
  {
    id: "ach_dmg_25000",
    category: "battle",
    name: "神域の一撃",
    description: "最大単発ダメージが25,000に到達する。",
    awardTitle: "一撃必殺の極致",
    condition: { type: "max_damage", target: 25000 },
    rewards: { gold: 8000, protectStone: 1 },
    bonus: { rarityUpPct: 4 }
  },

  // === 🗺 冒険・踏破（10件） ===
  {
    id: "ach_regions_3",
    category: "adventure",
    name: "大陸横断の旅",
    description: "3か国以上のリージョンを解放する。",
    awardTitle: "大陸を駆ける者",
    condition: { type: "unlocked_regions", target: 3 },
    rewards: { gold: 600 },
    bonus: { goldGainPct: 2 }
  },
  {
    id: "ach_regions_6",
    category: "adventure",
    name: "世界周遊達成",
    description: "全6か国のリージョンを解放する。",
    awardTitle: "世界を巡りし者",
    condition: { type: "unlocked_regions", target: 6 },
    rewards: { gold: 5000, shardCount: 2 },
    bonus: { expGainPct: 2, goldGainPct: 3 }
  },
  {
    id: "ach_dungeon_5",
    category: "adventure",
    name: "迷宮探索家",
    description: "手動ダンジョン・関所を累計5回踏破する。",
    awardTitle: "迷宮の踏破者",
    condition: { type: "dungeons_cleared", target: 5 },
    rewards: { gold: 1000 },
    bonus: { dropRatePct: 1 }
  },
  {
    id: "ach_dungeon_25",
    category: "adventure",
    name: "深淵の開拓者",
    description: "手動ダンジョン・関所を累計25回踏破する。",
    awardTitle: "迷宮制覇王",
    condition: { type: "dungeons_cleared", target: 25 },
    rewards: { gold: 6000, protectStone: 1 },
    bonus: { dropRatePct: 2, rarityUpPct: 3 }
  },
  {
    id: "ach_clear_throne",
    category: "adventure",
    name: "星環の踏破者",
    description: "エテルナ最奥『星環の玉座』を踏破する。",
    awardTitle: "星環を越えし者",
    condition: { type: "clear_spot", spotId: "aeterna_throne", target: 1 },
    rewards: { gold: 8000, protectStone: 1 },
    bonus: { expGainPct: 2, jobExpPct: 3 }
  },
  {
    id: "ach_boss_leviathan",
    category: "adventure",
    name: "深淵海竜撃破",
    description: "秘境ボス『深淵海竜リヴァイアサン』を撃破する。",
    awardTitle: "深海を制す者",
    condition: { type: "kill_enemy", enemyId: "boss_abyssal_leviathan", target: 1 },
    rewards: { gold: 10000, shardCount: 2 },
    bonus: { dropRatePct: 2 }
  },
  {
    id: "ach_boss_behemoth",
    category: "adventure",
    name: "砂塵巨獣撃破",
    description: "秘境ボス『砂塵巨獣ベヒーモス』を撃破する。",
    awardTitle: "巨獣を砕く者",
    condition: { type: "kill_enemy", enemyId: "boss_mirage_emperor", target: 1 },
    rewards: { gold: 15000, shardCount: 3 },
    bonus: { rarityUpPct: 4 }
  },
  {
    id: "ach_boss_bahamut",
    category: "adventure",
    name: "原初星竜撃破",
    description: "秘境ボス『原初星竜バハムート』を撃破する。",
    awardTitle: "星竜を屠りし者",
    condition: { type: "kill_enemy", enemyId: "boss_origin_astral", target: 1 },
    rewards: { gold: 30000, protectStone: 2 },
    bonus: { expGainPct: 3, jobExpPct: 4, rarityUpPct: 5 }
  },
  {
    id: "ach_secret_depth_1",
    category: "adventure",
    name: "秘境覚醒・第一層",
    description: "いずれかの秘境で覚醒深度1を制覇する。",
    awardTitle: "深淵への挑戦者",
    condition: { type: "max_secret_depth_cleared", target: 1 },
    rewards: { gold: 25000, protectStone: 1 },
    bonus: { dropRatePct: 2, rarityUpPct: 4 }
  },
  {
    id: "ach_secret_depth_5",
    category: "adventure",
    name: "深淵の極致踏破",
    description: "いずれかの秘境で覚醒深度5を制覇する。",
    awardTitle: "覚醒深淵の覇者",
    condition: { type: "max_secret_depth_cleared", target: 5 },
    rewards: { gold: 100000, protectStone: 3 },
    bonus: { expGainPct: 4, jobExpPct: 5, rarityUpPct: 8 }
  },
  {
    id: "ach_babel_10",
    category: "adventure",
    name: "バベル登攀・第10層",
    description: "バベルの塔で10Fを踏破する。",
    awardTitle: "天塔の挑戦者",
    condition: { type: "babel_best_floor", target: 10 },
    rewards: { gold: 30000, protectStone: 1 },
    bonus: { expGainPct: 2, dropRatePct: 2 }
  },
  {
    id: "ach_babel_30",
    category: "adventure",
    name: "雲上の制覇者",
    description: "バベルの塔で30Fを踏破する。",
    awardTitle: "バベルを駆ける者",
    condition: { type: "babel_best_floor", target: 30 },
    rewards: { gold: 100000, protectStone: 2 },
    bonus: { jobExpPct: 4, rarityUpPct: 5 }
  },
  {
    id: "ach_babel_50",
    category: "adventure",
    name: "神域の塔頂",
    description: "バベルの塔で50Fを踏破する。",
    awardTitle: "バベル天頂の覇者",
    condition: { type: "babel_best_floor", target: 50 },
    rewards: { gold: 250000, protectStone: 4 },
    bonus: { expGainPct: 5, jobExpPct: 6, rarityUpPct: 10 }
  },
  {
    id: "ach_town_lv7_1",
    category: "adventure",
    name: "街の大恩人",
    description: "いずれか1か国の街ランクをLv.7以上にする。",
    awardTitle: "名高き後援者",
    condition: { type: "towns_at_rank", rank: 7, target: 1 },
    rewards: { gold: 3000, shardCount: 1 },
    bonus: { goldGainPct: 3 }
  },
  {
    id: "ach_town_lv7_6",
    category: "adventure",
    name: "万国の繁栄者",
    description: "全6か国の街ランクをLv.7以上にする。",
    awardTitle: "万国の恩人",
    condition: { type: "towns_at_rank", rank: 7, target: 6 },
    rewards: { gold: 20000, protectStone: 2 },
    bonus: { goldGainPct: 5, dropRatePct: 2 }
  },

  // === 👑 育成・極み（8件） ===
  {
    id: "ach_lv_30",
    category: "growth",
    name: "熟達の旅団",
    description: "いずれかのメンバーがキャラLv.30に到達する。",
    awardTitle: "一騎当千の旅人",
    condition: { type: "max_char_level", target: 30 },
    rewards: { gold: 1000 },
    bonus: { expGainPct: 1 }
  },
  {
    id: "ach_lv_65",
    category: "growth",
    name: "天界への挑戦者",
    description: "いずれかのメンバーがキャラLv.65に到達する。",
    awardTitle: "星界の英傑",
    condition: { type: "max_char_level", target: 65 },
    rewards: { gold: 5000, shardCount: 2 },
    bonus: { expGainPct: 2 }
  },
  {
    id: "ach_lv_100",
    category: "growth",
    name: "百の極みに至る者",
    description: "いずれかのメンバーがキャラLv.100に到達する。",
    awardTitle: "限界突破の英雄",
    condition: { type: "max_char_level", target: 100 },
    rewards: { gold: 20000, protectStone: 1 },
    bonus: { expGainPct: 3, jobExpPct: 3 }
  },
  {
    id: "ach_master_1",
    category: "growth",
    name: "初ジョブMASTER",
    description: "いずれかのジョブでMASTERを達成する。",
    awardTitle: "職を極めし者",
    condition: { type: "total_mastered_jobs", target: 1 },
    rewards: { gold: 1500 },
    bonus: { jobExpPct: 2 }
  },
  {
    id: "ach_master_5",
    category: "growth",
    name: "多才なる達人",
    description: "延べ5職でジョブMASTERを達成する。",
    awardTitle: "万芸の達人",
    condition: { type: "total_mastered_jobs", target: 5 },
    rewards: { gold: 5000, shardCount: 2 },
    bonus: { jobExpPct: 3 }
  },
  {
    id: "ach_master_15",
    category: "growth",
    name: "ジョブの求道者",
    description: "延べ15職でジョブMASTERを達成する。",
    awardTitle: "全職の求道者",
    condition: { type: "total_mastered_jobs", target: 15 },
    rewards: { gold: 15000, protectStone: 1 },
    bonus: { jobExpPct: 4, masteryExpBonusPct: 4 }
  },
  {
    id: "ach_mastery_20",
    category: "growth",
    name: "熟練の極意",
    description: "いずれかの熟練度をRank 20に到達させる。",
    awardTitle: "技の体現者",
    condition: { type: "max_mastery_rank", target: 20 },
    rewards: { gold: 3000, shardCount: 1 },
    bonus: { masteryExpBonusPct: 4 }
  },
  {
    id: "ach_skill_max_3",
    category: "growth",
    name: "技の完成者",
    description: "スキル使い込みLv.10（MAX）を延べ3種達成する。",
    awardTitle: "奥義の継承者",
    condition: { type: "total_max_skills", target: 3 },
    rewards: { gold: 4000, shardCount: 2 },
    bonus: { masteryExpBonusPct: 4 }
  },

  // === 💎 トレハン・鍛冶（8件） ===
  {
    id: "ach_unique_5",
    category: "treasure",
    name: "固有装備蒐集・初級",
    description: "固有レアドロップ装備を5種発見する。",
    awardTitle: "秘宝の目利き",
    condition: { type: "unique_drops", target: 5 },
    rewards: { gold: 1500 },
    bonus: { dropRatePct: 1 }
  },
  {
    id: "ach_unique_20",
    category: "treasure",
    name: "固有装備蒐集・中級",
    description: "固有レアドロップ装備を20種発見する。",
    awardTitle: "トレジャーハンター",
    condition: { type: "unique_drops", target: 20 },
    rewards: { gold: 6000, shardCount: 2 },
    bonus: { dropRatePct: 2, rarityUpPct: 3 }
  },
  {
    id: "ach_unique_45",
    category: "treasure",
    name: "固有装備蒐集・極",
    description: "固有レアドロップ装備を45種発見する。",
    awardTitle: "伝説の蒐集家",
    condition: { type: "unique_drops", target: 45 },
    rewards: { gold: 20000, protectStone: 2 },
    bonus: { dropRatePct: 2, rarityUpPct: 5 }
  },
  {
    id: "ach_relic_8",
    category: "treasure",
    name: "古代秘宝の継承者",
    description: "古代秘宝を8種所持する。",
    awardTitle: "古代遺産の守人",
    condition: { type: "relics_owned", target: 8 },
    rewards: { gold: 3000 },
    bonus: { rarityUpPct: 2 }
  },
  {
    id: "ach_relic_16",
    category: "treasure",
    name: "全古代秘宝制覇",
    description: "全16種の古代秘宝を集めきる。",
    awardTitle: "時空と星環の統率者",
    condition: { type: "relics_owned", target: 16 },
    rewards: { gold: 15000, protectStone: 2 },
    bonus: { goldGainPct: 4, rarityUpPct: 4 }
  },
  {
    id: "ach_enhance_30",
    category: "treasure",
    name: "工房の常連",
    description: "鍛冶強化を累計30回実行する。",
    awardTitle: "鍛冶場の支援者",
    condition: { type: "total_enhances", target: 30 },
    rewards: { gold: 1500, shardCount: 1 },
    bonus: { goldGainPct: 2 }
  },
  {
    id: "ach_overtune_13",
    category: "treasure",
    name: "限界鍛造への挑戦",
    description: "装備の最高強化値を+13以上に到達させる。",
    awardTitle: "不屈の鍛冶師",
    condition: { type: "max_enhance", target: 13 },
    rewards: { gold: 6000, protectStone: 1 },
    bonus: { rarityUpPct: 3 }
  },
  {
    id: "ach_craft_10",
    category: "treasure",
    name: "名工の旅団",
    description: "ご当地クラフトを累計10回作成する。",
    awardTitle: "ご当地クラフト匠",
    condition: { type: "total_crafts", target: 10 },
    rewards: { gold: 2500, shardCount: 2 },
    bonus: { goldGainPct: 2, masteryExpBonusPct: 3 }
  },

  // === ✨ 新要素・やりこみ拡張（9件：計50種） ===
  {
    id: "ach_unique_70",
    category: "treasure",
    name: "固有装備蒐集・達人",
    description: "固有レアドロップ装備を70種発見する。",
    awardTitle: "秘宝の賢者",
    condition: { type: "unique_drops", target: 70 },
    rewards: { gold: 30000, protectStone: 2 },
    bonus: { dropRatePct: 2, rarityUpPct: 4 }
  },
  {
    id: "ach_unique_100",
    category: "treasure",
    name: "万象蒐集の覇者",
    description: "固有レアドロップ装備を100種発見する。",
    awardTitle: "エテルナ大蒐集王",
    condition: { type: "unique_drops", target: 100 },
    rewards: { gold: 80000, protectStone: 4 },
    bonus: { dropRatePct: 3, rarityUpPct: 6 }
  },
  {
    id: "ach_escort_10",
    category: "battle",
    name: "親衛隊の撃破者",
    description: "ボス専用お供（親衛・従者）を累計10体撃破する。",
    awardTitle: "護衛破りの豪傑",
    condition: { type: "escort_kills", target: 10 },
    rewards: { gold: 4500, shardCount: 2 },
    bonus: { goldGainPct: 2, expPct: 2 }
  },
  {
    id: "ach_escort_30",
    category: "battle",
    name: "王座の掃除人",
    description: "ボス専用お供（親衛・従者）を累計30体撃破する。",
    awardTitle: "親衛殺しの勇者",
    condition: { type: "escort_kills", target: 30 },
    rewards: { gold: 12000, protectStone: 1 },
    bonus: { dropRatePct: 2, jobExpPct: 3 }
  },
  {
    id: "ach_alchemy_5",
    category: "treasure",
    name: "紋章練成の入門者",
    description: "魔導クレスト練成炉（ガチャ／確定融合）を累計5回実行する。",
    awardTitle: "錬金紋章士",
    condition: { type: "total_crest_alchemies", target: 5 },
    rewards: { gold: 4000, shardCount: 2 },
    bonus: { goldGainPct: 2 }
  },
  {
    id: "ach_alchemy_25",
    category: "treasure",
    name: "至高の紋章錬金師",
    description: "魔導クレスト練成炉（ガチャ／確定融合）を累計25回実行する。",
    awardTitle: "大紋章錬成師",
    condition: { type: "total_crest_alchemies", target: 25 },
    rewards: { gold: 20000, protectStone: 2 },
    bonus: { rarityUpPct: 4, masteryExpBonusPct: 3 }
  },
  {
    id: "ach_mastery_unlock_40",
    category: "growth",
    name: "百芸の探求者",
    description: "全60種の熟練度のうち40種以上を解放する。",
    awardTitle: "万芸の探求者",
    condition: { type: "unlocked_masteries", target: 40 },
    rewards: { gold: 8000, shardCount: 2 },
    bonus: { masteryExpBonusPct: 4 }
  },
  {
    id: "ach_mastery_unlock_60",
    category: "growth",
    name: "全熟練度制覇",
    description: "全60種の熟練度すべてを解放する。",
    awardTitle: "全能の武芸者",
    condition: { type: "unlocked_masteries", target: 60 },
    rewards: { gold: 35000, protectStone: 3 },
    bonus: { masteryExpBonusPct: 6, jobExpPct: 4 }
  },
  {
    id: "ach_shared_mastery_80",
    category: "adventure",
    name: "旅団の叡智",
    description: "キャラバン共有熟練度の合計Rankを80に到達させる。",
    awardTitle: "博識なる旅団長",
    condition: { type: "shared_mastery_rank_sum", target: 80 },
    rewards: { gold: 15000, protectStone: 1 },
    bonus: { expPct: 3, dropRatePct: 2 }
  },
  {
    id: "ach_caravan_rank_2",
    category: "adventure",
    name: "鉄装馬車の船出",
    description: "旅団ランクを2『鉄装の旅団馬車』へ進化させる。",
    awardTitle: "鉄装隊商長",
    condition: { type: "caravan_rank", target: 2 },
    rewards: { gold: 3000, shardCount: 1 },
    bonus: { goldGainPct: 3 }
  },
  {
    id: "ach_caravan_rank_4",
    category: "adventure",
    name: "星環の飛空艇就航",
    description: "旅団ランクを4『星環の飛空艇』へ進化させる。",
    awardTitle: "星環の空賊王",
    condition: { type: "caravan_rank", target: 4 },
    rewards: { gold: 40000, protectStone: 2 },
    bonus: { expGainPct: 3, rarityUpPct: 6 }
  },
  {
    id: "ach_caravan_fac_sum_20",
    category: "growth",
    name: "移動要塞の匠",
    description: "キャラバン全7設備の合計レベルを20に到達させる。",
    awardTitle: "移動要塞の匠",
    condition: { type: "caravan_facility_lv_sum", target: 20 },
    rewards: { gold: 12000, protectStone: 1 },
    bonus: { jobExpPct: 3, masteryExpBonusPct: 3 }
  },
  {
    id: "ach_caravan_clear_sky",
    category: "adventure",
    name: "天蓋の神殿制覇",
    description: "飛空艇専用ダンジョン『天蓋の浮遊神殿』を踏破する。",
    awardTitle: "天蓋を征す者",
    condition: { type: "clear_spot", spotId: "caravan_r4_sky_sanctuary", target: 1 },
    rewards: { gold: 50000, protectStone: 2 },
    bonus: { dropRatePct: 3, rarityUpPct: 8 }
  },
  {
    id: "ach_monsters_100",
    category: "adventure",
    name: "百魔の記録者",
    description: "魔物図鑑で累計100種以上と遭遇・討伐する。",
    awardTitle: "百魔を見極めし者",
    condition: { type: "seen_monsters", target: 100 },
    rewards: { gold: 25000, protectStone: 1 },
    bonus: { expGainPct: 3, dropRatePct: 2 }
  },
  {
    id: "ach_unique_120",
    category: "treasure",
    name: "星海の秘宝王",
    description: "固有レアドロップ装備を累計120種発見する。",
    awardTitle: "星海の秘宝王",
    condition: { type: "unique_drops", target: 120 },
    rewards: { gold: 60000, protectStone: 3 },
    bonus: { dropRatePct: 3, rarityUpPct: 10 }
  },
  {
    id: "ach_caravan_bosses_all",
    category: "adventure",
    name: "三航路の制覇者",
    description: "特別航路の3大ボス（エルドラドス・バルカンギア・ウラノス）をすべて撃破する。",
    awardTitle: "三航路の制覇者",
    condition: {
      type: "kill_enemies_all",
      enemyIds: ["boss_route_eldorados", "boss_route_vulcan_gear", "boss_route_uranus"],
      target: 3
    },
    rewards: { gold: 45000, protectStone: 2 },
    bonus: { goldGainPct: 4, rarityUpPct: 6 }
  },
  {
    id: "ach_caravan_depth_5",
    category: "adventure",
    name: "深淵航路の開拓王",
    description: "いずれかの特別航路スポットで覚醒深度5を制覇する。",
    awardTitle: "深淵航路の開拓王",
    condition: { type: "caravan_max_depth_cleared", target: 5 },
    rewards: { gold: 120000, protectStone: 4 },
    bonus: { expGainPct: 4, jobExpPct: 5, rarityUpPct: 10 }
  }
];

/**
 * IDから実績定義を取得する
 * @param {string} id
 * @returns {object|undefined}
 */
export function getAchievementById(id) {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
