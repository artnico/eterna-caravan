/**
 * フィールド周回中の道中探索イベント（情景・熟練度連動フレーバー・ランク分岐・遭遇前兆）のマスターデータ
 */

/**
 * 滞在国ごとの情景フレーバー（{spot} は現在スポット名へ置換される）
 */
export const REGION_SCENERY = {
  arcadia: [
    { icon: "🍃", text: "{spot}の穏やかな風が草木を揺らし、遠くに王都の尖塔が見える…" },
    { icon: "🏛️", text: "道沿いに点在する苔むした古代の石碑を横目に、キャラバンは先へ進む。" },
    { icon: "☀️", text: "木漏れ日の差す街道を進みながら、周囲の気配に耳を澄ませた。" }
  ],
  beluga: [
    { icon: "🌊", text: "{spot}の運河を渡る潮風と、遠くの港の鐘の音が聞こえてくる…" },
    { icon: "⛵", text: "水路に浮かぶ小舟や珊瑚の岩礁を抜け、足場を選びながら進んだ。" },
    { icon: "⛈️", text: "水平線に雷雲が揺らめき、湿った海風が冒険者たちの頬を撫でる…" }
  ],
  gearheim: [
    { icon: "⚙️", text: "{spot}の頭上に張り巡らされた蒸気管が白い煙を吐き、歯車の音が響く…" },
    { icon: "🔧", text: "真鍮製の街灯が並ぶ機工路を抜け、魔導炉の唸りを聞きながら進軍した。" },
    { icon: "⚡", text: "絶縁ケーブルが青白い火花を散らす回廊の奥へと足を踏み入れる…" }
  ],
  zahar: [
    { icon: "🏜️", text: "{spot}に揺らめく陽炎の向こう、紅砂の稜線に沿って隊商の轍が続いている…" },
    { icon: "🏺", text: "オアシスの涼風で喉を潤したあと、砂塵舞う古代遺跡の方角へ歩を進めた。" },
    { icon: "☀️", text: "太陽の照りつける砂丘を越え、黒曜石の柱が覗く遺跡群へと近づく…" }
  ],
  nornheim: [
    { icon: "❄️", text: "{spot}の凍てつく吹雪の中、雪原を踏みしめる足音だけが静かに響く…" },
    { icon: "🏔️", text: "万年氷の結晶が淡く光を反射する氷壁の合間を慎重に通り抜けた。" },
    { icon: "🌬️", text: "白い吐息を弾きながら、霊峰から吹き降ろす冷気に備えて外套を締め直した。" }
  ],
  aeterna: [
    { icon: "✨", text: "{spot}の雲海の下に星光が差し込み、古代の浮遊石柱が静かに回転している…" },
    { icon: "🌟", text: "宙に漂う光の粒子をくぐり抜け、天界遺跡の回廊を踏みしめて進んだ。" },
    { icon: "🌌", text: "足元に広がる果てしない空と星環の残響が、未知なる試練の気配を告げている…" }
  ]
};

/**
 * 冒険・生活熟練度（5種）に紐づく道中探索イベント（ランク連動の記述＆プチ報酬分岐）
 */
export const ADVENTURE_EXPLORE_EVENTS = [
  {
    id: "exp_gather",
    masteryId: "gathering_excavation",
    triggerTag: "adventure:gather",
    icon: "🌿",
    weight: 1.2,
    tiers: [
      {
        minRank: 0,
        text: "{name} は道端の茂みや岩陰を調べ、使えそうな素材を探した。",
        exp: 2,
        materialChance: 0.25,
        materialQty: 1
      },
      {
        minRank: 5,
        text: "{name} は熟練の勘で岩の割れ目を見抜き、良質な素材を採取した！",
        exp: 3,
        materialChance: 0.48,
        materialQty: 1
      },
      {
        minRank: 10,
        text: "{name} は達人の眼力で隠し鉱脈を発見し、手際よく素材を回収した！",
        exp: 4,
        materialChance: 0.65,
        materialQty: 2
      }
    ]
  },
  {
    id: "exp_lockpick",
    masteryId: "lockpick_trap",
    triggerTag: "adventure:lockpick",
    icon: "🗝️",
    weight: 1.0,
    tiers: [
      {
        minRank: 0,
        text: "{name} は路傍に放置された古びた小箱の錠を慎重に外してみた。",
        exp: 2,
        goldMult: 1.0
      },
      {
        minRank: 5,
        text: "{name} は仕掛けられた簡易罠を見破り、宝箱の錠前を鮮やかに解除した！",
        exp: 3,
        goldMult: 1.6
      },
      {
        minRank: 10,
        text: "{name} は古の封印箱を音もなく開錠し、隠し財宝を手に入れた！",
        exp: 4,
        goldMult: 2.2,
        materialChance: 0.3,
        materialQty: 1
      }
    ]
  },
  {
    id: "exp_alchemy",
    masteryId: "alchemy_potion",
    triggerTag: "adventure:potion",
    icon: "🧪",
    weight: 1.0,
    tiers: [
      {
        minRank: 0,
        text: "{name} は歩きながら野草を摘み、薬瓶の配合バランスを確認した。",
        exp: 2
      },
      {
        minRank: 5,
        text: "{name} は採取した薬草をその場で精製し、旅の備蓄薬を整えた！",
        exp: 3,
        goldMult: 0.8
      },
      {
        minRank: 10,
        text: "{name} は高純度の秘薬調合に成功し、余剰の試薬を旅費に換えた！",
        exp: 4,
        goldMult: 1.4,
        materialChance: 0.2,
        materialQty: 1
      }
    ]
  },
  {
    id: "exp_appraise",
    masteryId: "appraisal_treasure",
    triggerTag: "adventure:appraise",
    icon: "🔍",
    weight: 1.0,
    tiers: [
      {
        minRank: 0,
        text: "{name} は瓦礫の中に光る遺物を拾い上げ、真贋をじっくり確かめた。",
        exp: 2,
        goldMult: 0.9
      },
      {
        minRank: 5,
        text: "{name} は見落とされていた古銭の価値を見抜き、迷わず懐へ収めた！",
        exp: 3,
        goldMult: 1.5
      },
      {
        minRank: 10,
        text: "{name} の鑑定眼が輝き、埋もれていた掘り出し物の希少品を見つけた！",
        exp: 4,
        goldMult: 2.2,
        materialChance: 0.25,
        materialQty: 1
      }
    ]
  },
  {
    id: "exp_trade",
    masteryId: "trade_negotiation",
    triggerTag: "adventure:trade",
    icon: "⚖️",
    weight: 0.9,
    tiers: [
      {
        minRank: 0,
        text: "{name} はすれ違った行商人と街道の安全や相場の話を交わした。",
        exp: 2,
        contribGain: 1
      },
      {
        minRank: 5,
        text: "{name} は旅商人に地域の最新情報を教え、お礼のチップを受け取った！",
        exp: 3,
        goldMult: 1.2,
        contribGain: 1
      },
      {
        minRank: 10,
        text: "{name} は巧みな交渉でキャラバンの物資を有利に融通し、利益を得た！",
        exp: 4,
        goldMult: 1.8,
        contribGain: 2
      }
    ]
  }
];

/**
 * 戦闘・魔法・上位複合熟練度（全16種）に紐づく道中の鍛錬フレーバー
 */
export const COMBAT_TRAINING_EVENTS = [
  {
    masteryId: "swordsmanship",
    triggerTags: ["weapon:sword"],
    icon: "⚔️",
    texts: [
      "{name} は歩きながら刃こぼれを確かめ、素振りで斬撃のキレを整えた。",
      "{name} は石ころを仮想敵に見立て、踏み込みと振り抜きの間合いを測った。"
    ]
  },
  {
    masteryId: "shield_arts",
    triggerTags: ["weapon:shield"],
    icon: "🛡️",
    texts: [
      "{name} は盾のベルトを締め直し、不意の奇襲に備えて構えを確かめた。",
      "{name} は足元の悪い道でも重心を崩さず盾を構える歩法を反復した。"
    ]
  },
  {
    masteryId: "dagger_arts",
    triggerTags: ["weapon:dagger"],
    icon: "🗡️",
    texts: [
      "{name} は指先で短剣を軽やかに回し、急所を突く瞬発力を研ぎ澄ませた。",
      "{name} は周囲の気配に合わせ、音を立てずに間合いを詰める足運びを確認した。"
    ]
  },
  {
    masteryId: "spear_arts",
    triggerTags: ["weapon:spear"],
    icon: "🔱",
    texts: [
      "{name} は長槍の穂先を風切り音ひとつ立てず突き出し、軌道を微調整した。",
      "{name} は穂先の間合いを測りながら、先制の突きを頭の中で組み立てた。"
    ]
  },
  {
    masteryId: "ranged_gun_arts",
    triggerTags: ["weapon:bow"],
    icon: "🏹",
    texts: [
      "{name} は風向きと空気の湿りを読み取り、射撃の照準感覚を整えた。",
      "{name} は遠くの岩角へ視線を合わせ、呼吸を止めて引き金の感覚を確かめた。"
    ]
  },
  {
    masteryId: "fire_magic",
    triggerTags: ["element:fire", "action:magic"],
    icon: "🔥",
    texts: [
      "{name} は指先に小さな火の粉を灯し、炎熱魔力の制御を研ぎ澄ませた。",
      "{name} は空気中の熱素を集める詠唱のリズムを静かに反芻した。"
    ]
  },
  {
    masteryId: "thunder_magic",
    triggerTags: ["element:thunder", "action:magic"],
    icon: "⚡",
    texts: [
      "{name} は掌に微かな静電気を走らせ、落雷魔術の起動速度を高めた。",
      "{name} は大気中の電位を感じ取り、次の戦いで放つ電撃の軌跡を描いた。"
    ]
  },
  {
    masteryId: "water_ice_magic",
    triggerTags: ["element:ice"],
    icon: "❄️",
    texts: [
      "{name} は大気の水分を結露させて小さな氷晶を作り、魔導の精度を確かめた。",
      "{name} は冷気魔力を静かに循環させ、詠唱の淀みを取り除いた。"
    ]
  },
  {
    masteryId: "wind_magic",
    triggerTags: ["element:wind"],
    icon: "🌪️",
    texts: [
      "{name} は周囲の風の流れを指先でなぞり、疾風術の感応を高めた。",
      "{name} は上昇気流に意識を乗せ、軽やかな詠唱と身のこなしを整えた。"
    ]
  },
  {
    masteryId: "earth_magic",
    triggerTags: ["element:earth"],
    icon: "🪨",
    texts: [
      "{name} は地面に手触りで魔力を流し、地脈の響きから周囲の地形を把握した。",
      "{name} は重力魔力の収束点を思い描き、術式の安定感を高めた。"
    ]
  },
  {
    masteryId: "holy_healing",
    triggerTags: ["element:holy"],
    icon: "✨",
    texts: [
      "{name} は淡い聖光を掌に宿して祈りを捧げ、仲間の息災を確かめた。",
      "{name} は治癒魔術の詠唱を整え、いつでも癒しの光を放てるよう備えた。"
    ]
  },
  {
    masteryId: "dark_curse",
    triggerTags: ["element:dark"],
    icon: "🌑",
    texts: [
      "{name} は影の中に潜む闇魔素を操り、呪詛の術式を静かに練り上げた。",
      "{name} は敵の弱点へ沁み込む呪印のイメージを頭に刻み込んだ。"
    ]
  },
  {
    masteryId: "magic_swordsmanship",
    triggerTags: ["action:spellblade"],
    icon: "💠",
    texts: [
      "{name} は刀身に魔力を薄く纏わせ、剣技と魔法の同調を研ぎ澄ませた。",
      "{name} は斬撃の瞬間に属性魔力を乗せる呼吸を確かめた。"
    ]
  },
  {
    masteryId: "magma_burst_arts",
    triggerTags: ["element:fire", "element:earth"],
    icon: "🌋",
    texts: [
      "{name} は灼熱と重圧の魔力を交差させ、爆裂熔岩術の共鳴を整えた。"
    ]
  },
  {
    masteryId: "storm_thunder_arts",
    triggerTags: ["element:wind", "element:thunder"],
    icon: "🌩️",
    texts: [
      "{name} は疾風と雷鳴を編み合わせる高速詠唱を繰り返し、魔導を研ぎ澄ませた。"
    ]
  },
  {
    masteryId: "heavy_artillery_arts",
    triggerTags: ["weapon:gun", "weapon:shield"],
    icon: "💥",
    texts: [
      "{name} は大盾の構えから重火器を撃ち出す姿勢を確かめ、反動制御を磨いた。"
    ]
  }
];

/**
 * 魔物遭遇直前の前兆テキスト
 */
export const ENCOUNTER_PRELUDES = [
  "👣 草むらの奥から、何者かがこちらを伺う低い唸り声が聞こえた！",
  "👀 進行方向の影が揺らめき、敵意を帯びた気配が急速に近づいてくる！",
  "⚠️ 周囲の空気が張り詰め、魔物の群れがキャラバンの前に立ち塞がった！"
];

/**
 * 特別なエリア（または対応地域）で超低確率発生する多段階連鎖イベント（全4系統）
 */
export const CHAIN_EXPLORE_EVENTS = [
  {
    id: "chain_starfall",
    name: "星空と流れ星",
    regionIds: ["aeterna", "nornheim", "zahar"],
    spotIds: ["arcadia_old_ruins"],
    triggerChance: 0.012,
    steps: [
      {
        icon: "🌌",
        text: "{name} はふと足を止め、澄み渡った夜空を見上げた…",
        tags: ["adventure:appraise"],
        exp: 3,
        allParty: false,
        continueChance: 0.72,
        endText: "雲が流れ、静かな星空のもとで心身を休めて先へ進んだ。"
      },
      {
        icon: "✨",
        text: "空一面に星屑が瞬き、息を呑むような星降る夜が広がった！",
        tags: ["adventure:appraise", "element:holy"],
        exp: 6,
        allParty: true,
        continueChance: 0.58,
        endText: "満天の星光に照らされながら、旅の感覚が研ぎ澄まされた。"
      },
      {
        icon: "🌠",
        text: "ひと筋の流れ星が近くに落ちた！ 駆け寄ると輝く星辰の秘宝が眠っていた！",
        tags: ["adventure:gather", "adventure:appraise"],
        exp: 10,
        allParty: true,
        reward: {
          minRarity: "epic",
          rarityBonusPct: 160,
          protectStoneChance: 0.5,
          goldMult: 6
        }
      }
    ]
  },
  {
    id: "chain_ancient_resonance",
    name: "古代碑文の共鳴",
    regionIds: [],
    spotIds: ["arcadia_old_ruins", "zahar_pyramid_2", "aeterna_corridor_1", "aeterna_core_2"],
    triggerChance: 0.012,
    steps: [
      {
        icon: "🪨",
        text: "{name} は遺跡の壁に刻まれた未知の古代碑文に気づき、指でなぞった…",
        tags: ["adventure:gather"],
        exp: 3,
        allParty: false,
        continueChance: 0.68,
        endText: "碑文の一部を読み解き、古代の知識に触れた。"
      },
      {
        icon: "💠",
        text: "碑文が青白く共鳴し、地面に隠されていた古代魔導陣が静かに起動した！",
        tags: ["adventure:appraise", "action:magic"],
        exp: 6,
        allParty: true,
        continueChance: 0.55,
        endText: "魔導陣から溢れた残滓魔力を浴び、一行の感応力が高まった。"
      },
      {
        icon: "🏛️",
        text: "封印されていた小宝物庫の扉が開き、古代遺物と銘の欠片が現れた！",
        tags: ["adventure:lockpick", "adventure:appraise"],
        exp: 8,
        allParty: true,
        reward: {
          minRarity: "rare",
          rarityBonusPct: 120,
          shardCount: 2,
          goldMult: 5
        }
      }
    ]
  },
  {
    id: "chain_mirage_caravan",
    name: "幻の隊商",
    regionIds: ["beluga", "gearheim", "zahar"],
    spotIds: [],
    triggerChance: 0.011,
    steps: [
      {
        icon: "🔔",
        text: "{name} の耳に、霧や陽炎の彼方から澄んだ鈴の音が届いた…",
        tags: ["adventure:trade"],
        exp: 3,
        allParty: false,
        continueChance: 0.68,
        endText: "鈴の音はやがて風にかき消え、穏やかな気配だけが残った。"
      },
      {
        icon: "🐪",
        text: "陽炎の向こうから現れた幻の旅商人と、各地の珍品について言葉を交わした！",
        tags: ["adventure:trade"],
        exp: 6,
        allParty: true,
        contribGain: 5,
        continueChance: 0.55,
        endText: "幻商人の助言を受け、街道での商機を見極める目を養った。"
      },
      {
        icon: "💎",
        text: "旅商人は笑みを浮かべ、別れ際に秘蔵の銘品と旅の支援物資を託してくれた！",
        tags: ["adventure:trade", "adventure:appraise"],
        exp: 8,
        allParty: true,
        reward: {
          minRarity: "epic",
          rarityBonusPct: 130,
          materialCount: 3,
          protectStoneChance: 0.35
        }
      }
    ]
  },
  {
    id: "chain_spirit_spring",
    name: "精霊の秘泉",
    regionIds: ["nornheim", "arcadia"],
    spotIds: [],
    triggerChance: 0.012,
    steps: [
      {
        icon: "🧚",
        text: "{name} の前を小さな光の精霊が舞い、森や雪原の奥へと誘っている…",
        tags: ["adventure:potion"],
        exp: 3,
        allParty: false,
        continueChance: 0.68,
        endText: "精霊の案内で清らかな湧き水を見つけ、喉を潤した。"
      },
      {
        icon: "💧",
        text: "光を湛えた精霊の秘泉へ辿り着き、穏やかな魔力が仲間全員を包み込んだ！",
        tags: ["adventure:potion", "element:holy"],
        exp: 6,
        allParty: true,
        continueChance: 0.55,
        endText: "澄んだ泉のほとりで英気を養い、次なる戦いに備えた。"
      },
      {
        icon: "🌟",
        text: "泉の精霊王が一行を認め、武器と技の祝福および秘宝を授けてくれた！",
        tags: ["adventure:potion", "adventure:gather", "weapon:sword", "action:magic"],
        exp: 14,
        allParty: true,
        reward: {
          minRarity: "rare",
          rarityBonusPct: 140,
          goldMult: 4
        }
      }
    ]
  }
];

/**
 * はぐれモンスター遭遇パターン（多様パターン×友好/敵対分岐、全6種）
 */
export const STRAY_MONSTER_PATTERNS = [
  {
    id: "stray_metal_slime",
    enemyId: "rare_metal_slime",
    name: "はぐれメタルスライム",
    icon: "🫧",
    regionIds: ["arcadia", "gearheim", "nornheim", "aeterna"],
    friendlyRate: 0.35,
    discoverText: "道端で白銀に光る『はぐれメタルスライム』がぴょこぴょこ跳ねているのを見つけた…",
    friendlyText: "はぐれメタルスライムは警戒を解き、身を震わせて輝きを分けてから去っていった！",
    friendlyTag: "adventure:appraise",
    friendlyExp: 14,
    friendlyGoldMult: 3,
    hostileText: "はぐれメタルスライムがギラリと身構え、突撃してきた！"
  },
  {
    id: "stray_golden_goblin",
    enemyId: "rare_golden_goblin",
    name: "はぐれ黄金ゴブリン",
    icon: "💰",
    regionIds: ["arcadia", "beluga", "zahar"],
    friendlyRate: 0.4,
    discoverText: "大きな黄金袋を引きずる『はぐれ黄金ゴブリン』が道に迷ってきょろきょろしている…",
    friendlyText: "道を教えてやると、黄金ゴブリンはお礼に小判と商談のコツを譲ってくれた！",
    friendlyTag: "adventure:trade",
    friendlyExp: 14,
    friendlyGoldMult: 5,
    hostileText: "黄金ゴブリンは宝を取られると勘違いし、金棒を振り回して襲いかかってきた！"
  },
  {
    id: "stray_crystal_wolf",
    enemyId: "rare_crystal_wolf",
    name: "はぐれ星晶狼",
    icon: "🐺",
    regionIds: ["arcadia", "nornheim", "aeterna"],
    friendlyRate: 0.45,
    discoverText: "群れからはぐれた美しい『はぐれ星晶狼』がこちらをじっと見つめている…",
    friendlyText: "星晶狼は一行の強さを認め、遠吠えとともに狩りの歩法と気迫を示して駆け去った！",
    friendlyTag: "adventure:gather",
    friendlyExp: 15,
    friendlyGoldMult: 2,
    hostileText: "星晶狼は低く唸り、鋭い牙を剥いて飛びかかってきた！"
  },
  {
    id: "stray_clockwork_mimic",
    enemyId: "rare_clockwork_mimic",
    name: "はぐれ機工ミミック",
    icon: "🧰",
    regionIds: ["beluga", "gearheim", "zahar"],
    friendlyRate: 0.3,
    discoverText: "路傍に不自然なほど精巧な『はぐれ機工ミミック』がぽつんと置かれている…",
    friendlyText: "そっと錠前を調整してやると機工ミミックはご満悦で蓋を開き、謝礼の部品を吐き出した！",
    friendlyTag: "adventure:lockpick",
    friendlyExp: 15,
    friendlyGoldMult: 4,
    hostileText: "近づいた瞬間、機工ミミックの歯車が唸り、牙の生えた蓋を鳴らして襲いかかってきた！"
  },
  {
    id: "stray_mirage_phoenix",
    enemyId: "rare_mirage_phoenix",
    name: "はぐれ陽炎の雛鳥",
    icon: "🐦‍🔥",
    regionIds: ["beluga", "zahar", "aeterna"],
    friendlyRate: 0.5,
    discoverText: "温かな火の粉を纏った『はぐれ陽炎の雛鳥』が肩の近くへ舞い降りてきた…",
    friendlyText: "雛鳥は心地よさそうにさえずり、癒やしの温もりと熟練の閃きを授けて飛び立った！",
    friendlyTag: "adventure:potion",
    friendlyExp: 16,
    friendlyGoldMult: 2,
    hostileText: "雛鳥は驚いて炎の羽を逆立て、火の粉を散らして威嚇攻撃してきた！"
  },
  {
    id: "stray_astral_spirit",
    enemyId: "rare_astral_spirit",
    name: "はぐれ星屑精霊",
    icon: "🧚",
    regionIds: ["gearheim", "nornheim", "aeterna"],
    friendlyRate: 0.5,
    discoverText: "淡く明滅する『はぐれ星屑精霊』がキャラバンの行く先にふわりと現れた…",
    friendlyText: "星屑精霊は優雅に一礼し、世界の理を映す星の輝きを一行へ授けて消えていった！",
    friendlyTag: "adventure:appraise",
    friendlyExp: 18,
    friendlyGoldMult: 3,
    hostileText: "星屑精霊は試練の光を放ち、聖なる裁きで力を試してきた！"
  }
];

/**
 * 滞在国の情景テキストを1件取得する
 * @param {string} regionId
 * @returns {{ icon: string, text: string }}
 */
export function getRegionScenery(regionId) {
  const list = REGION_SCENERY[regionId] || REGION_SCENERY.arcadia;
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * 熟練度ランクに応じた最も高いティアを返す
 * @param {Array<object>} tiers
 * @param {number} rank
 * @returns {object}
 */
export function pickTierForRank(tiers, rank) {
  let matched = tiers[0];
  for (const tier of tiers) {
    if ((rank || 0) >= (tier.minRank || 0)) {
      matched = tier;
    }
  }
  return matched;
}
