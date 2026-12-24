/**
 * 世界各地で発掘・精製できる機能改善レリック（古代秘宝：全16種）のマスターデータ
 * 設定画面の「古代秘宝」メニューから個別にON/OFF切り替え可能
 */

export const RELICS = [
  // === 時空歯車片シリーズ（各 -0.05秒 短縮・全8種ONで計 -0.40秒） ===
  {
    id: "relic_chrono_shard_1",
    name: "時空歯車片Ⅰ（王都の刻）",
    category: "speed_shard",
    tickReductionMs: 50,
    effectLabel: "行動間隔 -0.05秒",
    description: "微弱な時空魔力を帯びた歯車の欠片。戦闘・探索の基準行動間隔を0.05秒短縮する。",
    obtainHint: "アルカディア『忘れられた地下礼拝堂』初踏破"
  },
  {
    id: "relic_chrono_shard_2",
    name: "時空歯車片Ⅱ（潮風の刻）",
    category: "speed_shard",
    tickReductionMs: 50,
    effectLabel: "行動間隔 -0.05秒",
    description: "潮風関所に保管されていた古代歯車片。基準行動間隔をさらに0.05秒短縮する。",
    obtainHint: "アルカディア『潮風の国境関所』初踏破"
  },
  {
    id: "relic_chrono_shard_3",
    name: "時空歯車片Ⅲ（沈没船の刻）",
    category: "speed_shard",
    tickReductionMs: 50,
    effectLabel: "行動間隔 -0.05秒",
    description: "海底の財宝庫に沈んでいた真鍮の刻歯車。基準行動間隔を0.05秒短縮する。",
    obtainHint: "ベルーガ『沈没船の宝物庫』初踏破"
  },
  {
    id: "relic_chrono_shard_4",
    name: "時空歯車片Ⅳ（海門の刻）",
    category: "speed_shard",
    tickReductionMs: 50,
    effectLabel: "行動間隔 -0.05秒",
    description: "蒸気航路の海門を動かしていた高精度歯車片。基準行動間隔を0.05秒短縮する。",
    obtainHint: "ベルーガ『蒸気航路の海門関所』初踏破"
  },
  {
    id: "relic_chrono_shard_5",
    name: "時空歯車片Ⅴ（歯車の刻）",
    category: "speed_shard",
    tickReductionMs: 50,
    effectLabel: "行動間隔 -0.05秒",
    description: "自動人形の中枢に組み込まれていた精密歯車片。基準行動間隔を0.05秒短縮する。",
    obtainHint: "ギアヘイム『廃棄された自動人形工場』初踏破"
  },
  {
    id: "relic_chrono_shard_6",
    name: "時空歯車片Ⅵ（砂漠の刻）",
    category: "speed_shard",
    tickReductionMs: 50,
    effectLabel: "行動間隔 -0.05秒",
    description: "蜃気楼の宮殿に眠っていた黄金の時空歯車片。基準行動間隔を0.05秒短縮する。",
    obtainHint: "ザハール『蜃気楼の幻宮殿』初踏破"
  },
  {
    id: "relic_chrono_shard_7",
    name: "時空歯車片Ⅶ（氷殿の刻）",
    category: "speed_shard",
    tickReductionMs: 50,
    effectLabel: "行動間隔 -0.05秒",
    description: "凍土の英霊殿で凍らず回り続けていた白銀歯車片。基準行動間隔を0.05秒短縮する。",
    obtainHint: "ノルンヘイム『凍土の英霊殿』初踏破"
  },
  {
    id: "relic_chrono_shard_8",
    name: "時空歯車片Ⅷ（星見の刻）",
    category: "speed_shard",
    tickReductionMs: 50,
    effectLabel: "行動間隔 -0.05秒",
    description: "虚空の星見台で時を刻み続けていた終端歯車片。基準行動間隔を0.05秒短縮する。",
    obtainHint: "エテルナ『虚空の星見台』初踏破"
  },

  // === 倍速解放秘宝（中盤〜終盤の節目に配置） ===
  {
    id: "key_chrono_gear",
    name: "疾風の時空歯車",
    category: "speed_mult",
    effectLabel: "戦闘 2倍速 解放",
    description: "キャラバン全体の時の流れを加速させる完成品歯車。探索画面の2倍速ボタンを解禁する。",
    obtainHint: "ギアヘイム『暴走時計塔の最上層』または『大陸横断鉄道の鉄門』初踏破（蒼海淵の海竜洞でも低確率発掘）"
  },
  {
    id: "key_astral_chrono",
    name: "星辰の時空儀",
    category: "speed_mult",
    effectLabel: "戦闘 4倍速 解放",
    description: "星辰炉の残滓を宿す古の時空儀。探索画面の4倍速ボタンを解禁する。",
    obtainHint: "ノルンヘイム『蒼氷竜の氷窟』または『天界への氷結転移門』初踏破（暴走時計塔でも低確率発掘）"
  },

  // === 各地の機能改善レリック ===
  {
    id: "relic_swift_boots",
    name: "早歩きの星靴",
    category: "utility",
    effectLabel: "道中探索 1〜2歩化",
    description: "旅人の歩調を軽やかにする星綴りの長靴。戦闘間の道中探索（通常3〜4歩）を1〜2歩に短縮する。",
    obtainHint: "ベルーガ『蒼海淵の海竜洞』初踏破"
  },
  {
    id: "relic_caravan_compass",
    name: "商隊の星辰羅針盤",
    category: "utility",
    effectLabel: "交易相場更新 5戦周期",
    description: "好機と商機を素早く嗅ぎ分ける黄金羅針盤。交易所相場＆在庫の更新周期を10戦→5戦に短縮する。",
    obtainHint: "ザハール『太陽王の黄金墓所』初踏破"
  },
  {
    id: "relic_discovery_lens",
    name: "古代遺跡の観測鏡",
    category: "utility",
    effectLabel: "隠し発見率 +2.5%",
    description: "微かな魔力の歪みを見抜く観測レンズ。道中探索での隠しダンジョン発見率を+2.5%底上げする。",
    obtainHint: "ザハール『黒曜石の呪宝庫』初踏破"
  },
  {
    id: "key_spd_accelerator",
    name: "韋駄天の星紋時計",
    category: "utility",
    effectLabel: "SPD連動加速 解禁",
    description: "パーティ平均SPDに応じて行動間隔が対数カーブで短縮する上位機能を解禁する。",
    obtainHint: "ノルンヘイム街ランクLv.4 ご当地クラフト"
  },
  {
    id: "relic_dungeon_tactician",
    name: "迷宮踏破の作戦盤",
    category: "utility",
    effectLabel: "迷宮道中オート（ボス手動）",
    description: "手動ダンジョンの道中戦闘（通常・強敵）を自動で進行し、最奥ボス戦のみ自動で手動コマンドへ切り替える。",
    obtainHint: "ギアヘイム『廃棄された自動人形工場』初踏破（ベルーガ『沈没船の宝物庫』でも低確率発掘）"
  },
  {
    id: "key_eternal_crown",
    name: "星環踏破の証",
    category: "utility",
    effectLabel: "貢献度 ×1.5（投資除く）・極秘境発見率 ×2.0",
    description: "星環の古神を制した旅団の栄誉。戦闘・遠征・依頼で得る地域貢献度が1.5倍になり、街ランクLv.7/8で解放される『極秘境』の発見確率が2倍に高まる（投資・寄付は対象外）。",
    obtainHint: "エテルナ『星環の玉座』初踏破"
  }
];

/**
 * IDから古代秘宝定義を取得する
 * @param {string} relicId
 * @returns {object|undefined}
 */
export function getRelicById(relicId) {
  return RELICS.find((r) => r.id === relicId);
}
