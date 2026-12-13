/**
 * 国（リージョン）・狩場・関所・隠しダンジョン・ギルド依頼・加入仲間のマスターデータ
 */

export const REGIONS = [
  {
    id: "arcadia",
    name: "アルカディア王国",
    town_name: "アルカディア王都",
    unlocked_by_default: true,
    description: "緑豊かな草原と古代遺跡が点在する、冒険の始まりの王国。",
    theme_elements: ["none", "wind"],
    specialty_item_id: "item_arcadia_wine",
    spots: [
      {
        id: "arcadia_highway_1",
        name: "王都南の緑風街道",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 1,
        rarity_bonus_pct: 0,
        description: "王都の南門から伸びる穏やかな街道。駆け出しの冒険者が腕を磨く定番の狩場。",
        enemy_pool: [
          { enemy_id: "green_slime", weight: 52 },
          { enemy_id: "wind_slime", weight: 30 },
          { enemy_id: "highway_goblin", weight: 18 }
        ],
        discovery_drops: [
          {
            target_spot_id: "arcadia_hidden_chapel",
            base_chance: 0.05,
            bonus_mastery: "gathering_excavation",
            message: "街道の茂みの奥に、古びた石段への脇道を発見した！"
          }
        ]
      },
      {
        id: "arcadia_old_ruins",
        name: "王都北の古代遺跡外縁",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 5,
        rarity_bonus_pct: 15,
        description: "古代の石像兵や草原狼が徘徊する中級狩場。硬い石像兵には『超電導ブレイク』が有効！",
        enemy_pool: [
          { enemy_id: "arcadia_wolf", weight: 50 },
          { enemy_id: "ruin_golem", weight: 50 }
        ],
        discovery_drops: [
          {
            target_spot_id: "arcadia_hidden_chapel",
            base_chance: 0.08,
            bonus_mastery: "gathering_excavation",
            message: "遺跡の崩れた壁の裏に、地下礼拝堂への階段を発見した！"
          }
        ]
      },
      {
        id: "arcadia_hidden_chapel",
        name: "忘れられた地下礼拝堂",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 5,
        recommended_lv: 7,
        rarity_bonus_pct: 50,
        description: "緑風街道や古代遺跡の奥で見つかる秘密の地下ダンジョン。最奥に守護騎士と古の紋章が眠る。",
        enemy_pool: [
          { enemy_id: "chapel_skeleton", weight: 55 },
          { enemy_id: "ruin_golem", weight: 45 }
        ],
        boss_id: "boss_chapel_warden",
        first_clear_reward: {
          crest_id: "crest_ancient_knight",
          gold: 250,
          message: "初踏破ボーナス！固有クレスト『古騎士の紋章』と 250 G を獲得した！"
        }
      },
      {
        id: "arcadia_checkpoint_beluga",
        name: "潮風の国境関所",
        type: "checkpoint",
        unlocked_by_default: true,
        steps: 4,
        recommended_lv: 8,
        rarity_bonus_pct: 30,
        description: "隣国『群島連合ベルーガ』へ通じる港の関所。最奥の機甲隊長バルドを倒せば海路が開かれる。",
        enemy_pool: [
          { enemy_id: "arcadia_wolf", weight: 50 },
          { enemy_id: "ruin_golem", weight: 50 }
        ],
        boss_id: "boss_checkpoint_knight",
        unlock_region_id: "beluga",
        first_clear_reward: {
          gold: 300,
          keyItem: {
            id: "key_beluga_pass",
            name: "ベルーガ渡航通行証"
          },
          message: "関所を突破！海路が開かれ、新天地『群島連合ベルーガ』へ渡れるようになった！"
        }
      }
    ]
  },
  {
    id: "beluga",
    name: "群島連合ベルーガ",
    town_name: "港都ベルーガ",
    unlocked_by_default: false,
    unlock_hint: "アルカディア王国の関所『潮風の国境関所』を突破すると海路が解放されます。",
    description: "運河と港町が連なる海洋貿易国家。水・雷属性の魔物や追撃・雷強化のトレジャーが豊富。",
    theme_elements: ["water", "thunder"],
    specialty_item_id: "mat_beluga_pearl",
    spots: [
      {
        id: "beluga_canal_1",
        name: "運河沿いの潮風街道",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 9,
        rarity_bonus_pct: 25,
        description: "ベルーガの港を繋ぐ石畳の運河道。水と雷の魔物が出現する。",
        enemy_pool: [
          { enemy_id: "beluga_crab", weight: 55 },
          { enemy_id: "storm_jelly", weight: 45 }
        ],
        discovery_drops: []
      },
      {
        id: "beluga_reef_2",
        name: "雷鳴の珊瑚礁",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 12,
        rarity_bonus_pct: 40,
        description: "嵐が絶えない外洋の珊瑚礁。深海槍兵サハギンが貴重な鱗や真珠を落とす。",
        enemy_pool: [
          { enemy_id: "storm_jelly", weight: 50 },
          { enemy_id: "deep_sahuagin", weight: 50 }
        ],
        discovery_drops: []
      }
    ]
  }
];

/**
 * 冒険者ギルド依頼のマスターデータ
 */
export const GUILD_QUESTS = [
  {
    id: "quest_arcadia_recruit_lyra",
    regionId: "arcadia",
    title: "【仲間加入】街道の魔物討伐",
    description: "王都周辺の魔物を5体討伐し、腕前を証明しよう。待機中の魔術師『ライラ』がパーティに加わる。",
    condition: {
      type: "total_kills",
      target: 5
    },
    rewards: {
      gold: 50,
      contribExp: 35,
      companionId: "ally_lyra",
      keyItem: {
        id: "key_arcadia_badge",
        name: "アルカディア冒険者登録証"
      }
    }
  },
  {
    id: "quest_arcadia_deliver_gel",
    regionId: "arcadia",
    title: "スライムゼリーの納品",
    description: "ポーション調合の材料となるスライムゼリーを3個集めてギルドへ納品する。",
    condition: {
      type: "material",
      materialId: "mat_slime_gel",
      target: 3
    },
    rewards: {
      gold: 90,
      contribExp: 45
    }
  },
  {
    id: "quest_beluga_scale_hunt",
    regionId: "beluga",
    title: "深海獣の蒼鱗の納品",
    description: "群島連合ベルーガの造船・防具工房へ深海獣の蒼鱗を3枚納品する。",
    condition: {
      type: "material",
      materialId: "mat_beluga_scale",
      target: 3
    },
    rewards: {
      gold: 240,
      contribExp: 60
    }
  }
];

/**
 * 各地で出会うネームド仲間のマスターデータ
 */
export const RECRUITABLE_COMPANIONS = [
  {
    id: "ally_lyra",
    name: "ライラ",
    title: "王都の雷鳴魔術師",
    row: "back",
    jobId: "mage",
    aiStrategy: "combo",
    baseStats: {
      HP: 66,
      MP: 34,
      ATK: 7,
      DEF: 7,
      MATK: 15,
      MDEF: 13,
      SPD: 15,
      TEC: 13
    },
    masteries: {
      thunder_magic: { rank: 2, exp: 0 },
      fire_magic: { rank: 1, exp: 0 }
    },
    starterEquipment: {
      main_weapon: "staff_oak",
      body: "robe_apprentice"
    },
    bio: "雷属性魔導を研究する若手魔術師。サンダーショットで敵を感電させ、前衛の重撃と連携する戦術を得意とする。"
  }
];

/**
 * 旅人掲示板に表示する擬似MMOの噂話・速報データ
 */
export const BOARD_RUMORS = [
  "【噂】王都南の緑風街道や古代遺跡を周回していると、隠しダンジョン『忘れられた地下礼拝堂』が見つかることがあるぞ。",
  "【攻略】遺跡の石像兵は硬いが、魔術師の『サンダーショット』で感電させてから戦士の『烈断撃』を当てると大ダメージが出せるぞ！",
  "【警告】関所ボス『機甲隊長バルド』が大技をチャージし始めたら、感電＋烈断撃の『超電導ブレイク』で叩き潰すか、防御で凌ごう！",
  "【速報】剣士ガイルが《群島連合ベルーガ》でレア銘装備を発掘したようだ。",
  "【相場】遠くの国の特産品を別の国の交易所へ持ち込むと、高値で売れるらしい。",
  "【助言】潮風の国境関所を突破すれば、海を越えて『群島連合ベルーガ』へ行けるようになるぞ。"
];

/**
 * リージョンIDから国データを取得する
 * @param {string} regionId
 * @returns {object|undefined}
 */
export function getRegionById(regionId) {
  return REGIONS.find((region) => region.id === regionId);
}

/**
 * スポットIDから狩場・ダンジョンデータを取得する
 * @param {string} spotId
 * @returns {object|undefined}
 */
export function getSpotById(spotId) {
  for (const region of REGIONS) {
    const found = region.spots.find((spot) => spot.id === spotId);
    if (found) {
      return found;
    }
  }
  return undefined;
}

/**
 * ギルド依頼IDから依頼データを取得する
 * @param {string} questId
 * @returns {object|undefined}
 */
export function getQuestById(questId) {
  return GUILD_QUESTS.find((q) => q.id === questId);
}

/**
 * 仲間IDからネームド仲間データを取得する
 * @param {string} companionId
 * @returns {object|undefined}
 */
export function getCompanionById(companionId) {
  return RECRUITABLE_COMPANIONS.find((c) => c.id === companionId);
}
