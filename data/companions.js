/**
 * 仲間・控え編成・酒場スカウト・遠征（ディスパッチ）・ネームド固有パッシブのマスターデータ
 */

/**
 * パーティ・控え・遠征の上限設定
 */
export const PARTY_LIMITS = {
  maxActiveParty: 4,
  maxReserveParty: 8,
  maxExpeditionTeams: 2,
  maxMembersPerExpedition: 4
};

/**
 * キャラごとのマイセット（装備・ジョブプリセット）最大枠数
 */
export const MAX_PRESETS_PER_CHAR = 4;

/**
 * 酒場スカウト＆遠征（ディスパッチ）の解放リージョンID（砂塵の皇国ザハール到達で解放）
 */
export const TAVERN_UNLOCK_REGION_ID = "zahar";

/**
 * ネームド仲間の固有パッシブ定義（主人公＋3名）
 */
export const NAMED_INNATE_PASSIVES = [
  {
    id: "innate_allen_caravan_lead",
    name: "旅団の旗手",
    description: "剣・大剣ステ+20% / ATK+5% / PT全員EXP+5%・連携ダメ+5%・連続反撃+15%",
    stat_pct_bonus: { ATK: 0.05 },
    modifiers: { exp_gain_pct: 5, reaction_dmg_pct: 5 },
    weaponAffinity: { types: ["sword", "greatsword"], bonusPct: 20, label: "剣・大剣" },
    uniqueEffects: { partyExpBonusPct: 5, partyReactionDmgPct: 5, chainCounterChancePct: 15 },
    awakened: {
      name: "星環旅団の旗手・真",
      description: "剣・大剣ステ+30% / ATK+10% / PT全員EXP+12%・連携+12%・連続反撃+30% / 固有技『キャラバン・ユニティ』",
      stat_pct_bonus: { ATK: 0.1 },
      modifiers: { exp_gain_pct: 10, reaction_dmg_pct: 10 },
      weaponAffinity: { types: ["sword", "greatsword"], bonusPct: 30, label: "剣・大剣" },
      uniqueEffects: { partyExpBonusPct: 12, partyReactionDmgPct: 12, chainCounterChancePct: 30 },
      grant_skill_id: "skill_innate_allen_unity"
    }
  },
  {
    id: "innate_lyra_thunder_insight",
    name: "雷鳴の閃き",
    description: "杖・ワンド・魔導書ステ+20% / MATK+5% / 異常敵ダメ+10%・異常付与時MP+2・属性援護追撃(追撃率×30%)",
    stat_pct_bonus: { MATK: 0.05 },
    modifiers: { thunder_dmg_pct: 10, status_chance_pct: 5 },
    weaponAffinity: { types: ["staff", "wand", "grimoire"], bonusPct: 20, label: "杖・ワンド・魔導書" },
    uniqueEffects: { statusTargetDmgPct: 10, onStatusMpRecover: 2, assistMagicScalePct: 30 },
    awakened: {
      name: "蒼雷の閃き・真",
      description: "杖・ワンド・魔導書ステ+30% / MATK+10% / 異常敵ダメ+22%・異常付与時MP+5・属性援護追撃(追撃率×45%) / 固有技『テンペスト・レゾナンス』",
      stat_pct_bonus: { MATK: 0.1 },
      modifiers: { thunder_dmg_pct: 18, status_chance_pct: 10 },
      weaponAffinity: { types: ["staff", "wand", "grimoire"], bonusPct: 30, label: "杖・ワンド・魔導書" },
      uniqueEffects: { statusTargetDmgPct: 22, onStatusMpRecover: 5, assistMagicScalePct: 45 },
      grant_skill_id: "skill_innate_lyra_tempest"
    }
  },
  {
    id: "innate_gald_gentle_prayer",
    name: "慈愛の祈り",
    description: "メイス・盾ステ+25% / 回復+12% / 回復対象のCT+8加速・かばう+12%・援護反撃(反撃率×25%)",
    stat_pct_bonus: { MDEF: 0.06 },
    modifiers: { heal_power_pct: 12, status_resist_pct: 10, cover_pct: 12 },
    weaponAffinity: { types: ["mace", "shield"], bonusPct: 25, label: "メイス・盾" },
    uniqueEffects: { healTargetCtBonus: 8, healCleanseCount: 0, assistCounterScalePct: 25 },
    awakened: {
      name: "慈愛の聖祈・真",
      description: "メイス・盾ステ+35% / 回復+22% / 回復対象CT+16＆異常1浄化・かばう+22%・棘反射+12%・援護反撃(反撃率×40%) / 固有技『サンクチュアリ・グレース』",
      stat_pct_bonus: { MDEF: 0.12, DEF: 0.08 },
      modifiers: { heal_power_pct: 22, status_resist_pct: 18, cover_pct: 22, thorns_pct: 12 },
      weaponAffinity: { types: ["mace", "shield"], bonusPct: 35, label: "メイス・盾" },
      uniqueEffects: { healTargetCtBonus: 16, healCleanseCount: 1, assistCounterScalePct: 40 },
      grant_skill_id: "skill_innate_gald_sanctuary"
    }
  },
  {
    id: "innate_celes_clockwork_tune",
    name: "精密機構整備",
    description: "銃・弓・弾倉・矢筒ステ+20% / ボス特効+8% / 会心時防御貫通+10%・物理援護追撃(追撃率×35%)",
    stat_pct_bonus: { TEC: 0.05 },
    modifiers: { def_pen_pct: 8, follow_up_pct: 5, boss_dmg_pct: 8 },
    weaponAffinity: { types: ["gun", "bow", "magazine", "quiver"], bonusPct: 20, label: "銃・弓・弾倉・矢筒" },
    uniqueEffects: { critDefPenPct: 10, assistPhysicalScalePct: 35 },
    awakened: {
      name: "精密機構・極",
      description: "銃・弓・弾倉・矢筒ステ+30% / ボス特効+18% / 会心時貫通+22%・物理援護追撃(追撃率×50%・回数+1) / 固有技『ゼロ距離・貫通レールバースト』",
      stat_pct_bonus: { TEC: 0.1, SPD: 0.06 },
      modifiers: { def_pen_pct: 14, follow_up_pct: 10, boss_dmg_pct: 18 },
      weaponAffinity: { types: ["gun", "bow", "magazine", "quiver"], bonusPct: 30, label: "銃・弓・弾倉・矢筒" },
      uniqueEffects: { critDefPenPct: 22, assistPhysicalScalePct: 50, assistExtraHits: 1 },
      grant_skill_id: "skill_innate_celes_railburst"
    }
  }
];

/**
 * ネームド4人の強化エピソード定義（掛け合い台詞は各キャラの現在名で動的置換）
 */
export const NAMED_ENHANCE_EPISODES = [
  {
    charId: "hero_allen",
    title: "王都の誓いと星環の旗",
    conditions: {
      minLevel: 35,
      minMembers: 4,
      requireAnySpotCleared: ["arcadia_hidden_chapel"],
      spotHint: "地下礼拝堂"
    },
    dialogue: [
      { speaker: "{hero}", text: "王都の南から一人で踏み出したときは、まさかこんな大所帯になるとは思わなかったな。" },
      { speaker: "{lyra}", text: "ふふっ、あなたが危なっかしい背中を見せて歩くから、放っておけなくなったのよ。" },
      { speaker: "{gald}", text: "君の掲げる旗の下だと、不思議と誰もが迷わず前へ進めるんだよ。" },
      { speaker: "{celes}", text: "データ上でも証明済み。この旅団の連携効率は、あなたの号令あってこそね。" },
      { speaker: "{hero}", text: "……ありがとう、みんな。俺たちの旅の旗を、もっと先の世界まで届けよう！" }
    ]
  },
  {
    charId: "ally_lyra",
    title: "運河の雷鳴と古魔導の書",
    conditions: {
      minLevel: 40,
      requireAnySpotCleared: ["beluga_hidden_shipwreck", "beluga_hidden_abyss_grotto"],
      spotHint: "沈没船の宝物庫 / 蒼海淵の海竜洞"
    },
    dialogue: [
      { speaker: "{lyra}", text: "ベルーガの海底から拾い上げた古書……ずっと読めなかった雷嵐の術式が、今ならわかるわ。" },
      { speaker: "{hero}", text: "無理して魔力を暴走させないでくれよ？" },
      { speaker: "{lyra}", text: "誰に言ってるの。今はみんなの呼吸が聴こえるから、嵐だって自在に重ねられるわ！" },
      { speaker: "{celes}", text: "魔力波動が綺麗に同期してる。これは新しい奥義になりそうね。" },
      { speaker: "{lyra}", text: "見てなさい！ 雷と水を同時に響かせる『テンペスト・レゾナンス』、完成よ！" }
    ]
  },
  {
    charId: "ally_gald",
    title: "歯車街の祈りと不滅の灯",
    conditions: {
      minLevel: 45,
      requireAnySpotCleared: ["gearheim_hidden_factory", "gearheim_hidden_clocktower"],
      spotHint: "自動人形工場 / 暴走時計塔"
    },
    dialogue: [
      { speaker: "{gald}", text: "昔は誰かが傷つくのが怖くて、後ろから癒やすことばかり考えていたんだ。" },
      { speaker: "{hero}", text: "ガルドの回復に、俺たちは何度も命を救われてきたさ。" },
      { speaker: "{gald}", text: "うん……でも、みんなの背中を守るには、傷を癒やすだけじゃなく災いごと払い去りたい。" },
      { speaker: "{lyra}", text: "その優しい祈りこそ、誰にも真似できない聖域の力よ。" },
      { speaker: "{gald}", text: "ありがとう。この盾と祈りで、みんなの歩みを止めさせはしない！" }
    ]
  },
  {
    charId: "ally_celes",
    title: "砂海を駆ける精密機構",
    conditions: {
      minLevel: 50,
      requireAnySpotCleared: ["zahar_hidden_mirage_palace", "zahar_hidden_tomb", "zahar_hidden_obsidian_vault"],
      spotHint: "蜃気楼の幻宮殿 / 太陽王の黄金墓所 / 黒曜石の呪宝庫"
    },
    dialogue: [
      { speaker: "{celes}", text: "ギアヘイムを出たときは『最高の銃さえあれば独りで戦える』って思ってた。" },
      { speaker: "{gald}", text: "今でも十分すごい腕前だけど、最近は楽しそうに整備してるよね。" },
      { speaker: "{celes}", text: "みんなが敵の隙を作ってくれるから、限界出力まで撃ち込めるのよ。" },
      { speaker: "{hero}", text: "じゃあ次の一発も、俺たちが完璧に繋いでみせるさ！" },
      { speaker: "{celes}", text: "ふっ、いい返事。照準ロック完了……どんな装甲も撃ち抜いてあげるわ！" }
    ]
  }
];

/**
 * オリジナル仲間（キャラメイク）の素質パッシブ定義（全10種）
 */
export const SCOUT_TRAIT_PASSIVES = [
  {
    id: "trait_swift_stride",
    name: "韋駄天の脚",
    description: "SPD+5% / 戦闘開始CT+10%",
    stat_pct_bonus: { SPD: 0.05 },
    modifiers: { init_ct_pct: 10 },
    isTrait: true
  },
  {
    id: "trait_iron_will",
    name: "鉄壁の覚悟",
    description: "HP+5% / 被ダメ軽減+5% / 状態異常耐性+8%",
    stat_pct_bonus: { HP: 0.05 },
    modifiers: { dmg_cut_pct: 5, status_resist_pct: 8 },
    isTrait: true
  },
  {
    id: "trait_fierce_blade",
    name: "猛攻の気迫",
    description: "ATK+5% / 会心ダメ+10%",
    stat_pct_bonus: { ATK: 0.05 },
    modifiers: { crit_dmg_pct: 10 },
    isTrait: true
  },
  {
    id: "trait_arcane_sense",
    name: "魔導の天稟",
    description: "MATK+5% / MP消費軽減+8%",
    stat_pct_bonus: { MATK: 0.05 },
    modifiers: { mp_cost_cut_pct: 8 },
    isTrait: true
  },
  {
    id: "trait_treasure_nose",
    name: "トレハン気質",
    description: "LUK+6% / ドロップ率+6% / レア素材率+5%",
    stat_pct_bonus: { LUK: 0.06 },
    modifiers: { drop_rate_pct: 6, rare_material_rate: 5 },
    isTrait: true
  },
  {
    id: "trait_keen_eye",
    name: "急所見切り",
    description: "TEC+5% / 会心率+4% / 異常付与率+4%",
    stat_pct_bonus: { TEC: 0.05 },
    modifiers: { crit_rate_pct: 4, status_chance_pct: 4 },
    isTrait: true
  },
  {
    id: "trait_combo_heart",
    name: "連携の心得",
    description: "連携ダメージ+10% / 追撃発生率+5%",
    stat_pct_bonus: {},
    modifiers: { reaction_dmg_pct: 10, follow_up_pct: 5 },
    isTrait: true
  },
  {
    id: "trait_vampiric_grit",
    name: "不屈の闘志",
    description: "HP+4% / 吸血+4% / 毎ターンHP再生+3%",
    stat_pct_bonus: { HP: 0.04 },
    modifiers: { lifesteal_pct: 4, hp_regen_pct: 3 },
    isTrait: true
  },
  {
    id: "trait_merchant_soul",
    name: "商人の目利き",
    description: "獲得G+10% / 獲得EXP+6%",
    stat_pct_bonus: {},
    modifiers: { gold_gain_pct: 10, exp_gain_pct: 6 },
    isTrait: true
  },
  {
    id: "trait_boss_hunter",
    name: "巨獣狩り",
    description: "ボス特効+10% / 防御貫通+6%",
    stat_pct_bonus: {},
    modifiers: { boss_dmg_pct: 10, def_pen_pct: 6 },
    isTrait: true
  }
];

/**
 * 酒場スカウトで選択できる基本5職（Tier 1）の初期構成
 */
export const SCOUT_JOB_STARTERS = {
  warrior: {
    jobId: "warrior",
    row: "front",
    aiStrategy: "aggressive",
    baseStats: { HP: 78, MP: 20, ATK: 12, DEF: 10, MATK: 6, MDEF: 6, SPD: 12, TEC: 10, LUK: 10 },
    starterEquipment: {
      main_weapon: "sword_apprentice",
      body: "armor_traveler"
    },
    starterMasteries: {
      swordsmanship: 1
    }
  },
  thief: {
    jobId: "thief",
    row: "front",
    aiStrategy: "combo",
    baseStats: { HP: 70, MP: 24, ATK: 11, DEF: 8, MATK: 8, MDEF: 7, SPD: 16, TEC: 14, LUK: 13 },
    starterEquipment: {
      main_weapon: "dagger_scout",
      body: "armor_traveler"
    },
    starterMasteries: {
      dagger_arts: 1
    }
  },
  mage: {
    jobId: "mage",
    row: "back",
    aiStrategy: "combo",
    baseStats: { HP: 62, MP: 34, ATK: 6, DEF: 7, MATK: 14, MDEF: 12, SPD: 13, TEC: 12, LUK: 10 },
    starterEquipment: {
      main_weapon: "staff_oak",
      body: "robe_apprentice"
    },
    starterMasteries: {
      fire_magic: 1
    }
  },
  cleric: {
    jobId: "cleric",
    row: "back",
    aiStrategy: "heal_priority",
    baseStats: { HP: 74, MP: 34, ATK: 8, DEF: 10, MATK: 13, MDEF: 14, SPD: 12, TEC: 11, LUK: 11 },
    starterEquipment: {
      main_weapon: "mace_prayer",
      body: "robe_apprentice"
    },
    starterMasteries: {
      holy_healing: 1
    }
  },
  engineer: {
    jobId: "engineer",
    row: "back",
    aiStrategy: "combo",
    baseStats: { HP: 72, MP: 26, ATK: 12, DEF: 9, MATK: 10, MDEF: 9, SPD: 14, TEC: 15, LUK: 11 },
    starterEquipment: {
      main_weapon: "gun_apprentice",
      body: "armor_traveler"
    },
    starterMasteries: {
      ranged_gun_arts: 1
    }
  }
};

/**
 * 各国の酒場で勧誘できるオリジナル仲間の出身プロフィール（全6か国）
 */
export const SCOUT_ORIGIN_PROFILES = [
  {
    regionId: "arcadia",
    label: "王都アルカディア出身",
    hireCost: 300,
    description: "剣術と採取の基礎を身につけた堅実な王国出身の冒険者。",
    statBonus: { HP: 4, ATK: 1, DEF: 1 },
    masteries: {
      swordsmanship: 2,
      gathering_excavation: 2
    },
    namePool: [
      "ルカ", "ミア", "テオ", "ノア", "リナ", "カイル",
      "ソラ", "エマ", "レオ", "クレア", "ユナ", "ハル"
    ]
  },
  {
    regionId: "beluga",
    label: "港都ベルーガ出身",
    hireCost: 700,
    description: "航海と交易で鍛えられた短剣使い・水氷魔導の素養を持つ旅人。",
    statBonus: { SPD: 2, LUK: 2 },
    masteries: {
      dagger_arts: 3,
      trade_negotiation: 3,
      water_ice_magic: 2
    },
    namePool: [
      "マリナ", "ジーン", "コーラル", "フィオナ", "ロイ", "ティナ",
      "カイ", "シェル", "アリア", "ベルク", "ルル", "ネロ"
    ]
  },
  {
    regionId: "gearheim",
    label: "機工都市ギアヘイム出身",
    hireCost: 1400,
    description: "蒸気機関と鍛冶に親しみ、魔導銃と雷鳴を扱う技術畑の仲間。",
    statBonus: { TEC: 3, DEF: 1 },
    masteries: {
      ranged_gun_arts: 4,
      smithing_alchemy: 3,
      thunder_magic: 2
    },
    namePool: [
      "クラウス", "ミーナ", "フリッツ", "アネット", "ボルト", "エリカ",
      "オットー", "グレーテ", "ジーク", "ニーナ", "カール", "ロッテ"
    ]
  },
  {
    regionId: "zahar",
    label: "砂塵の皇国ザハール出身",
    hireCost: 2600,
    description: "過酷な砂漠を踏破する炎の術師・弓手の血を引く孤高の旅人。",
    statBonus: { MATK: 2, SPD: 2, TEC: 1 },
    masteries: {
      fire_magic: 4,
      expedition_lore: 4,
      bow_arts: 3
    },
    namePool: [
      "ファリド", "レイラ", "ザイン", "サフィア", "ラミ", "ジャミル",
      "アミナ", "ナディル", "ヤスミン", "タリク", "シラ", "イブラ"
    ]
  },
  {
    regionId: "nornheim",
    label: "氷結領ノルンヘイム出身",
    hireCost: 4200,
    description: "吹雪に耐える不屈の心と重装備・両手武器の扱いに秀でた北国の戦士。",
    statBonus: { HP: 12, DEF: 3, MDEF: 2 },
    masteries: {
      shield_arts: 5,
      two_hand_arts: 4,
      indomitable_spirit: 4
    },
    namePool: [
      "トールン", "アストリッド", "ビョルン", "イングリッド", "シグルン", "エリック",
      "フレイ", "ヒルダ", "ラース", "カーラ", "オラフ", "シグネ"
    ]
  },
  {
    regionId: "aeterna",
    label: "浮島遺跡エテルナ出身",
    hireCost: 6500,
    description: "星辰の知識と鑑定眼、高度な連携戦術を修めた古代末裔の探究者。",
    statBonus: { MATK: 3, MDEF: 3, LUK: 3, TEC: 2 },
    masteries: {
      appraisal_treasure: 5,
      holy_healing: 5,
      tactics_combo_arts: 4
    },
    namePool: [
      "ステラ", "シリウス", "セレーネ", "オリオン", "ルナリア", "ベガ",
      "ライラナ", "カストル", "エリス", "アルタイル", "ノヴァ", "リオラ"
    ]
  }
];

/**
 * 遠征（ディスパッチ）コース定義（メイン戦闘の勝利回数連動）
 */
export const EXPEDITION_COURSES = [
  {
    id: "short",
    name: "偵察遠征",
    requiredBattles: 15,
    rewardMult: 1.0,
    equipChance: 0.28,
    bonusSecondEquipChance: 0,
    minEquipRarity: "common",
    rarityBonusPct: 20,
    rareBonusChance: 0.05,
    protectStoneChance: 0,
    masteryTicks: 3,
    contribGain: 20,
    description: "短時間で素材と経験値を回収する身軽な偵察任務。"
  },
  {
    id: "medium",
    name: "本格遠征",
    requiredBattles: 30,
    rewardMult: 2.2,
    equipChance: 0.6,
    bonusSecondEquipChance: 0,
    minEquipRarity: "magic",
    rarityBonusPct: 60,
    rareBonusChance: 0.14,
    protectStoneChance: 0,
    masteryTicks: 6,
    contribGain: 55,
    description: "装備発掘と熟練度鍛錬をバランスよく狙える標準任務。"
  },
  {
    id: "long",
    name: "長期踏査",
    requiredBattles: 60,
    rewardMult: 4.8,
    equipChance: 1.0,
    bonusSecondEquipChance: 0.35,
    minEquipRarity: "rare",
    rarityBonusPct: 120,
    rareBonusChance: 0.3,
    protectStoneChance: 0.12,
    masteryTicks: 12,
    contribGain: 130,
    description: "高レア装備や銘の欠片・保護石まで狙える大規模踏査任務。"
  }
];

/**
 * ネームド固有パッシブ／オリジナル素質パッシブをIDから取得する
 * @param {string} id
 * @returns {object|undefined}
 */
export function getInnatePassiveById(id) {
  return (
    NAMED_INNATE_PASSIVES.find((p) => p.id === id) ||
    SCOUT_TRAIT_PASSIVES.find((p) => p.id === id)
  );
}

/**
 * キャラの覚醒状態を加味した実効固有パッシブ／素質パッシブ定義を返す
 * @param {object|null|undefined} character
 * @returns {object|null}
 */
export function resolveInnatePassive(character) {
  if (!character?.innatePassiveId) return null;
  const base = getInnatePassiveById(character.innatePassiveId);
  if (!base) return null;
  if (character.innateAwakened && base.awakened) {
    return {
      ...base,
      ...base.awakened,
      id: base.id,
      isAwakened: true
    };
  }
  return {
    ...base,
    isAwakened: false
  };
}

/**
 * キャラIDに対応する強化エピソード定義を返す
 * @param {string} charId
 * @returns {object|undefined}
 */
export function getNamedEnhanceEpisode(charId) {
  return NAMED_ENHANCE_EPISODES.find((ep) => ep.charId === charId);
}

/**
 * オリジナル仲間の素質パッシブをランダムに1種選ぶ
 * @returns {object}
 */
export function pickRandomScoutTrait() {
  return SCOUT_TRAIT_PASSIVES[Math.floor(Math.random() * SCOUT_TRAIT_PASSIVES.length)];
}

/**
 * 出身国プロフィールをリージョンIDから取得する
 * @param {string} regionId
 * @returns {object}
 */
export function getScoutOriginProfile(regionId) {
  return (
    SCOUT_ORIGIN_PROFILES.find((p) => p.regionId === regionId) ||
    SCOUT_ORIGIN_PROFILES[0]
  );
}

/**
 * 遠征コース定義をIDから取得する
 * @param {string} courseId
 * @returns {object}
 */
export function getExpeditionCourseById(courseId) {
  return (
    EXPEDITION_COURSES.find((c) => c.id === courseId) ||
    EXPEDITION_COURSES[0]
  );
}
