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
    masteryId: "axe_arts",
    triggerTags: ["weapon:axe"],
    icon: "🪓",
    texts: [
      "{name} は重い戦斧の振り抜きを確かめ、遠心力を乗せる腰の入れ方を反復した。",
      "{name} は斧の柄を握り直し、一撃で装甲を砕く体勢を頭の中で描いた。"
    ]
  },
  {
    masteryId: "martial_arts",
    triggerTags: ["action:martial"],
    icon: "🥋",
    texts: [
      "{name} は歩きながら呼吸と重心を整え、無駄のない体捌きを繰り返し確かめた。",
      "{name} はわずかな段差を軽やかにかわし、咄嗟の回避と反撃の反応を研ぎ澄ませた。"
    ]
  },
  {
    masteryId: "bow_arts",
    triggerTags: ["weapon:bow"],
    icon: "🏹",
    texts: [
      "{name} は風向きと空気の湿りを読み取り、弓の照準感覚を整えた。",
      "{name} は矢羽根の傷みを確認し、引き絞ってから放つまでの呼吸を確かめた。"
    ]
  },
  {
    masteryId: "ranged_gun_arts",
    triggerTags: ["weapon:gun"],
    icon: "🔫",
    texts: [
      "{name} は魔導銃の銃身を丁寧に拭き上げ、魔力弾の装填リズムを整えた。",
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
 * 連鎖イベント等で付与される一時的な探索祝福バフ（数戦継続）
 */
export const EXPLORE_BLESSINGS = [
  {
    id: "blessing_starfall",
    name: "流星群の奇跡",
    icon: "🌠",
    battles: 5,
    summary: "レア度+150%・獲得G+100%",
    effects: { rarityUpPct: 150, goldGainPct: 100 }
  },
  {
    id: "blessing_aurora",
    name: "極光の加護",
    icon: "🌌",
    battles: 5,
    summary: "獲得熟練度2倍・レア度+100%",
    effects: { masteryExpMult: 2.0, rarityUpPct: 100 }
  },
  {
    id: "blessing_spirit",
    name: "精霊の祝福",
    icon: "🧚",
    battles: 5,
    summary: "獲得EXP+50%・ドロップ率+40%",
    effects: { expGainPct: 50, dropRatePct: 40 }
  },
  {
    id: "blessing_trade",
    name: "幻商の幸運",
    icon: "🐪",
    battles: 5,
    summary: "獲得G+100%・レア素材+50%",
    effects: { goldGainPct: 100, rareMaterialPct: 50 }
  },
  {
    id: "blessing_knight",
    name: "古騎士の闘志",
    icon: "⚔️",
    battles: 5,
    summary: "獲得熟練度1.6倍・獲得EXP+40%",
    effects: { masteryExpMult: 1.6, expGainPct: 40 }
  },
  {
    id: "blessing_aeterna",
    name: "星辰の啓示",
    icon: "✨",
    battles: 6,
    summary: "熟練度2倍・レア度+140%・ドロップ+35%",
    effects: { masteryExpMult: 2.0, rarityUpPct: 140, dropRatePct: 35 }
  }
];

/**
 * IDから探索祝福バフ定義を取得する
 * @param {string} blessingId
 * @returns {object|undefined}
 */
export function getExploreBlessingById(blessingId) {
  return EXPLORE_BLESSINGS.find((b) => b.id === blessingId);
}

/**
 * 1回の道中探索あたりの特別イベント全体発生率
 */
export const SPECIAL_EXPLORE_RATES = {
  chainPerExplore: 0.018, // 1道中探索あたり約1.8%（約55戦に1回）
  strayPerExplore: 0.025 // 1道中探索あたり約2.5%（約40戦に1回）
};

/**
 * 特別なエリア・国別固有で超低確率発生する多段階連鎖イベント（全10系統）
 * continueMasteryId のパーティ内最大ランクに応じて継続確率が上昇し、4段階目の大当たりや試練戦闘へ発展する
 */
export const CHAIN_EXPLORE_EVENTS = [
  {
    id: "chain_starfall",
    name: "星空と流れ星",
    regionIds: ["aeterna", "nornheim", "zahar"],
    spotIds: ["arcadia_old_ruins"],
    triggerChance: 0.012,
    continueMasteryId: "appraisal_treasure",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "🌌",
        text: "{name} はふと足を止め、澄み渡った夜空を見上げた…",
        tags: ["adventure:appraise"],
        exp: 3,
        allParty: false,
        continueChance: 0.45,
        endText: "雲が流れ、静かな星空のもとで心身を休めて先へ進んだ。"
      },
      {
        icon: "✨",
        text: "空一面に星屑が瞬き、息を呑むような星降る夜が広がった！",
        tags: ["adventure:appraise", "element:holy"],
        exp: 6,
        allParty: true,
        continueChance: 0.35,
        endText: "満天の星光に照らされながら、旅の感覚が研ぎ澄まされた。"
      },
      {
        icon: "🌠",
        text: "ひと筋の流れ星が近くに落ちた！ 駆け寄ると輝く星辰の秘宝が眠っていた！",
        tags: ["adventure:gather", "adventure:appraise"],
        exp: 10,
        allParty: true,
        continueChance: 0.14,
        continueText: "──さらに夜空一面が白銀に輝き、大流星群の予兆が満ちていく…！",
        reward: {
          minRarity: "epic",
          rarityBonusPct: 160,
          protectStoneChance: 0.5,
          goldMult: 6
        }
      },
      {
        icon: "💫",
        text: "夜空を覆う『大流星群』が降り注ぎ、星辰の遺産と奇跡の加護がキャラバンへ降り立った！",
        tags: ["adventure:gather", "adventure:appraise", "element:holy"],
        exp: 18,
        allParty: true,
        reward: {
          minRarity: "legendary",
          rarityBonusPct: 240,
          protectStoneChance: 1.0,
          goldMult: 10,
          blessingId: "blessing_starfall"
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
    continueMasteryId: "gathering_excavation",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "🪨",
        text: "{name} は遺跡の壁に刻まれた未知の古代碑文に気づき、指でなぞった…",
        tags: ["adventure:gather"],
        exp: 3,
        allParty: false,
        continueChance: 0.42,
        endText: "碑文の一部を読み解き、古代の知識に触れた。"
      },
      {
        icon: "💠",
        text: "碑文が青白く共鳴し、地面に隠されていた古代魔導陣が静かに起動した！",
        tags: ["adventure:appraise", "action:magic"],
        exp: 6,
        allParty: true,
        continueChance: 0.32,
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
    continueMasteryId: "trade_negotiation",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "🔔",
        text: "{name} の耳に、霧や陽炎の彼方から澄んだ鈴の音が届いた…",
        tags: ["adventure:trade"],
        exp: 3,
        allParty: false,
        continueChance: 0.42,
        endText: "鈴の音はやがて風にかき消え、穏やかな気配だけが残った。"
      },
      {
        icon: "🐪",
        text: "陽炎の向こうから現れた幻の旅商人と、各地の珍品について言葉を交わした！",
        tags: ["adventure:trade"],
        exp: 6,
        allParty: true,
        contribGain: 5,
        continueChance: 0.32,
        endText: "幻商人の助言を受け、街道での商機を見極める目を養った。"
      },
      {
        icon: "💎",
        text: "旅商人は笑みを浮かべ、別れ際に秘蔵の銘品と旅の支援物資、幸運の護符を託してくれた！",
        tags: ["adventure:trade", "adventure:appraise"],
        exp: 8,
        allParty: true,
        reward: {
          minRarity: "epic",
          rarityBonusPct: 130,
          materialCount: 3,
          protectStoneChance: 0.35,
          blessingId: "blessing_trade"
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
    continueMasteryId: "alchemy_potion",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "🧚",
        text: "{name} の前を小さな光の精霊が舞い、森や雪原の奥へと誘っている…",
        tags: ["adventure:potion"],
        exp: 3,
        allParty: false,
        continueChance: 0.42,
        endText: "精霊の案内で清らかな湧き水を見つけ、喉を潤した。"
      },
      {
        icon: "💧",
        text: "光を湛えた精霊の秘泉へ辿り着き、穏やかな魔力が仲間全員を包み込んだ！",
        tags: ["adventure:potion", "element:holy"],
        exp: 6,
        allParty: true,
        continueChance: 0.32,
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
          goldMult: 4,
          blessingId: "blessing_spirit"
        }
      }
    ]
  },
  // === 国別固有の連鎖イベント（全6か国） ===
  {
    id: "chain_arcadia_knight_mound",
    name: "古騎士の風見塚",
    regionIds: ["arcadia"],
    spotIds: [],
    triggerChance: 0.012,
    continueMasteryId: "appraisal_treasure",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "🗡️",
        text: "{name} は草原の小高い丘で、風化した古い騎士剣の道標を見つけた…",
        tags: ["adventure:appraise"],
        exp: 4,
        allParty: false,
        continueChance: 0.45,
        endText: "古騎士たちの旅路に思いを馳せながら先を急いだ。"
      },
      {
        icon: "🍃",
        text: "吹き抜ける緑風とともに古騎士団の鍛錬の軌跡が脳裏へ蘇り、太刀筋が研ぎ澄まされた！",
        tags: ["weapon:sword", "weapon:shield"],
        exp: 7,
        allParty: true,
        continueChance: 0.35,
        endText: "剣と盾の理を感じ取り、仲間の練度が一段と上がった。"
      },
      {
        icon: "🪙",
        text: "塚の根元に隠されていた古騎士の宝箱を発掘した！",
        tags: ["adventure:lockpick", "adventure:gather"],
        exp: 8,
        allParty: true,
        contribGain: 6,
        continueChance: 0.22,
        continueText: "──突如、風見塚から凛とした剣気が立ち昇り、古の試練が姿を現す…！",
        reward: {
          minRarity: "rare",
          rarityBonusPct: 120,
          shardCount: 1,
          goldMult: 4
        }
      },
      {
        icon: "⚔️",
        text: "剣気の中から『古騎士の幻影』が姿を現し、一行の腕前を試すべく刃を構えた！",
        tags: ["weapon:sword"],
        exp: 6,
        allParty: true,
        battleTrigger: {
          enemyId: "rare_phantom_knight",
          victoryReward: {
            minRarity: "rare",
            rarityBonusPct: 160,
            slotFilter: "main_weapon",
            masteryTags: ["weapon:sword", "weapon:shield", "weapon:spear", "weapon:dagger"],
            masteryExp: 16,
            contribGain: 8,
            blessingId: "blessing_knight"
          }
        }
      }
    ]
  },
  {
    id: "chain_beluga_shipwreck",
    name: "引き潮の沈没船",
    regionIds: ["beluga"],
    spotIds: [],
    triggerChance: 0.012,
    continueMasteryId: "lockpick_trap",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "⛵",
        text: "{name} は引き潮の海面から、古びた帆船のマストが突き出しているのを発見した…",
        tags: ["adventure:gather"],
        exp: 4,
        allParty: false,
        continueChance: 0.42,
        endText: "潮が満ち始める前に浜辺へ引き返した。"
      },
      {
        icon: "📜",
        text: "傾いた船長室へ踏み込み、塩害に耐えた航海日誌と封蝋の箱を見つけた！",
        tags: ["adventure:lockpick", "adventure:appraise"],
        exp: 6,
        allParty: true,
        continueChance: 0.32,
        endText: "航海の記録を読み解き、海上の勘を養った。"
      },
      {
        icon: "🗝️",
        text: "錆びた錠前を器用に外し、海賊の金庫からご当地素材と金貨を回収した！",
        tags: ["adventure:lockpick", "adventure:trade"],
        exp: 9,
        allParty: true,
        continueChance: 0.16,
        continueText: "──金庫の底にさらに精巧な二重底の仕掛けを見つけた！",
        reward: {
          minRarity: "rare",
          rarityBonusPct: 140,
          materialCount: 4,
          goldMult: 8
        }
      },
      {
        icon: "👑",
        text: "二重底の先に隠されていた『海賊王の秘蔵箱』を開放し、眩い秘宝を手に入れた！",
        tags: ["adventure:lockpick", "adventure:appraise"],
        exp: 14,
        allParty: true,
        reward: {
          minRarity: "epic",
          rarityBonusPct: 180,
          shardCount: 2,
          protectStoneChance: 0.45,
          goldMult: 10
        }
      }
    ]
  },
  {
    id: "chain_gearheim_clockwork",
    name: "止まったカラクリの調律",
    regionIds: ["gearheim"],
    spotIds: [],
    triggerChance: 0.012,
    continueMasteryId: "lockpick_trap",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "⚙️",
        text: "{name} は鋳造街の路地裏で、駆動を止めた古い自動人形が座り込んでいるのを見つけた…",
        tags: ["adventure:lockpick"],
        exp: 4,
        allParty: false,
        continueChance: 0.42,
        endText: "小さな部品だけ回収し、作業音の中を先へ進んだ。"
      },
      {
        icon: "🔧",
        text: "噛み合った歯車と蒸気圧を慎重に調律すると、自動人形がカチリと音を立てて再起動した！",
        tags: ["adventure:lockpick", "adventure:gather"],
        exp: 7,
        allParty: true,
        continueChance: 0.32,
        endText: "精密な機構の構造を学び、手先の器用さが磨かれた。"
      },
      {
        icon: "🔩",
        text: "感謝した自動人形が隠し格納庫を開き、銘の欠片と希少な機工素材を差し出してくれた！",
        tags: ["adventure:lockpick", "adventure:appraise"],
        exp: 10,
        allParty: true,
        continueChance: 0.16,
        continueText: "──自動人形の胸部コアが共鳴し、奥義整備コードが起動した！",
        reward: {
          shardCount: 3,
          materialCount: 4,
          goldMult: 5
        }
      },
      {
        icon: "🛠️",
        text: "封印格納区画から、工房秘蔵の試作銘品と保護石がキャラバンへ託された！",
        tags: ["adventure:lockpick", "adventure:trade"],
        exp: 14,
        allParty: true,
        reward: {
          minRarity: "epic",
          rarityBonusPct: 180,
          shardCount: 2,
          protectStoneChance: 0.4
        }
      }
    ]
  },
  {
    id: "chain_zahar_sand_ruin",
    name: "砂嵐あとの露出遺跡",
    regionIds: ["zahar"],
    spotIds: [],
    triggerChance: 0.012,
    continueMasteryId: "gathering_excavation",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "🏜️",
        text: "{name} は砂嵐が過ぎたばかりの砂丘で、埋もれていた黄金の尖塔が顔を出しているのに気づいた…",
        tags: ["adventure:gather"],
        exp: 4,
        allParty: false,
        continueChance: 0.42,
        endText: "風向きが変わる前に砂丘を降り、先へと向かった。"
      },
      {
        icon: "🕯️",
        text: "再び砂に飲まれる前に内部へ滑り込み、古代の太陽壁画を素早く解読した！",
        tags: ["adventure:gather", "adventure:appraise"],
        exp: 7,
        allParty: true,
        continueChance: 0.32,
        endText: "砂漠の古代知識に触れ、発掘の勘がさらに研ぎ澄まされた。"
      },
      {
        icon: "☀️",
        text: "太陽琥珀の祭壇が起動し、王家の秘蔵品と護りの石が姿を現した！",
        tags: ["adventure:gather", "adventure:appraise"],
        exp: 10,
        allParty: true,
        continueChance: 0.15,
        continueText: "──祭壇の奥から重厚な石扉が開き、太陽王の隠し宝物庫が現れた！",
        reward: {
          minRarity: "epic",
          rarityBonusPct: 160,
          materialCount: 3,
          protectStoneChance: 0.65
        }
      },
      {
        icon: "🏺",
        text: "砂漠の地下に眠っていた『太陽王の秘宝庫』から伝説級の遺物と保護石を掘り当てた！",
        tags: ["adventure:gather", "adventure:lockpick", "adventure:appraise"],
        exp: 16,
        allParty: true,
        reward: {
          minRarity: "epic",
          rarityBonusPct: 220,
          protectStoneChance: 1.0,
          goldMult: 9
        }
      }
    ]
  },
  {
    id: "chain_nornheim_aurora",
    name: "極光の夜",
    regionIds: ["nornheim"],
    spotIds: [],
    triggerChance: 0.012,
    continueMasteryId: "appraisal_treasure",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "❄️",
        text: "{name} が歩みを緩めた瞬間、吹雪がふっと止み、凍てつく空に淡い光の帯が揺らめき始めた…",
        tags: ["adventure:appraise"],
        exp: 4,
        allParty: false,
        continueChance: 0.45,
        endText: "儚い光の帯を見送り、白銀の雪原を踏みしめた。"
      },
      {
        icon: "🌌",
        text: "空一面に壮大な極光（オーロラ）が広がり、氷晶が星のように舞って魔力が高まっていく！",
        tags: ["element:ice", "element:holy", "action:magic"],
        exp: 10,
        allParty: true,
        continueChance: 0.35,
        endText: "極光の冷気に澄んだ魔力を感じ取り、魔法制御が向上した。"
      },
      {
        icon: "💠",
        text: "極光の真下に凍てつく星結晶が結晶化し、希少素材と極光の加護が一行へ宿った！",
        tags: ["adventure:gather", "adventure:appraise", "element:ice"],
        exp: 11,
        allParty: true,
        continueChance: 0.18,
        continueText: "──極光のカーテンから蒼氷の戦乙女幻影が舞い降り、一行へ試練を告げた！",
        reward: {
          minRarity: "epic",
          rarityBonusPct: 170,
          materialCount: 4,
          blessingId: "blessing_aurora"
        }
      },
      {
        icon: "🗡️",
        text: "氷光を纏った『極光の戦乙女幻影』が立ち塞がり、真なる力を示すよう試練を課してきた！",
        tags: ["element:ice", "action:magic"],
        exp: 8,
        allParty: true,
        battleTrigger: {
          enemyId: "rare_phantom_valkyrie",
          victoryReward: {
            minRarity: "epic",
            rarityBonusPct: 190,
            shardCount: 2,
            masteryTags: ["element:ice", "element:holy", "action:magic"],
            masteryExp: 20
          }
        }
      }
    ]
  },
  {
    id: "chain_aeterna_echo",
    name: "星辰の時空残響",
    regionIds: ["aeterna"],
    spotIds: [],
    triggerChance: 0.012,
    continueMasteryId: "appraisal_treasure",
    continueBonusPerRank: 0.008,
    steps: [
      {
        icon: "✨",
        text: "{name} の周囲に、古代人たちの記憶を映した光の粒子が静かに浮かび上がった…",
        tags: ["adventure:appraise"],
        exp: 5,
        allParty: false,
        continueChance: 0.45,
        endText: "淡い残響が雲海へ溶けて消えた。"
      },
      {
        icon: "🔭",
        text: "光の粒子が空中に巨大な星図を描き、失われた技と理の記憶が全員の脳裏へ流れ込んだ！",
        tags: ["element:holy", "element:dark", "action:magic", "weapon:sword"],
        exp: 12,
        allParty: true,
        continueChance: 0.35,
        endText: "古代星図の片鱗を読み解き、一行の技量が研ぎ澄まされた。"
      },
      {
        icon: "🌟",
        text: "残響が収束し、古代文明の遺産と星辰の啓示が一行のもとへ実体化した！",
        tags: ["adventure:appraise", "adventure:gather"],
        exp: 14,
        allParty: true,
        continueChance: 0.18,
        continueText: "──星図の中心から古代の守護記憶が具現化し、最後の試練が幕を開けた！",
        reward: {
          minRarity: "epic",
          rarityBonusPct: 200,
          protectStoneChance: 0.6,
          shardCount: 2,
          blessingId: "blessing_aeterna"
        }
      },
      {
        icon: "☄️",
        text: "『星環の古代裁定者』が光の翼を広げ、終着点の旅人に相応しいか最終試練を挑んできた！",
        tags: ["element:holy", "element:dark"],
        exp: 10,
        allParty: true,
        battleTrigger: {
          enemyId: "rare_astral_arbiter",
          victoryReward: {
            minRarity: "legendary",
            rarityBonusPct: 240,
            protectStoneChance: 1.0,
            masteryTags: ["adventure:appraise", "adventure:gather", "element:holy", "element:dark"],
            masteryExp: 22
          }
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
