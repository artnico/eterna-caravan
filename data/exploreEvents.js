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
