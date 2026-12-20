/**
 * 国（リージョン全6エリア）・狩場・関所・隠しダンジョン（計12箇所）・ギルド依頼・加入仲間のマスターデータ
 */

export const REGIONS = [
  // === 1. アルカディア王国（Lv.1〜8 / 一人旅エリア） ===
  {
    id: "arcadia",
    name: "アルカディア王国",
    town_name: "アルカディア王都",
    unlocked_by_default: true,
    description: "緑豊かな草原と古代遺跡が点在する、冒険の始まりの王国。",
    theme_elements: ["none", "wind"],
    specialty_item_id: "mat_ancient_shard",
    gather_materials: ["mat_ancient_shard", "mat_wind_feather"],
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
          { enemy_id: "green_slime", weight: 32 },
          { enemy_id: "wind_slime", weight: 22 },
          { enemy_id: "horn_rabbit", weight: 20 },
          { enemy_id: "highway_goblin", weight: 14 },
          { enemy_id: "forest_boar", weight: 12 }
        ],
        discovery_drops: [
          {
            target_spot_id: "arcadia_hidden_chapel",
            base_chance: 0.025,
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
        description: "古代の石像兵や草原狼が徘徊する中級狩場。硬い石像兵にはスキルや属性連携が有効！",
        enemy_pool: [
          { enemy_id: "arcadia_wolf", weight: 35 },
          { enemy_id: "ruin_golem", weight: 35 },
          { enemy_id: "ruin_wisp", weight: 30 }
        ],
        discovery_drops: [
          {
            target_spot_id: "arcadia_hidden_chapel",
            base_chance: 0.035,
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
        description: "緑風街道や古代遺跡の奥で見つかる秘密の地下ダンジョン。最奥に守護騎士と古の紋章・時空歯車が眠る。",
        enemy_pool: [
          { enemy_id: "chapel_skeleton", weight: 40 },
          { enemy_id: "chapel_wraith", weight: 35 },
          { enemy_id: "ruin_golem", weight: 25 }
        ],
        boss_id: "boss_chapel_warden",
        first_clear_reward: {
          crest_id: "crest_ancient_knight",
          gold: 250,
          keyItem: {
            id: "relic_chrono_shard_1",
            name: "時空歯車片Ⅰ（行動間隔-0.05s）"
          },
          message: "初踏破！『古騎士の紋章』と秘宝『時空歯車片Ⅰ（-0.05s）』・250 G を獲得した！"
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
        description: "隣国『群島連合ベルーガ』へ通じる港の関所。機甲隊長バルドを倒せば海路が開かれ、時空歯車片が手に入る。",
        enemy_pool: [
          { enemy_id: "arcadia_wolf", weight: 35 },
          { enemy_id: "ruin_golem", weight: 35 },
          { enemy_id: "ruin_wisp", weight: 30 }
        ],
        boss_id: "boss_checkpoint_knight",
        unlock_region_id: "beluga",
        first_clear_reward: {
          gold: 300,
          keyItems: [
            {
              id: "key_beluga_pass",
              name: "ベルーガ渡航通行証"
            },
            {
              id: "relic_chrono_shard_2",
              name: "時空歯車片Ⅱ（行動間隔-0.05s）"
            }
          ],
          message: "関所を突破！『群島連合ベルーガ』への海路と秘宝『時空歯車片Ⅱ（-0.05s）』を獲得した！"
        }
      }
    ]
  },

  // === 2. 群島連合ベルーガ（Lv.9〜17 / ここから二人旅） ===
  {
    id: "beluga",
    name: "群島連合ベルーガ",
    town_name: "港都ベルーガ",
    unlocked_by_default: false,
    unlock_hint: "アルカディア王国の関所『潮風の国境関所』を突破すると海路が解放されます。",
    description: "運河と港町が連なる海洋貿易国家。ここで魔術師ライラと出会い二人旅が始まる！",
    theme_elements: ["water", "thunder"],
    specialty_item_id: "mat_beluga_pearl",
    gather_materials: ["mat_beluga_scale", "mat_beluga_pearl"],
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
          { enemy_id: "beluga_crab", weight: 38 },
          { enemy_id: "storm_jelly", weight: 32 },
          { enemy_id: "pirate_raider", weight: 30 }
        ],
        discovery_drops: [
          {
            target_spot_id: "beluga_hidden_shipwreck",
            base_chance: 0.015,
            bonus_mastery: "gathering_excavation",
            message: "引き潮の砂州の先に、古びた『沈没船の宝物庫』への入り口を見つけた！"
          },
          {
            target_spot_id: "beluga_hidden_abyss_grotto",
            base_chance: 0.01,
            bonus_mastery: "gathering_excavation",
            message: "運河外縁の断崖に、海竜が棲む『蒼海淵の海竜洞』を発見した！"
          }
        ]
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
          { enemy_id: "storm_jelly", weight: 34 },
          { enemy_id: "deep_sahuagin", weight: 36 },
          { enemy_id: "coral_golem", weight: 30 }
        ],
        discovery_drops: [
          {
            target_spot_id: "beluga_hidden_shipwreck",
            base_chance: 0.018,
            bonus_mastery: "gathering_excavation",
            message: "珊瑚礁の裂け目から、宝物庫と化した巨大『沈没船の宝物庫』を発見した！"
          },
          {
            target_spot_id: "beluga_hidden_abyss_grotto",
            base_chance: 0.012,
            bonus_mastery: "gathering_excavation",
            message: "珊瑚礁の深層に、蒼い光が揺らめく『蒼海淵の海竜洞』を見つけた！"
          }
        ]
      },
      {
        id: "beluga_hidden_shipwreck",
        name: "沈没船の宝物庫",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 5,
        recommended_lv: 15,
        rarity_bonus_pct: 70,
        description: "海賊王の財宝が眠る秘密の海底遺跡。最奥で深海王クラーケンが待ち受ける。稀に秘宝『迷宮踏破の作戦盤』が発掘される。",
        enemy_pool: [
          { enemy_id: "ghost_sailor", weight: 45 },
          { enemy_id: "pirate_raider", weight: 30 },
          { enemy_id: "storm_jelly", weight: 25 }
        ],
        boss_id: "boss_sunken_kraken",
        bonus_key_drop: {
          id: "relic_dungeon_tactician",
          name: "迷宮踏破の作戦盤（迷宮道中オート）",
          chance: 0.25
        },
        first_clear_reward: {
          crest_id: "crest_beluga_storm",
          gold: 550,
          keyItem: {
            id: "relic_chrono_shard_3",
            name: "時空歯車片Ⅲ（行動間隔-0.05s）"
          },
          message: "初踏破ボーナス！『嵐海の紋章』・『時空歯車片Ⅲ（-0.05s）』と 550 G を獲得した！"
        }
      },
      {
        id: "beluga_hidden_abyss_grotto",
        name: "蒼海淵の海竜洞",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 6,
        recommended_lv: 16,
        rarity_bonus_pct: 85,
        description: "深い潮の底に隠された海竜の巣穴。初踏破で探索短縮秘宝『早歩きの星靴』、稀に『疾風の時空歯車（2倍速）』が発掘される。",
        enemy_pool: [
          { enemy_id: "abyss_siren", weight: 40 },
          { enemy_id: "coral_golem", weight: 30 },
          { enemy_id: "deep_sahuagin", weight: 30 }
        ],
        boss_id: "boss_sea_dragon",
        bonus_key_drop: {
          id: "key_chrono_gear",
          name: "疾風の時空歯車（2倍速解放）",
          chance: 0.15
        },
        first_clear_reward: {
          crest_id: "crest_sea_dragon",
          gold: 700,
          keyItem: {
            id: "relic_swift_boots",
            name: "早歩きの星靴（道中探索1〜2歩化）"
          },
          message: "初踏破！『蒼海竜の紋章』と秘宝『早歩きの星靴（道中探索短縮）』・700 G を獲得した！"
        }
      },
      {
        id: "beluga_checkpoint_gearheim",
        name: "蒸気航路の海門関所",
        type: "checkpoint",
        unlocked_by_default: true,
        steps: 5,
        recommended_lv: 17,
        rarity_bonus_pct: 50,
        description: "機工都市ギアヘイムへ抜ける蒸気船の関門。海門提督ヴァルガスを倒し次なる大陸へ！",
        enemy_pool: [
          { enemy_id: "pirate_raider", weight: 35 },
          { enemy_id: "coral_golem", weight: 30 },
          { enemy_id: "deep_sahuagin", weight: 35 }
        ],
        boss_id: "boss_steam_admiral",
        unlock_region_id: "gearheim",
        first_clear_reward: {
          gold: 680,
          keyItems: [
            {
              id: "key_gearheim_pass",
              name: "ギアヘイム入港許可証"
            },
            {
              id: "relic_chrono_shard_4",
              name: "時空歯車片Ⅳ（行動間隔-0.05s）"
            }
          ],
          message: "海門を突破！『機工都市ギアヘイム』への航路と秘宝『時空歯車片Ⅳ（-0.05s）』を獲得した！"
        }
      }
    ]
  },

  // === 3. 機工都市ギアヘイム（Lv.19〜28 / 三人旅へ） ===
  {
    id: "gearheim",
    name: "機工都市ギアヘイム",
    town_name: "中央機関都市ギアヘイム",
    unlocked_by_default: false,
    unlock_hint: "群島連合ベルーガの関所『蒸気航路の海門関所』を突破すると解放されます。",
    description: "蒸気と魔導機関が稼働する巨大な歯車都市。高防御の機甲兵や魔導銃・精密歯車の宝庫。",
    theme_elements: ["fire", "thunder"],
    specialty_item_id: "mat_precision_gear",
    gather_materials: ["mat_precision_gear", "mat_steam_core"],
    spots: [
      {
        id: "gearheim_foundry_1",
        name: "外郭の蒸気鋳造街",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 19,
        rarity_bonus_pct: 55,
        description: "蒸気が立ち込める工業地帯。暴走した歯車猟犬や蒸気機甲兵が徘徊する。",
        enemy_pool: [
          { enemy_id: "clockwork_hound", weight: 35 },
          { enemy_id: "brass_knight", weight: 35 },
          { enemy_id: "boiler_trooper", weight: 30 }
        ],
        discovery_drops: [
          {
            target_spot_id: "gearheim_hidden_factory",
            base_chance: 0.014,
            bonus_mastery: "gathering_excavation",
            message: "鋳造街の地下ダクトから、『廃棄された自動人形工場』への通路を発見した！"
          },
          {
            target_spot_id: "gearheim_hidden_clocktower",
            base_chance: 0.01,
            bonus_mastery: "gathering_excavation",
            message: "歯車の隙間から、封鎖されていた『暴走時計塔の最上層』への昇降機を発見した！"
          }
        ]
      },
      {
        id: "gearheim_reactor_2",
        name: "魔導発電炉の回廊",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 24,
        rarity_bonus_pct: 70,
        description: "雷鳴が轟く中枢炉の周辺。高圧放電ドローンから貴重な蒸気コアが落ちる。",
        enemy_pool: [
          { enemy_id: "steam_golem", weight: 35 },
          { enemy_id: "arc_drone", weight: 35 },
          { enemy_id: "boiler_trooper", weight: 30 }
        ],
        discovery_drops: [
          {
            target_spot_id: "gearheim_hidden_factory",
            base_chance: 0.016,
            bonus_mastery: "gathering_excavation",
            message: "発電炉の制御盤裏に、秘密の『廃棄された自動人形工場』への扉を見つけた！"
          },
          {
            target_spot_id: "gearheim_hidden_clocktower",
            base_chance: 0.012,
            bonus_mastery: "gathering_excavation",
            message: "発電炉上部の螺旋階段から『暴走時計塔の最上層』へのルートを見つけた！"
          }
        ]
      },
      {
        id: "gearheim_hidden_factory",
        name: "廃棄された自動人形工場",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 6,
        recommended_lv: 26,
        rarity_bonus_pct: 95,
        description: "かつての最高傑作『女王オルゴール』が今も動き続ける地下工場。踏破で『時空歯車片Ⅴ（-0.05s）』と『迷宮踏破の作戦盤（迷宮道中オート）』が手に入る。",
        enemy_pool: [
          { enemy_id: "automaton_turret", weight: 45 },
          { enemy_id: "steam_golem", weight: 30 },
          { enemy_id: "brass_knight", weight: 25 }
        ],
        boss_id: "boss_automaton_queen",
        first_clear_reward: {
          crest_id: "crest_thunder_emperor",
          gold: 1100,
          keyItems: [
            {
              id: "relic_chrono_shard_5",
              name: "時空歯車片Ⅴ（行動間隔-0.05s）"
            },
            {
              id: "relic_dungeon_tactician",
              name: "迷宮踏破の作戦盤（迷宮道中オート）"
            }
          ],
          message: "初踏破！『雷帝の紋章』と秘宝『時空歯車片Ⅴ（-0.05s）』『迷宮踏破の作戦盤（迷宮道中オート）』・1100 G を獲得した！"
        }
      },
      {
        id: "gearheim_hidden_clocktower",
        name: "暴走時計塔の最上層",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 6,
        recommended_lv: 27,
        rarity_bonus_pct: 105,
        description: "止まらない大時計の頂上。踏破で『疾風の時空歯車（2倍速）』、稀に『星辰の時空儀（4倍速）』が発掘される。",
        enemy_pool: [
          { enemy_id: "clockwork_bat", weight: 45 },
          { enemy_id: "clockwork_hound", weight: 30 },
          { enemy_id: "arc_drone", weight: 25 }
        ],
        boss_id: "boss_clockwork_chronos",
        bonus_key_drop: {
          id: "key_astral_chrono",
          name: "星辰の時空儀（4倍速解放）",
          chance: 0.18
        },
        first_clear_reward: {
          crest_id: "crest_gear_core",
          gold: 1400,
          keyItem: {
            id: "key_chrono_gear",
            name: "疾風の時空歯車（2倍速解放）"
          },
          message: "初踏破！『歯車機関の紋章』と『疾風の時空歯車（2倍速解放）』・1400 G を獲得した！"
        }
      },
      {
        id: "gearheim_checkpoint_zahar",
        name: "大陸横断鉄道の鉄門",
        type: "checkpoint",
        unlocked_by_default: true,
        steps: 5,
        recommended_lv: 28,
        rarity_bonus_pct: 75,
        description: "砂漠へ向かう巨大鉄道の防衛門。鉄路巨兵マグナを撃破すれば砂塵の大地へ進める。",
        enemy_pool: [
          { enemy_id: "brass_knight", weight: 35 },
          { enemy_id: "steam_golem", weight: 35 },
          { enemy_id: "arc_drone", weight: 30 }
        ],
        boss_id: "boss_rail_colossus",
        unlock_region_id: "zahar",
        first_clear_reward: {
          gold: 1300,
          keyItems: [
            {
              id: "key_zahar_pass",
              name: "砂漠横断鉄道チケット"
            },
            {
              id: "key_chrono_gear",
              name: "疾風の時空歯車（2倍速解放）"
            }
          ],
          message: "鉄門を突破！『砂塵の皇国ザハール』が開通し、『疾風の時空歯車（2倍速）』を獲得した！"
        }
      }
    ]
  },

  // === 4. 砂塵の皇国ザハール（Lv.30〜40 / 四人旅完成・隠しダンジョン3箇所） ===
  {
    id: "zahar",
    name: "砂塵の皇国ザハール",
    town_name: "オアシス都ザハール",
    unlocked_by_default: false,
    unlock_hint: "機工都市ギアヘイムの関所『大陸横断鉄道の鉄門』を突破すると解放されます。",
    description: "広大な砂漠と黄金のオアシス、東方交易路が交わる皇国。3つの隠し秘境が砂の下に眠る。",
    theme_elements: ["fire", "earth"],
    specialty_item_id: "mat_desert_spice",
    gather_materials: ["mat_desert_spice", "mat_sun_amber"],
    spots: [
      {
        id: "zahar_dunes_1",
        name: "紅砂の交易路",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 30,
        rarity_bonus_pct: 80,
        description: "太陽の下で紅く輝く砂丘の交易路。紅砂の毒蠍や蜃気楼の精霊が出現する。",
        enemy_pool: [
          { enemy_id: "sand_scorpion", weight: 38 },
          { enemy_id: "desert_bandit", weight: 34 },
          { enemy_id: "mirage_djinn", weight: 28 }
        ],
        discovery_drops: [
          {
            target_spot_id: "zahar_hidden_mirage_palace",
            base_chance: 0.014,
            bonus_mastery: "gathering_excavation",
            message: "陽炎の向こうに揺らぐ『蜃気楼の幻宮殿』への道を発見した！"
          },
          {
            target_spot_id: "zahar_hidden_tomb",
            base_chance: 0.012,
            bonus_mastery: "gathering_excavation",
            message: "砂丘の崩落から、古代『太陽王の黄金墓所』への入り口が現れた！"
          }
        ]
      },
      {
        id: "zahar_pyramid_2",
        name: "黒曜のオアシス遺跡",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 35,
        rarity_bonus_pct: 95,
        description: "太陽琥珀が眠る古代の遺跡群。黒曜の砂狼たちが侵入者を狙っている。",
        enemy_pool: [
          { enemy_id: "mirage_djinn", weight: 34 },
          { enemy_id: "quicksand_worm", weight: 33 },
          { enemy_id: "obsidian_jackal", weight: 33 }
        ],
        discovery_drops: [
          {
            target_spot_id: "zahar_hidden_tomb",
            base_chance: 0.015,
            bonus_mastery: "gathering_excavation",
            message: "オベリスクの地下に隠されていた『太陽王の黄金墓所』を発見した！"
          },
          {
            target_spot_id: "zahar_hidden_obsidian_vault",
            base_chance: 0.008,
            bonus_mastery: "gathering_excavation",
            message: "闇色の祭壇の裏に封印された『黒曜石の呪宝庫』を発見した！"
          }
        ]
      },
      {
        id: "zahar_hidden_mirage_palace",
        name: "蜃気楼の幻宮殿",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 6,
        recommended_lv: 36,
        rarity_bonus_pct: 110,
        description: "砂漠の陽炎が生み出した幻の宮殿。最奥に幻砂の魔神イフリートが潜む。",
        enemy_pool: [
          { enemy_id: "mirage_djinn", weight: 40 },
          { enemy_id: "quicksand_worm", weight: 35 },
          { enemy_id: "desert_bandit", weight: 25 }
        ],
        boss_id: "boss_mirage_ifrit",
        first_clear_reward: {
          crest_id: "crest_mirage_flame",
          gold: 1900,
          keyItem: {
            id: "relic_chrono_shard_6",
            name: "時空歯車片Ⅵ（行動間隔-0.05s）"
          },
          message: "初踏破ボーナス！『陽炎の紋章』・『時空歯車片Ⅵ（-0.05s）』と 1900 G を獲得した！"
        }
      },
      {
        id: "zahar_hidden_tomb",
        name: "太陽王の黄金墓所",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 6,
        recommended_lv: 38,
        rarity_bonus_pct: 120,
        description: "まばゆい黄金と太陽の秘宝が眠る秘密墓所。最奥で太陽王の守護霊が試練を課す。",
        enemy_pool: [
          { enemy_id: "mummy_priest", weight: 45 },
          { enemy_id: "mirage_djinn", weight: 30 },
          { enemy_id: "sand_scorpion", weight: 25 }
        ],
        boss_id: "boss_solar_pharaoh",
        first_clear_reward: {
          crest_id: "crest_sun_king",
          gold: 2000,
          keyItem: {
            id: "relic_caravan_compass",
            name: "商隊の星辰羅針盤（交易更新5戦化）"
          },
          message: "初踏破ボーナス！『太陽王の紋章』と秘宝『商隊の星辰羅針盤（交易周期5戦化）』・2000 G を獲得した！"
        }
      },
      {
        id: "zahar_hidden_obsidian_vault",
        name: "黒曜石の呪宝庫",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 7,
        recommended_lv: 39,
        rarity_bonus_pct: 135,
        description: "ザハール最深部の禁呪宝庫。深淵の呪王アヌビスが守り続ける闇の秘境。",
        enemy_pool: [
          { enemy_id: "obsidian_sentinel", weight: 45 },
          { enemy_id: "obsidian_jackal", weight: 30 },
          { enemy_id: "desert_bandit", weight: 25 }
        ],
        boss_id: "boss_cursed_anubis",
        first_clear_reward: {
          crest_id: "crest_cursed_king",
          gold: 2300,
          keyItem: {
            id: "relic_discovery_lens",
            name: "古代遺跡の観測鏡（隠し発見率+2.5%）"
          },
          message: "初踏破ボーナス！『呪王の紋章』と秘宝『古代遺跡の観測鏡（隠し発見UP）』・2300 G を獲得した！"
        }
      },
      {
        id: "zahar_checkpoint_nornheim",
        name: "白銀渓谷の境界関所",
        type: "checkpoint",
        unlocked_by_default: true,
        steps: 5,
        recommended_lv: 40,
        rarity_bonus_pct: 100,
        description: "北の極寒の地へと続く険しい渓谷。砂塵将軍カシムを打ち破り氷結領を目指せ！",
        enemy_pool: [
          { enemy_id: "desert_bandit", weight: 30 },
          { enemy_id: "quicksand_worm", weight: 35 },
          { enemy_id: "obsidian_jackal", weight: 35 }
        ],
        boss_id: "boss_sand_emperor",
        unlock_region_id: "nornheim",
        first_clear_reward: {
          gold: 2400,
          keyItem: {
            id: "key_nornheim_pass",
            name: "氷結領越境符"
          },
          message: "境界関所を突破！『氷結領ノルンヘイム』への道が開かれた！"
        }
      }
    ]
  },

  // === 5. 氷結領ノルンヘイム（Lv.42〜55 / 隠しダンジョン2箇所） ===
  {
    id: "nornheim",
    name: "氷結領ノルンヘイム",
    town_name: "白銀砦ノルンヘイム",
    unlocked_by_default: false,
    unlock_hint: "砂塵の皇国ザハールの関所『白銀渓谷の境界関所』を突破すると解放されます。",
    description: "万年雪と凍てつく霊峰・古竜の棲家。氷・水属性の難敵と古竜鱗の重装備が待つ。",
    theme_elements: ["ice", "water"],
    specialty_item_id: "mat_eternal_ice",
    gather_materials: ["mat_eternal_ice", "mat_dragon_scale"],
    spots: [
      {
        id: "nornheim_pass_1",
        name: "白銀の吹雪峠",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 42,
        rarity_bonus_pct: 110,
        description: "視界を奪う吹雪が吹き荒れる山道。銀狼フェンリルや氷晶の戦乙女が現れる。",
        enemy_pool: [
          { enemy_id: "frost_wolf", weight: 35 },
          { enemy_id: "snow_yeti", weight: 35 },
          { enemy_id: "ice_valkyrie", weight: 30 }
        ],
        discovery_drops: [
          {
            target_spot_id: "nornheim_hidden_valhalla",
            base_chance: 0.012,
            bonus_mastery: "gathering_excavation",
            message: "凍った石柱の奥に、古の『凍土の英霊殿』へと続く氷橋を発見した！"
          },
          {
            target_spot_id: "nornheim_hidden_cavern",
            base_chance: 0.01,
            bonus_mastery: "gathering_excavation",
            message: "吹雪の向こうの氷壁に、古竜の棲家『蒼氷竜の氷窟』の入り口を見つけた！"
          }
        ]
      },
      {
        id: "nornheim_peak_2",
        name: "万年氷の霊峰",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 48,
        rarity_bonus_pct: 130,
        description: "氷河飛竜が舞う極寒の高嶺。古氷竜の鱗など最高クラスの素材が狙える。",
        enemy_pool: [
          { enemy_id: "ice_valkyrie", weight: 34 },
          { enemy_id: "frost_mage", weight: 33 },
          { enemy_id: "glacier_wyvern", weight: 33 }
        ],
        discovery_drops: [
          {
            target_spot_id: "nornheim_hidden_cavern",
            base_chance: 0.014,
            bonus_mastery: "gathering_excavation",
            message: "万年氷の裂け目の奥に『蒼氷竜の氷窟』を発見した！"
          },
          {
            target_spot_id: "nornheim_hidden_valhalla",
            base_chance: 0.012,
            bonus_mastery: "gathering_excavation",
            message: "霊峰の頂近くに眠る『凍土の英霊殿』への氷門を発見した！"
          }
        ]
      },
      {
        id: "nornheim_hidden_valhalla",
        name: "凍土の英霊殿",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 6,
        recommended_lv: 50,
        rarity_bonus_pct: 145,
        description: "戦乙女たちが試練を課す氷の聖殿。最奥に氷刃の戦乙女長ブリュンヒルデが待つ。",
        enemy_pool: [
          { enemy_id: "einherjar_knight", weight: 45 },
          { enemy_id: "ice_valkyrie", weight: 30 },
          { enemy_id: "frost_mage", weight: 25 }
        ],
        boss_id: "boss_ice_brunhilde",
        first_clear_reward: {
          crest_id: "crest_ice_valkyrie",
          gold: 3200,
          keyItem: {
            id: "relic_chrono_shard_7",
            name: "時空歯車片Ⅶ（行動間隔-0.05s）"
          },
          message: "初踏破ボーナス！『氷戦乙女の紋章』・『時空歯車片Ⅶ（-0.05s）』と 3200 G を獲得した！"
        }
      },
      {
        id: "nornheim_hidden_cavern",
        name: "蒼氷竜の氷窟",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 6,
        recommended_lv: 52,
        rarity_bonus_pct: 155,
        description: "古蒼氷竜ニヴルヘイムが眠る神域の氷窟。火属性やシャッター連携が鍵を握る。",
        enemy_pool: [
          { enemy_id: "blizzard_spirit", weight: 40 },
          { enemy_id: "snow_yeti", weight: 30 },
          { enemy_id: "glacier_wyvern", weight: 30 }
        ],
        boss_id: "boss_frost_dragon",
        first_clear_reward: {
          crest_id: "crest_frost_dragon",
          gold: 3500,
          keyItem: {
            id: "key_astral_chrono",
            name: "星辰の時空儀（4倍速解放）"
          },
          message: "初踏破ボーナス！『蒼氷竜の紋章』と『星辰の時空儀（4倍速解放）』・3500 G を獲得した！"
        }
      },
      {
        id: "nornheim_checkpoint_aeterna",
        name: "天界への氷結転移門",
        type: "checkpoint",
        unlocked_by_default: true,
        steps: 6,
        recommended_lv: 55,
        rarity_bonus_pct: 140,
        description: "雲上の空中浮遊遺跡へ通じる古代転移門。天穹の氷機神を倒せば最終領域へ！",
        enemy_pool: [
          { enemy_id: "frost_mage", weight: 30 },
          { enemy_id: "ice_valkyrie", weight: 35 },
          { enemy_id: "glacier_wyvern", weight: 35 }
        ],
        boss_id: "boss_sky_gatekeeper",
        unlock_region_id: "aeterna",
        first_clear_reward: {
          gold: 4000,
          keyItems: [
            {
              id: "key_aeterna_sigil",
              name: "天界転移の星印"
            },
            {
              id: "key_astral_chrono",
              name: "星辰の時空儀（4倍速解放）"
            }
          ],
          message: "転移門が起動！『空中浮遊遺跡エテルナ』への道が開かれ、『星辰の時空儀（4倍速）』も手に入った！"
        }
      }
    ]
  },

  // === ＋α. 空中浮遊遺跡エテルナ（Lv.58〜70 / エンドコンテンツ・隠しダンジョン2箇所） ===
  {
    id: "aeterna",
    name: "空中浮遊遺跡エテルナ",
    town_name: "星見の浮島エテルナ",
    unlocked_by_default: false,
    unlock_hint: "氷結領ノルンヘイムの関所『天界への氷結転移門』を突破すると解放されます。",
    description: "雲海の彼方に浮かぶ古代文明の結晶。聖・闇の最高位魔物と伝説の星環装備が眠る終着点。",
    theme_elements: ["holy", "dark", "wind"],
    specialty_item_id: "mat_astral_crystal",
    gather_materials: ["mat_astral_crystal", "mat_dragon_scale"],
    spots: [
      {
        id: "aeterna_corridor_1",
        name: "雲上の星辰回廊",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 58,
        rarity_bonus_pct: 160,
        description: "星光が降り注ぐ空中回廊。星屑の熾天使たちが神域を守っている。",
        enemy_pool: [
          { enemy_id: "starlight_seraph", weight: 35 },
          { enemy_id: "astral_guardian", weight: 35 },
          { enemy_id: "chrono_observer", weight: 30 }
        ],
        discovery_drops: [
          {
            target_spot_id: "aeterna_hidden_observatory",
            base_chance: 0.012,
            bonus_mastery: "gathering_excavation",
            message: "雲の裂け目の向こうに浮かぶ『虚空の星見台』への転移座標を特定した！"
          },
          {
            target_spot_id: "aeterna_throne",
            base_chance: 0.008,
            bonus_mastery: "gathering_excavation",
            message: "回廊の星盤が共鳴し、最奥『星環の玉座』への光の橋が架かった！"
          }
        ]
      },
      {
        id: "aeterna_core_2",
        name: "虚空の星辰炉",
        type: "field",
        unlocked_by_default: true,
        recommended_lv: 64,
        rarity_bonus_pct: 190,
        description: "無限の魔力が渦巻く古代炉心。レジェンダリー装備や星辰結晶の最高峰ドロップを狙える。",
        enemy_pool: [
          { enemy_id: "void_construct", weight: 35 },
          { enemy_id: "chrono_observer", weight: 35 },
          { enemy_id: "astral_guardian", weight: 30 }
        ],
        discovery_drops: [
          {
            target_spot_id: "aeterna_hidden_observatory",
            base_chance: 0.014,
            bonus_mastery: "gathering_excavation",
            message: "星辰炉の外縁に隠されていた『虚空の星見台』を発見した！"
          },
          {
            target_spot_id: "aeterna_throne",
            base_chance: 0.01,
            bonus_mastery: "gathering_excavation",
            message: "星辰炉の中枢から、古神が待つ『星環の玉座』への転移陣を発見した！"
          }
        ]
      },
      {
        id: "aeterna_hidden_observatory",
        name: "虚空の星見台",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 6,
        recommended_lv: 66,
        rarity_bonus_pct: 220,
        description: "虚空竜が星々を監視する浮遊天文台。最奥に星喰らいの虚空竜が君臨する。",
        enemy_pool: [
          { enemy_id: "void_grimoire", weight: 45 },
          { enemy_id: "chrono_observer", weight: 30 },
          { enemy_id: "void_construct", weight: 25 }
        ],
        boss_id: "boss_void_dragon",
        first_clear_reward: {
          crest_id: "crest_void_star",
          gold: 7000,
          keyItem: {
            id: "relic_chrono_shard_8",
            name: "時空歯車片Ⅷ（行動間隔-0.05s）"
          },
          message: "初踏破ボーナス！『虚空星の紋章』・『時空歯車片Ⅷ（-0.05s）』と 7000 G を獲得した！"
        }
      },
      {
        id: "aeterna_throne",
        name: "星環の玉座",
        type: "hidden_dungeon",
        unlocked_by_default: false,
        steps: 7,
        recommended_lv: 70,
        rarity_bonus_pct: 250,
        description: "エテルナ・キャラバンの旅の終着点。最奥に星環の古神エテルナが君臨する。",
        enemy_pool: [
          { enemy_id: "star_drake_lancer", weight: 40 },
          { enemy_id: "astral_guardian", weight: 30 },
          { enemy_id: "starlight_seraph", weight: 30 }
        ],
        boss_id: "boss_eternal_sovereign",
        first_clear_reward: {
          crest_id: "crest_astral_ring",
          gold: 10000,
          keyItem: {
            id: "key_eternal_crown",
            name: "星環踏破の証"
          },
          message: "完全踏破！至高のクレスト『星環の紋章』と 10000 G を獲得した！"
        }
      }
    ]
  }
];

/**
 * 冒険者ギルド依頼のマスターデータ（2ヶ国目から二人旅→三人旅→四人旅へ段階加入）
 */
export const GUILD_QUESTS = [
  {
    id: "quest_arcadia_first_hunt",
    regionId: "arcadia",
    title: "一人前冒険者の試練",
    description: "王都周辺の魔物を5体討伐し、冒険者ギルドに一人前の実力を証明しよう。",
    condition: { type: "total_kills", target: 5 },
    rewards: {
      gold: 80,
      contribExp: 40,
      keyItem: { id: "key_arcadia_badge", name: "アルカディア冒険者登録証" }
    }
  },
  {
    id: "quest_arcadia_deliver_gel",
    regionId: "arcadia",
    title: "スライムゼリーの納品",
    description: "ポーション調合の材料となるスライムゼリーを3個集めてギルドへ納品する。",
    condition: { type: "material", materialId: "mat_slime_gel", target: 3 },
    rewards: { gold: 90, contribExp: 45 }
  },
  {
    id: "quest_beluga_recruit_lyra",
    regionId: "beluga",
    title: "【仲間加入】港都の雷鳴魔術師ライラ",
    description: "深海獣の蒼鱗を2枚納品し、ベルーガへ調査に訪れていた魔術師『ライラ』を仲間に迎えよう（二人旅開始）。",
    condition: { type: "material", materialId: "mat_beluga_scale", target: 2 },
    rewards: { gold: 240, contribExp: 65, companionId: "ally_lyra" }
  },
  {
    id: "quest_beluga_pearl_deliver",
    regionId: "beluga",
    title: "ベルーガの真珠の調達",
    description: "海洋貿易の目玉となるベルーガの真珠を2個集めてギルドへ納品する。",
    condition: { type: "material", materialId: "mat_beluga_pearl", target: 2 },
    rewards: { gold: 320, contribExp: 65 }
  },
  {
    id: "quest_gearheim_recruit_gald",
    regionId: "gearheim",
    title: "【仲間加入】歯車都市の聖職者ガルド",
    description: "精密歯車を3個納品すると、医療支援に来ていた守護聖職者『ガルド』が3人目の仲間になる。",
    condition: { type: "material", materialId: "mat_precision_gear", target: 3 },
    rewards: { gold: 600, contribExp: 85, companionId: "ally_gald" }
  },
  {
    id: "quest_gearheim_steam_core",
    regionId: "gearheim",
    title: "高圧蒸気コアの研究支援",
    description: "魔導発電炉の周辺から高圧蒸気コアを4個回収して提出する。",
    condition: { type: "material", materialId: "mat_steam_core", target: 4 },
    rewards: { gold: 800, contribExp: 95 }
  },
  {
    id: "quest_zahar_recruit_celes",
    regionId: "zahar",
    title: "【仲間加入】砂塵の凄腕機工士セレス",
    description: "黄金香辛料を3個集めてギルドへ納品すると、砂漠を踏破中だった機工士『セレス』が4人目の仲間になる。",
    condition: { type: "material", materialId: "mat_desert_spice", target: 3 },
    rewards: { gold: 1300, contribExp: 110, companionId: "ally_celes" }
  },
  {
    id: "quest_nornheim_dragon_scale",
    regionId: "nornheim",
    title: "古氷竜の鱗の献上",
    description: "極寒防具の試作に用いる古氷竜の鱗を4枚納品する。",
    condition: { type: "material", materialId: "mat_dragon_scale", target: 4 },
    rewards: { gold: 2400, contribExp: 130 }
  },
  {
    id: "quest_aeterna_astral_study",
    regionId: "aeterna",
    title: "星辰結晶の解析依頼",
    description: "天空遺跡の星辰結晶を5個持ち帰り、世界の真理の解明に貢献する。",
    condition: { type: "material", materialId: "mat_astral_crystal", target: 5 },
    rewards: { gold: 5000, contribExp: 180 }
  }
];

/**
 * 各地で出会うネームド仲間のマスターデータ（主人公＋3名＝最大4人パーティ）
 */
export const RECRUITABLE_COMPANIONS = [
  {
    id: "ally_lyra",
    name: "ライラ",
    title: "王都の雷鳴魔術師",
    row: "back",
    jobId: "mage",
    aiStrategy: "combo",
    baseStats: { HP: 66, MP: 34, ATK: 7, DEF: 7, MATK: 15, MDEF: 13, SPD: 15, TEC: 13, LUK: 11 },
    masteries: {
      thunder_magic: { rank: 2, exp: 0 },
      fire_magic: { rank: 1, exp: 0 }
    },
    starterEquipment: {
      main_weapon: "staff_oak",
      body: "robe_apprentice"
    },
    bio: "雷属性魔導を研究する若手魔術師。サンダーショットで敵を感電させ、前衛の重撃と連携する戦術を得意とする。"
  },
  {
    id: "ally_gald",
    name: "ガルド",
    title: "港都の守護聖職者",
    row: "back",
    jobId: "cleric",
    aiStrategy: "heal_priority",
    baseStats: { HP: 82, MP: 36, ATK: 9, DEF: 12, MATK: 14, MDEF: 16, SPD: 13, TEC: 11, LUK: 12 },
    masteries: {
      holy_healing: { rank: 3, exp: 0 }
    },
    starterEquipment: {
      main_weapon: "mace_prayer",
      body: "robe_apprentice"
    },
    bio: "港都ベルーガ出身の心優しき聖職者。仲間の傷を癒やし、司祭・賢者・聖騎士への道も開ける。"
  },
  {
    id: "ally_celes",
    name: "セレス",
    title: "歯車都市の凄腕機工士",
    row: "back",
    jobId: "engineer",
    aiStrategy: "combo",
    baseStats: { HP: 76, MP: 28, ATK: 15, DEF: 10, MATK: 12, MDEF: 11, SPD: 16, TEC: 17, LUK: 13 },
    masteries: {
      ranged_gun_arts: { rank: 4, exp: 0 },
      thunder_magic: { rank: 2, exp: 0 }
    },
    starterEquipment: {
      main_weapon: "gun_steam_rifle",
      head: "head_steam_goggles"
    },
    bio: "ギアヘイム出身の天才技師。サンダーライフルと防御貫通の徹甲弾を操り、魔導砲手や海賊・重装機神としても活躍する。"
  }
];

/**
 * 旅人掲示板に表示する擬似MMOの噂話・速報データ
 */
export const BOARD_RUMORS = [
  "【噂】アルカディアの一人旅を越えて『群島連合ベルーガ』へ渡ると、魔術師『ライラ』を仲間にして二人旅を始められるぞ。",
  "【秘宝】『忘れられた地下礼拝堂』や『潮風の国境関所』で『疾風の時空歯車』を入手すると、戦闘2倍速が解放されるらしい！",
  "【秘宝】さらに希少な『星辰の時空儀』を中盤以降の隠しダンジョンや関所で見つけると、4倍速周回まで解放されるぞ。",
  "【探索】2ヶ国目以降には隠しダンジョンが2〜3箇所ずつ眠っている。【採集・発掘学】を鍛えると発見率がわずかに上昇するぞ。",
  "【転職】上位職（Tier 2）や複合職（Tier 3）への転職には、ジョブLvだけでなく対応する武器・魔法熟練度の鍛錬も必須だ！",
  "【仲間】3人目の『ガルド』はギアヘイムで、4人目の『セレス』はザハールのギルド依頼で仲間に迎えられるぞ。",
  "【終着点】氷結領ノルンヘイムの転移門を抜けた先に、2つの秘境を抱えた『空中浮遊遺跡エテルナ』が待っている…！"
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
