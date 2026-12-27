/**
 * 手動ダンジョン探索エンジン
 * ノード分岐進行（5ステップ前後＋最奥ボス）、HP/MP引き継ぎ、ポーション管理、初踏破報酬＆新国解放を担当
 */

import {
  getRegionById,
  getSpotById,
  supportsSecretDepth,
  SECRET_DEPTH_CONFIG,
  getSecretDepthMultipliers
} from "../../data/regions.js";
import { getEnemyById } from "../../data/enemies.js";
import { AFFIXES, RARITY_META, getMaterialById } from "../../data/items.js";
import {
  getMasteryById,
  getMasteryRank,
  computeMasteryPassiveValue
} from "../../data/masteries.js";
import {
  DUNGEON_GIMMICK_CHALLENGES,
  getDungeonRareGatherEntry,
  getRequiredGimmickRank
} from "../../data/dungeonEvents.js";
import {
  calculateCharacterStats,
  getCaravanBonuses,
  getSelectedSecretDepth,
  advanceSecretRealmDepth,
  appendBattleLog,
  saveState,
  recordItemDiscovered,
  recordMaterialDiscovered,
  recordStatIncrement
} from "../state.js";
import { processActionTags, processPartyActionTags } from "./growthEngine.js";
import { createEquipmentInstance, rollEquipmentDrop } from "./lootEngine.js";
import { addRegionContrib } from "./questEngine.js";

/**
 * 配列をシャッフルしたコピーを返す
 * @param {Array} arr
 * @returns {Array}
 */
function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export class DungeonEngine {
  /**
   * @param {object} state
   * @param {import("./battleEngine.js").BattleEngine} battleEngine
   * @param {Function} onUpdate
   */
  constructor(state, battleEngine, onUpdate) {
    this.state = state;
    this.battleEngine = battleEngine;
    this.onUpdate = onUpdate;

    this.active = false;
    this.phase = "idle"; // idle | choosing_node | in_battle | cleared | failed
    this.region = null;
    this.spot = null;
    this.secretDepth = 0;
    this.currentStep = 1;
    this.totalSteps = 5;
    this.potions = 3;
    this.partyResources = {}; // { [charId]: { hp, maxHp, mp, maxMp } }
    this.nodeChoices = [];
    this.lastEventText = "";
    this.runSummary = {
      gainedGold: 0,
      gainedItems: 0,
      bonusNotes: [],
      firstClearMessages: [],
      unlockedRegionId: null,
      unlockedRegionName: null
    };
  }

  /**
   * 最新のstate参照に同期する（初期化後など）
   * @param {object} newState
   */
  reset(newState) {
    this.state = newState;
    this.active = false;
    this.phase = "idle";
    this.region = null;
    this.spot = null;
    this.nodeChoices = [];
    this.lastEventText = "";
    this._emit();
  }

  /**
   * 指定したダンジョン・関所へ突入する
   * @param {string} regionId
   * @param {string} spotId
   */
  enterDungeon(regionId, spotId, depthOverride = null) {
    const region = getRegionById(regionId);
    const spot = getSpotById(spotId);
    if (!region || !spot) return;

    // 新発見通知バッジを既読にする
    if (Array.isArray(this.state.newUnlockedSpots)) {
      this.state.newUnlockedSpots = this.state.newUnlockedSpots.filter((id) => id !== spotId);
    }

    // 自動周回を一時停止し、手動探索開始
    this.battleEngine.stop();

    this.active = true;
    this.phase = "choosing_node";
    this.region = region;
    this.spot = spot;
    this.secretDepth = supportsSecretDepth(spot)
      ? depthOverride !== null
        ? Math.max(0, Math.min(SECRET_DEPTH_CONFIG.maxDepth, Number(depthOverride) || 0))
        : getSelectedSecretDepth(this.state, spot.id)
      : 0;
    this.currentStep = 1;
    this.totalSteps = spot.steps || 5;
    const expLoreDef = getMasteryById("expedition_lore");
    const maxExpLoreRank = getMasteryRank(this.state, null, "expedition_lore");
    const extraPotions =
      (expLoreDef
        ? computeMasteryPassiveValue(expLoreDef, "dungeon_potion_bonus", maxExpLoreRank)
        : 0) + (getCaravanBonuses(this.state).dungeonPotionBonus || 0);
    this.potions = 3 + extraPotions;
    const depthLabel = this.secretDepth > 0 ? `［覚醒深度 ${this.secretDepth}］` : "";
    this.lastEventText = `『${spot.name}』${depthLabel}へ足を踏み入れた！（探索中はHP/MPを引き継ぎます）`;
    this.runSummary = {
      gainedGold: 0,
      gainedItems: 0,
      bonusNotes: [],
      firstClearMessages: [],
      unlockedRegionId: null,
      unlockedRegionName: null
    };

    // 探索開始時はHP/MP全快でリソースマップを作成
    this.partyResources = {};
    for (const char of this.state.party) {
      const stats = calculateCharacterStats(char);
      this.partyResources[char.id] = {
        hp: stats.HP,
        maxHp: stats.HP,
        mp: stats.MP,
        maxMp: stats.MP
      };
    }

    appendBattleLog(
      this.state,
      `=== ダンジョン探索開始：${spot.name}${depthLabel}（全${this.totalSteps}ステップ） ===`,
      "discovery"
    );
    this._generateNodeChoices();
    saveState(this.state);
    this._emit();
  }

  /**
   * パーティ内の指定熟練度ID群における最大ランクを返す
   * @param {Array<string>} masteryIds
   * @returns {number}
   */
  _getPartyMaxMasteryRank(masteryIds) {
    const party = this.state.party || [];
    if (party.length === 0 || !Array.isArray(masteryIds) || masteryIds.length === 0) return 0;
    let best = 0;
    for (const mId of masteryIds) {
      const sharedRank = getMasteryRank(this.state, null, mId);
      if (sharedRank > best) best = sharedRank;
      for (const c of party) {
        const rank = getMasteryRank(this.state, c, mId);
        if (rank > best) best = rank;
      }
    }
    return best;
  }

  /**
   * アフィックス欠片をランダムに付与し、表示テキストを返す
   * @param {number} count
   * @returns {string}
   */
  _grantRandomAffixShard(count = 1) {
    if (!Array.isArray(AFFIXES) || AFFIXES.length === 0) return "";
    if (!this.state.inventory) {
      this.state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!this.state.inventory.affixShards) {
      this.state.inventory.affixShards = {};
    }
    const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
    this.state.inventory.affixShards[af.id] =
      (this.state.inventory.affixShards[af.id] || 0) + count;
    return `💠${af.name}の欠片×${count}`;
  }

  /**
   * 地域のダンジョン限定レア素材を付与し、表示テキストを返す
   * @param {number} [qty=1]
   * @returns {string}
   */
  _grantDungeonRareMaterial(qty = 1) {
    const entry = getDungeonRareGatherEntry(this.region?.id);
    if (!entry) return "";
    if (!this.state.inventory) {
      this.state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!this.state.inventory.materials) {
      this.state.inventory.materials = {};
    }
    this.state.inventory.materials[entry.materialId] =
      (this.state.inventory.materials[entry.materialId] || 0) + qty;
    recordMaterialDiscovered(this.state, entry.materialId);
    const mat = getMaterialById(entry.materialId);
    return `💎${mat ? mat.name : entry.materialId}×${qty}`;
  }

  /**
   * 星護の保護石を1個付与し、表示テキストを返す
   * @returns {string}
   */
  _grantProtectStone() {
    if (!this.state.inventory) {
      this.state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!this.state.inventory.materials) {
      this.state.inventory.materials = {};
    }
    this.state.inventory.materials.mat_protect_stone =
      (this.state.inventory.materials.mat_protect_stone || 0) + 1;
    return "🛡星護の保護石×1";
  }

  /**
   * 踏破サマリーのボーナス一覧へ記録する
   * @param {string} note
   */
  _recordBonusNote(note) {
    if (!note) return;
    if (!Array.isArray(this.runSummary.bonusNotes)) {
      this.runSummary.bonusNotes = [];
    }
    this.runSummary.bonusNotes.push(note);
  }

  /**
   * 現在ステップの分岐ノード候補を生成する（全8種＋最奥ボス）
   */
  _generateNodeChoices() {
    if (this.currentStep >= this.totalSteps) {
      const boss = getEnemyById(this.spot?.boss_id);
      this.nodeChoices = [
        {
          id: "node_boss",
          type: "boss",
          title: `👑 最奥ボス：${boss ? boss.name : "強大な守護者"}`,
          description: "大技の予兆が見えたら『超電導ブレイク』または『防御・回復』で対処しよう！",
          riskLabel: `推奨 Lv.${this.spot?.recommended_lv || 7}`
        }
      ];
      return;
    }

    const recLv = this.spot?.recommended_lv || 6;
    const isMidOrLater = this.currentStep >= Math.max(2, Math.floor(this.totalSteps / 2));

    // 採取ノード説明（限定レア素材＆必要ランク表示）
    const rareGather = getDungeonRareGatherEntry(this.region?.id);
    const rareMatDef = rareGather ? getMaterialById(rareGather.materialId) : null;
    const gatherRank = this._getPartyMaxMasteryRank(["gathering_excavation"]);
    const gatherDesc =
      rareGather && rareMatDef
        ? `地域素材を採取。採集学R${rareGather.minRank}以上で限定『${rareMatDef.name}』（現在R${gatherRank}${
            gatherRank >= rareGather.minRank ? " ✓" : ""
          }）`
        : "地域の希少な素材を採取し、採集熟練度を鍛える。";

    // 仕掛けノード抽選（全8種）
    const gimmick =
      DUNGEON_GIMMICK_CHALLENGES[Math.floor(Math.random() * DUNGEON_GIMMICK_CHALLENGES.length)];
    const reqRank = getRequiredGimmickRank(recLv, gimmick.rankOffset || 0);
    const curGimmickRank = this._getPartyMaxMasteryRank(gimmick.masteryIds);
    const gimmickMet = curGimmickRank >= reqRank;
    const gimmickDesc = `条件：${gimmick.masteryLabel} R${reqRank}（現在R${curGimmickRank} ${
      gimmickMet ? "✓達成" : "未達"
    }）成功で大量G＆装備/欠片/限定素材`;

    const battleCandidates = [
      {
        id: "node_battle",
        type: "battle",
        title: "⚔️ 魔物の群れ",
        description: "この階層の魔物と戦う。経験値と装備ドロップを狙える。",
        riskLabel: "通常戦闘"
      },
      {
        id: "node_elite",
        type: "elite",
        title: "💀 強敵の気配",
        description: "手強い魔物と戦う。撃破でレア装備・欠片・限定素材・保護石チャンス！",
        riskLabel: "強敵・高報酬"
      }
    ];

    const nonBattleCandidates = [
      {
        id: "node_gather",
        type: "gather",
        title: "⛏️ 光る採掘・採取ポイント",
        description: gatherDesc,
        riskLabel: "限定素材・採集"
      },
      {
        id: "node_gimmick",
        type: "gimmick",
        title: `${gimmick.icon} ${gimmick.title}`,
        description: gimmickDesc,
        riskLabel: gimmickMet ? "突破確定" : "仕掛け",
        gimmick,
        reqRank
      },
      {
        id: "node_treasure",
        type: "treasure",
        title: "🧰 古びた宝箱",
        description: "推奨Lv相応のゴールドと装備。罠解除成功で欠片や限定素材チャンス！",
        riskLabel: "罠解除/トレハン"
      },
      {
        id: "node_spring",
        type: "spring",
        title: "💧 澄んだ休息の泉",
        description: "パーティ全員のHPとMPを50%回復する安全な場所。",
        riskLabel: "回復"
      },
      {
        id: "node_peddler",
        type: "peddler",
        title: "🐪 迷宮の旅商人",
        description: "ポーション+1＆全員HP/MP25%回復。交易術が高いとお土産が豪華になる！",
        riskLabel: "補給・交易"
      }
    ];

    if (Math.random() < (isMidOrLater ? 0.34 : 0.2)) {
      nonBattleCandidates.push({
        id: "node_vault",
        type: "vault",
        title: "👑 鍵付き秘宝庫",
        description: "レア以上確定装備・アフィックス欠片1〜2・保護石25%の超豪華宝物庫！",
        riskLabel: "秘宝・高価値"
      });
    }

    const battlePool = shuffle(battleCandidates);
    const nonBattlePool = shuffle(nonBattleCandidates);

    // 必ず戦闘系と非戦闘系が混ざる3択を構成（中盤以降は40%で戦闘2択・強敵出現率UP）
    let picked;
    if (isMidOrLater && Math.random() < 0.4) {
      picked = [battlePool[0], battlePool[1], nonBattlePool[0]];
    } else {
      picked = [battlePool[0], nonBattlePool[0], nonBattlePool[1]];
    }
    this.nodeChoices = shuffle(picked);
  }

  /**
   * 分岐ノードを選択してイベントを解決する
   * @param {number} choiceIndex
   */
  selectNode(choiceIndex) {
    if (!this.active || this.phase !== "choosing_node") return;
    const node = this.nodeChoices[choiceIndex];
    if (!node) return;

    if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
      this._startNodeBattle(node.type);
      return;
    }

    const recLv = this.spot?.recommended_lv || 6;
    const spotRarityBonus = this.spot?.rarity_bonus_pct || 20;

    if (node.type === "spring") {
      for (const char of this.state.party) {
        const res = this.partyResources[char.id];
        if (!res) continue;
        res.hp = Math.min(res.maxHp, res.hp + Math.round(res.maxHp * 0.5));
        res.mp = Math.min(res.maxMp, res.mp + Math.round(res.maxMp * 0.5));
      }
      processPartyActionTags(this.state, this.state.party || [], ["adventure:explore"], 1);
      this.lastEventText = "💧 休息の泉で喉を潤し、全員のHP/MPが50%回復した！";
      appendBattleLog(this.state, this.lastEventText, "heal");
    } else if (node.type === "gather") {
      const matPool =
        this.region?.gather_materials && this.region.gather_materials.length > 0
          ? this.region.gather_materials
          : ["mat_ancient_shard", "mat_wind_feather"];
      const matId = matPool[Math.floor(Math.random() * matPool.length)];
      const qty = Math.random() < 0.35 ? 2 : 1;
      this.state.inventory.materials[matId] = (this.state.inventory.materials[matId] || 0) + qty;
      recordMaterialDiscovered(this.state, matId);
      const mat = getMaterialById(matId);
      const foundParts = [`${mat ? mat.name : matId}×${qty}`];

      const rareGather = getDungeonRareGatherEntry(this.region?.id);
      const gatherRank = this._getPartyMaxMasteryRank(["gathering_excavation"]);
      if (rareGather && gatherRank >= rareGather.minRank) {
        const rareChance = Math.min(
          rareGather.maxChance,
          rareGather.baseChance + (gatherRank - rareGather.minRank) * rareGather.bonusPerRank
        );
        if (Math.random() < rareChance) {
          const rareQty = gatherRank >= rareGather.minRank + 6 && Math.random() < 0.25 ? 2 : 1;
          const rareNote = this._grantDungeonRareMaterial(rareQty);
          if (rareNote) {
            foundParts.push(rareNote);
            this._recordBonusNote(`採取限定：${rareNote}`);
          }
        }
      }

      processPartyActionTags(this.state, this.state.party || [], ["adventure:gather"], 2);
      this.lastEventText = `⛏️ 採掘ポイントから【${foundParts.join(" / ")}】を採取した！`;
      appendBattleLog(this.state, this.lastEventText, "loot");
    } else if (node.type === "treasure") {
      const maxLockpickRank = Math.max(1, this._getPartyMaxMasteryRank(["lockpick_trap"]));
      const maxAppraiseRank = this._getPartyMaxMasteryRank(["appraisal_treasure"]);
      const maxLuk = Math.max(
        10,
        ...this.state.party.map((c) => calculateCharacterStats(c).LUK || 10)
      );
      const trapAvoidChance = Math.min(0.95, 0.55 + maxLockpickRank * 0.04 + maxLuk * 0.002);
      const goldFound = Math.round((25 + recLv * 14) * (0.85 + Math.random() * 0.4));
      this.state.gold += goldFound;
      this.runSummary.gainedGold += goldFound;

      const dropped = rollEquipmentDrop(this.region?.id || "arcadia", recLv, {
        rarityBonusPct: spotRarityBonus + 35,
        guaranteeMinRarity: "magic"
      });
      if (dropped) {
        this.state.inventory.equipment.push(dropped);
        this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
        this.runSummary.gainedItems += 1;
      }

      if (Math.random() < trapAvoidChance) {
        const extras = [];
        const extraChance = Math.min(0.65, 0.25 + maxAppraiseRank * 0.015);
        if (Math.random() < extraChance) {
          const note =
            Math.random() < 0.55
              ? this._grantRandomAffixShard(1)
              : this._grantDungeonRareMaterial(1);
          if (note) {
            extras.push(note);
            this._recordBonusNote(`宝箱ボーナス：${note}`);
          }
        }
        processPartyActionTags(
          this.state,
          this.state.party || [],
          ["adventure:lockpick", "adventure:appraise"],
          2
        );
        const extraStr = extras.length > 0 ? `＋${extras.join("・")}` : "";
        this.lastEventText = `🧰 宝箱の罠を解除！ ${goldFound} G と${
          dropped ? `『${dropped.name}』` : "お宝"
        }${extraStr}を手に入れた！`;
        appendBattleLog(this.state, this.lastEventText, "loot");
      } else {
        for (const char of this.state.party) {
          const res = this.partyResources[char.id];
          if (res) {
            res.hp = Math.max(1, res.hp - Math.round(res.maxHp * 0.12));
          }
        }
        processPartyActionTags(
          this.state,
          this.state.party || [],
          ["adventure:lockpick", "action:trap_hit"],
          2
        );
        this.lastEventText = `🧰 宝箱の毒針に少し掠めたが（HP-12%）、${goldFound} G と${
          dropped ? `『${dropped.name}』` : "お宝"
        }を回収した！`;
        appendBattleLog(this.state, this.lastEventText, "enemy");
      }
    } else if (node.type === "vault") {
      const maxLockpickRank = Math.max(1, this._getPartyMaxMasteryRank(["lockpick_trap"]));
      const maxLuk = Math.max(
        10,
        ...this.state.party.map((c) => calculateCharacterStats(c).LUK || 10)
      );
      const trapAvoidChance = Math.min(0.95, 0.5 + maxLockpickRank * 0.04 + maxLuk * 0.002);
      const trapHit = Math.random() >= trapAvoidChance;
      if (trapHit) {
        for (const char of this.state.party) {
          const res = this.partyResources[char.id];
          if (res) {
            res.hp = Math.max(1, res.hp - Math.round(res.maxHp * 0.15));
          }
        }
      }

      const goldFound = Math.round(45 + recLv * 22);
      this.state.gold += goldFound;
      this.runSummary.gainedGold += goldFound;
      const notes = [`+${goldFound} G`];

      const dropped = rollEquipmentDrop(this.region?.id || "arcadia", recLv, {
        rarityBonusPct: spotRarityBonus + 90,
        guaranteeMinRarity: "rare"
      });
      if (dropped) {
        this.state.inventory.equipment.push(dropped);
        this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
        this.runSummary.gainedItems += 1;
        const rLabel = RARITY_META[dropped.rarity]?.label || dropped.rarity;
        notes.push(`${rLabel}『${dropped.name}』`);
      }

      const shardQty = Math.random() < 0.45 ? 2 : 1;
      const shardNote = this._grantRandomAffixShard(shardQty);
      if (shardNote) notes.push(shardNote);

      if (Math.random() < 0.25) {
        const stoneNote = this._grantProtectStone();
        if (stoneNote) notes.push(stoneNote);
      }

      this._recordBonusNote(`秘宝庫：${notes.join(" / ")}`);
      const tags = trapHit
        ? ["adventure:lockpick", "adventure:appraise", "action:trap_hit"]
        : ["adventure:lockpick", "adventure:appraise"];
      processPartyActionTags(this.state, this.state.party || [], tags, 2);
      this.lastEventText = `👑 鍵付き秘宝庫を開放！${
        trapHit ? "（罠被弾HP-15%）" : ""
      } ${notes.join(" / ")} を獲得した！`;
      appendBattleLog(this.state, this.lastEventText, "special");
    } else if (node.type === "peddler") {
      this.potions += 1;
      for (const char of this.state.party) {
        const res = this.partyResources[char.id];
        if (!res) continue;
        res.hp = Math.min(res.maxHp, res.hp + Math.round(res.maxHp * 0.25));
        res.mp = Math.min(res.maxMp, res.mp + Math.round(res.maxMp * 0.25));
      }
      const gifts = ["ポーション+1", "全員HP/MP+25%"];
      const matPool =
        this.region?.gather_materials && this.region.gather_materials.length > 0
          ? this.region.gather_materials
          : ["mat_ancient_shard"];
      const matId = matPool[Math.floor(Math.random() * matPool.length)];
      const tradeRank = this._getPartyMaxMasteryRank(["trade_negotiation"]);
      const matQty = tradeRank >= 4 && Math.random() < 0.5 ? 2 : 1;
      this.state.inventory.materials[matId] = (this.state.inventory.materials[matId] || 0) + matQty;
      const mat = getMaterialById(matId);
      gifts.push(`${mat ? mat.name : matId}×${matQty}`);

      if (tradeRank >= 5 && Math.random() < 0.35) {
        const bonusNote =
          Math.random() < 0.55
            ? this._grantRandomAffixShard(1)
            : this._grantDungeonRareMaterial(1);
        if (bonusNote) {
          gifts.push(bonusNote);
          this._recordBonusNote(`旅商人の贈物：${bonusNote}`);
        }
      }
      processPartyActionTags(this.state, this.state.party || [], ["adventure:trade"], 2);
      this.lastEventText = `🐪 迷宮の旅商人から支援を受けた！（${gifts.join(" / ")}）`;
      appendBattleLog(this.state, this.lastEventText, "loot");
    } else if (node.type === "gimmick") {
      const gimmick = node.gimmick || DUNGEON_GIMMICK_CHALLENGES[0];
      const reqRank = node.reqRank || getRequiredGimmickRank(recLv, gimmick.rankOffset || 0);
      const curRank = this._getPartyMaxMasteryRank(gimmick.masteryIds);
      if (curRank >= reqRank) {
        const bonusGold = Math.round((25 + recLv * 18) * (0.9 + Math.random() * 0.25));
        this.state.gold += bonusGold;
        this.runSummary.gainedGold += bonusGold;
        const notes = [`+${bonusGold} G`];

        if (Math.random() < 0.5) {
          const dropped = rollEquipmentDrop(this.region?.id || "arcadia", recLv, {
            rarityBonusPct: spotRarityBonus + 55,
            guaranteeMinRarity: "rare"
          });
          if (dropped) {
            this.state.inventory.equipment.push(dropped);
            this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
            this.runSummary.gainedItems += 1;
            const rLabel = RARITY_META[dropped.rarity]?.label || dropped.rarity;
            notes.push(`${rLabel}『${dropped.name}』`);
          }
        } else {
          const shardQty = Math.random() < 0.4 ? 2 : 1;
          const shardNote = this._grantRandomAffixShard(shardQty);
          if (shardNote) notes.push(shardNote);
        }

        if (Math.random() < 0.35) {
          const rareNote = this._grantDungeonRareMaterial(1);
          if (rareNote) notes.push(rareNote);
        }

        this._recordBonusNote(`仕掛け突破：${notes.join(" / ")}`);
        if (this.region?.id) {
    const contribRegionId = this.region?.is_caravan_region
      ? this.state.currentRegionId || "arcadia"
      : this.region.id;
    addRegionContrib(this.state, contribRegionId, 3);
        }
        processPartyActionTags(
          this.state,
          this.state.party || [],
          gimmick.rewardTags || ["adventure:explore"],
          2
        );
        this.lastEventText = `${gimmick.icon} ${gimmick.successText}（${notes.join(" / ")}）`;
        appendBattleLog(this.state, this.lastEventText, "loot");
      } else {
        for (const char of this.state.party) {
          const res = this.partyResources[char.id];
          if (res) {
            res.hp = Math.max(1, res.hp - Math.round(res.maxHp * 0.1));
          }
        }
        processPartyActionTags(
          this.state,
          this.state.party || [],
          ["adventure:explore", "action:trap_hit"],
          2
        );
        this.lastEventText = `${gimmick.icon} ${gimmick.failText}`;
        appendBattleLog(this.state, this.lastEventText, "system");
      }
    }

    this.currentStep += 1;
    this._generateNodeChoices();
    saveState(this.state);
    this._emit();
  }

  /**
   * 探索画面でポーションを使用し、指定キャラ（または全員中最も減っているキャラ）を回復する
   * @param {string|null} [targetCharId=null]
   */
  useFieldPotion(targetCharId = null) {
    if (!this.active || this.phase !== "choosing_node" || this.potions <= 0) return;

    let targetId = targetCharId;
    if (!targetId) {
      let lowestRatio = 2;
      for (const char of this.state.party) {
        const res = this.partyResources[char.id];
        if (!res) continue;
        const ratio = res.hp / res.maxHp;
        if (ratio < lowestRatio) {
          lowestRatio = ratio;
          targetId = char.id;
        }
      }
    }

    const res = targetId ? this.partyResources[targetId] : null;
    const char = this.state.party.find((c) => c.id === targetId);
    if (!res || !char || res.hp >= res.maxHp) return;

    this.potions -= 1;
    const healAmt = Math.round(res.maxHp * 0.5);
    res.hp = Math.min(res.maxHp, res.hp + healAmt);
    processActionTags(this.state, char, ["adventure:potion"], 1);
    this.lastEventText = `ポーション使用：${char.name} のHPが ${healAmt} 回復した（残ポーション:${this.potions}）`;
    appendBattleLog(this.state, this.lastEventText, "heal");
    this._emit();
  }

  /**
   * 戦闘ノード（通常 / 強敵 / ボス）を開始する
   * @param {"battle"|"elite"|"boss"} nodeType
   */
  _startNodeBattle(nodeType) {
    this.phase = "in_battle";
    let enemyId = null;

    if (nodeType === "boss") {
      enemyId = this.spot?.boss_id || "boss_chapel_warden";
    } else {
      const pool = this.spot?.enemy_pool || [];
      if (pool.length > 0) {
        const total = pool.reduce((s, e) => s + (e.weight || 1), 0);
        let roll = Math.random() * total;
        for (const e of pool) {
          roll -= e.weight || 1;
          if (roll <= 0) {
            enemyId = e.enemy_id;
            break;
          }
        }
        if (!enemyId) enemyId = pool[0].enemy_id;
      } else {
        enemyId = "ruin_golem";
      }
    }

    const potionsRef = { count: this.potions };

    this.battleEngine.startDungeonBattle({
      enemyId,
      isElite: nodeType === "elite",
      isBoss: nodeType === "boss",
      spot: this.spot,
      secretDepth: this.secretDepth,
      partyResources: this.partyResources,
      potionsRef,
      onComplete: (result) => {
        this.potions = potionsRef.count;
        this._handleDungeonBattleComplete(nodeType, result);
      }
    });

    this._emit();
  }

  /**
   * ダンジョン内戦闘の終了コールバックを処理する
   * @param {string} nodeType
   * @param {{ outcome: "victory"|"defeat", alliesState: Array, gainedGold: number, droppedCount: number }} result
   */
  _handleDungeonBattleComplete(nodeType, result) {
    // 残HP/MPを引き継ぎ保存（野営キッチン稼働時は戦闘後HP/MP追加回復）
    const kitchenHealPct =
      result.outcome === "victory" ? getCaravanBonuses(this.state).postBattleHealPct || 0 : 0;
    for (const ally of result.alliesState || []) {
      const baseHp = Math.max(1, ally.hp);
      const bonusHp = kitchenHealPct > 0 ? Math.round((ally.maxHp * kitchenHealPct) / 100) : 0;
      const bonusMp = kitchenHealPct > 0 ? Math.round((ally.maxMp * kitchenHealPct) / 100) : 0;
      this.partyResources[ally.id] = {
        hp: Math.min(ally.maxHp, baseHp + bonusHp),
        maxHp: ally.maxHp,
        mp: Math.min(ally.maxMp, ally.mp + bonusMp),
        maxMp: ally.maxMp
      };
    }

    this.runSummary.gainedGold += result.gainedGold || 0;
    this.runSummary.gainedItems += result.droppedCount || 0;

    if (result.outcome === "defeat") {
      this.phase = "failed";
      this.lastEventText =
        "探索中に力尽きて街へ撤退した……（装備や獲得した素材のロストはありません）";
      saveState(this.state);
      this._emit();
      return;
    }

    if (nodeType === "boss") {
      this._completeDungeon();
      return;
    }

    if (nodeType === "elite") {
      const recLv = this.spot?.recommended_lv || 6;
      const eliteNotes = [];
      if (Math.random() < 0.55) {
        const dropped = rollEquipmentDrop(this.region?.id || "arcadia", recLv, {
          rarityBonusPct: (this.spot?.rarity_bonus_pct || 20) + 60,
          guaranteeMinRarity: "rare"
        });
        if (dropped) {
          this.state.inventory.equipment.push(dropped);
          this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
          this.runSummary.gainedItems += 1;
          const rLabel = RARITY_META[dropped.rarity]?.label || dropped.rarity;
          eliteNotes.push(`${rLabel}『${dropped.name}』`);
        }
      } else {
        const shardQty = Math.random() < 0.45 ? 2 : 1;
        const shardNote = this._grantRandomAffixShard(shardQty);
        if (shardNote) eliteNotes.push(shardNote);
      }
      if (Math.random() < 0.3) {
        const rareNote = this._grantDungeonRareMaterial(1);
        if (rareNote) eliteNotes.push(rareNote);
      }
      if (Math.random() < 0.15) {
        const stoneNote = this._grantProtectStone();
        if (stoneNote) eliteNotes.push(stoneNote);
      }
      if (eliteNotes.length > 0) {
        const msg = `💀【強敵撃破ボーナス】${eliteNotes.join(" / ")} を獲得した！`;
        appendBattleLog(this.state, msg, "special");
        this._recordBonusNote(`強敵撃破：${eliteNotes.join(" / ")}`);
      }
      if (this.region?.id) {
        const contribRegionId = this.region?.is_caravan_region
          ? this.state.currentRegionId || "arcadia"
          : this.region.id;
        addRegionContrib(this.state, contribRegionId, 5);
      }
    }

    this.currentStep += 1;
    this.phase = "choosing_node";
    this.lastEventText = "戦闘に勝利！次の分岐ルートを選ぼう。";
    this._generateNodeChoices();
    saveState(this.state);
    this._emit();
  }

  /**
   * ダンジョン最奥ボス撃破時の踏破クリア＆初踏破ボーナス＆新国解放処理
   */
  _completeDungeon() {
    this.phase = "cleared";
    const spot = this.spot;
    const recLv = spot?.recommended_lv || 6;
    const isHidden = spot?.type === "hidden_dungeon";
    processPartyActionTags(
      this.state,
      this.state.party || [],
      ["adventure:dungeon", "adventure:explore"],
      3
    );
    if (this.secretDepth > 0) {
      processActionTags(
        this.state,
        this.state.party?.[0] || null,
        ["adventure:secret_depth"],
        this.secretDepth * 2,
        { onlyShared: true }
      );
    }
    const firstTime = !(this.state.clearedDungeons || []).includes(spot.id);
    const contribGain = firstTime ? (isHidden ? 55 : 40) : isHidden ? 30 : 20;
    recordStatIncrement(this.state, "totalDungeonsCleared", 1);
    if (this.region?.id) {
      const contribRegionId = this.region?.is_caravan_region
        ? this.state.currentRegionId || "arcadia"
        : this.region.id;
      addRegionContrib(this.state, contribRegionId, contribGain);
      this._recordBonusNote(`地域貢献度：+${contribGain}`);
    }

    if (firstTime) {
      if (!Array.isArray(this.state.clearedDungeons)) {
        this.state.clearedDungeons = [];
      }
      this.state.clearedDungeons.push(spot.id);

      const reward = spot.first_clear_reward || {};
      if (reward.gold) {
        this.state.gold += reward.gold;
        this.runSummary.gainedGold += reward.gold;
      }
      if (reward.crest_id) {
        const crest = createEquipmentInstance(reward.crest_id, { rarity: "legendary" });
        if (crest) {
          this.state.inventory.equipment.push(crest);
          recordItemDiscovered(this.state, crest.baseId);
          this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
          this.runSummary.gainedItems += 1;
        }
      }
      if (reward.keyItem) {
        if (!this.state.inventory.keyItems.some((k) => k.id === reward.keyItem.id)) {
          this.state.inventory.keyItems.push(reward.keyItem);
        }
      }
      if (Array.isArray(reward.keyItems)) {
        for (const kItem of reward.keyItems) {
          if (kItem && !this.state.inventory.keyItems.some((k) => k.id === kItem.id)) {
            this.state.inventory.keyItems.push(kItem);
          }
        }
      }
      const firstRareMat = this._grantDungeonRareMaterial(1);
      if (firstRareMat) {
        this._recordBonusNote(`初踏破素材：${firstRareMat}`);
      }
      if (reward.message) {
        this.runSummary.firstClearMessages.push(reward.message);
        appendBattleLog(this.state, `★ ${reward.message}`, "levelup");
      }

      // 隣国リージョン解放
      if (spot.unlock_region_id) {
        if (!Array.isArray(this.state.unlockedRegions)) {
          this.state.unlockedRegions = ["arcadia"];
        }
        if (!this.state.unlockedRegions.includes(spot.unlock_region_id)) {
          this.state.unlockedRegions.push(spot.unlock_region_id);
        }
        const nextRegion = getRegionById(spot.unlock_region_id);
        if (nextRegion) {
          if (!Array.isArray(this.state.unlockedSpots)) {
            this.state.unlockedSpots = [];
          }
          for (const nextSpot of nextRegion.spots || []) {
            if (nextSpot.unlocked_by_default && !this.state.unlockedSpots.includes(nextSpot.id)) {
              this.state.unlockedSpots.push(nextSpot.id);
            }
          }
          const firstField = nextRegion.spots?.find((s) => s.type === "field") || nextRegion.spots?.[0];
          this.runSummary.unlockedRegionFirstSpotId = firstField ? firstField.id : null;
        }
        this.runSummary.unlockedRegionId = spot.unlock_region_id;
        this.runSummary.unlockedRegionName = nextRegion ? nextRegion.name : spot.unlock_region_id;
      }
    } else {
      // 2回目以降の再踏破クリア宝箱（周回の明確な旨味）
      const depthMults = this.secretDepth > 0 ? getSecretDepthMultipliers(this.secretDepth) : null;
      const clearNotes = [];
      const clearGold = Math.round((50 + recLv * 25) * (depthMults ? depthMults.goldMult : 1));
      this.state.gold += clearGold;
      this.runSummary.gainedGold += clearGold;
      clearNotes.push(`+${clearGold} G`);

      const dropped = rollEquipmentDrop(this.region?.id || "arcadia", recLv + (depthMults ? depthMults.levelAdd : 0), {
        rarityBonusPct: (spot?.rarity_bonus_pct || 20) + (isHidden ? 100 : 60) + (depthMults ? depthMults.rarityBonusAdd : 0),
        guaranteeMinRarity: this.secretDepth >= 3 ? "epic" : "rare",
        statBonusPct: depthMults ? depthMults.equipStatBonusPct : 0
      });
      if (dropped) {
        this.state.inventory.equipment.push(dropped);
        this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
        this.runSummary.gainedItems += 1;
        const rLabel = RARITY_META[dropped.rarity]?.label || dropped.rarity;
        clearNotes.push(`${rLabel}『${dropped.name}』`);
      }

      const shardQty = Math.random() < 0.5 ? 2 : 1;
      const shardNote = this._grantRandomAffixShard(shardQty);
      if (shardNote) clearNotes.push(shardNote);

      const rareMatNote = this._grantDungeonRareMaterial(1);
      if (rareMatNote) clearNotes.push(rareMatNote);

      if (Math.random() < (isHidden ? 0.25 : 0.15)) {
        const stoneNote = this._grantProtectStone();
        if (stoneNote) clearNotes.push(stoneNote);
      }

      const chestMsg = `🎁【踏破宝箱】${clearNotes.join(" / ")} を獲得した！`;
      appendBattleLog(this.state, chestMsg, "loot");
      this._recordBonusNote(`踏破宝箱：${clearNotes.join(" / ")}`);
    }

    // 希少貴重品（例：4倍速解放『星辰の時空儀』など）のレアドロップ抽選（初踏破・再挑戦いずれも対象）
    if (spot.bonus_key_drop) {
      const bKey = spot.bonus_key_drop;
      const alreadyOwned = (this.state.inventory?.keyItems || []).some((k) => k.id === bKey.id);
      if (!alreadyOwned && Math.random() < (bKey.chance || 0.1)) {
        if (!this.state.inventory) {
          this.state.inventory = { equipment: [], materials: {}, keyItems: [] };
        }
        this.state.inventory.keyItems.push({ id: bKey.id, name: bKey.name });
        const rareMsg = `希少秘宝『${bKey.name}』を発掘した！`;
        this.runSummary.firstClearMessages.push(rareMsg);
        appendBattleLog(this.state, `✦ ${rareMsg}`, "levelup");
      }
    }

    // 秘境の覚醒深度進行＆初制覇報酬
    if (supportsSecretDepth(spot)) {
      const depthRes = advanceSecretRealmDepth(this.state, spot.id, this.secretDepth, {
        isDungeon: true
      });
      if (depthRes.clearedRewardDepth !== null && depthRes.rewardNotes.length > 0) {
        const rwMsg = `覚醒深度 ${depthRes.clearedRewardDepth} 初制覇報酬：${depthRes.rewardNotes.join(" / ")}`;
        this.runSummary.firstClearMessages.push(rwMsg);
        appendBattleLog(this.state, `🏆 ${rwMsg}`, "special");
      }
      if (depthRes.unlockedNewDepth) {
        const unlockMsg = `『${spot.name}』の覚醒深度 ${depthRes.newMaxDepth} が解放された！`;
        this.runSummary.firstClearMessages.push(unlockMsg);
        appendBattleLog(this.state, `✦ ${unlockMsg}`, "discovery");
      }
    }

    this.lastEventText = `『${spot.name}』${this.secretDepth > 0 ? `［覚醒深度 ${this.secretDepth}］` : ""}を踏破した！`;
    appendBattleLog(this.state, `=== 祝！『${spot.name}』${this.secretDepth > 0 ? `［覚醒深度 ${this.secretDepth}］` : ""}を踏破！ ===`, "win");
    saveState(this.state);
    this._emit();
  }

  /**
   * 探索から街・フィールド周回へ帰還する（獲得品はすべて保持）
   * @param {string|null} [moveRegionId=null]
   * @param {string|null} [moveSpotId=null]
   */
  retreatToField(moveRegionId = null, moveSpotId = null) {
    this.active = false;
    this.phase = "idle";
    this.nodeChoices = [];
    this.battleEngine.exitDungeonMode();

    if (moveRegionId && moveSpotId) {
      this.battleEngine.changeSpot(moveRegionId, moveSpotId);
    } else {
      this.battleEngine.startNewBattle();
    }
    this.battleEngine.start();
    saveState(this.state);
    this._emit();
  }

  /**
   * UI描画用スナップショットを返す
   * @returns {object}
   */
  getSnapshot() {
    return {
      active: this.active,
      phase: this.phase,
      region: this.region,
      spot: this.spot,
      secretDepth: this.secretDepth,
      currentStep: this.currentStep,
      totalSteps: this.totalSteps,
      potions: this.potions,
      partyResources: this.partyResources,
      nodeChoices: this.nodeChoices,
      lastEventText: this.lastEventText,
      runSummary: this.runSummary
    };
  }

  _emit() {
    if (typeof this.onUpdate === "function") {
      this.onUpdate(this.getSnapshot());
    }
  }
}
