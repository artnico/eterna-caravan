/**
 * 手動ダンジョン探索エンジン
 * ノード分岐進行（5ステップ前後＋最奥ボス）、HP/MP引き継ぎ、ポーション管理、初踏破報酬＆新国解放を担当
 */

import { getRegionById, getSpotById } from "../../data/regions.js";
import { getEnemyById } from "../../data/enemies.js";
import { getMaterialById } from "../../data/items.js";
import { getMasteryById, computeMasteryPassiveValue } from "../../data/masteries.js";
import {
  calculateCharacterStats,
  appendBattleLog,
  saveState
} from "../state.js";
import { processActionTags } from "./growthEngine.js";
import { createEquipmentInstance, rollEquipmentDrop } from "./lootEngine.js";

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
    this.currentStep = 1;
    this.totalSteps = 5;
    this.potions = 3;
    this.partyResources = {}; // { [charId]: { hp, maxHp, mp, maxMp } }
    this.nodeChoices = [];
    this.lastEventText = "";
    this.runSummary = {
      gainedGold: 0,
      gainedItems: 0,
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
  enterDungeon(regionId, spotId) {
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
    this.currentStep = 1;
    this.totalSteps = spot.steps || 5;
    const expLoreDef = getMasteryById("expedition_lore");
    const maxExpLoreRank = Math.max(
      0,
      ...(this.state.party || []).map((c) => c.masteries?.expedition_lore?.rank || 0)
    );
    const extraPotions = expLoreDef
      ? computeMasteryPassiveValue(expLoreDef, "dungeon_potion_bonus", maxExpLoreRank)
      : 0;
    this.potions = 3 + extraPotions;
    this.lastEventText = `『${spot.name}』へ足を踏み入れた！（探索中はHP/MPを引き継ぎます）`;
    this.runSummary = {
      gainedGold: 0,
      gainedItems: 0,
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
      `=== ダンジョン探索開始：${spot.name}（全${this.totalSteps}ステップ） ===`,
      "discovery"
    );
    this._generateNodeChoices();
    saveState(this.state);
    this._emit();
  }

  /**
   * 現在ステップの分岐ノード候補を生成する
   */
  _generateNodeChoices() {
    if (this.currentStep >= this.totalSteps) {
      const boss = getEnemyById(this.spot?.boss_id);
      this.nodeChoices = [
        {
          id: "node_boss",
          type: "boss",
          title: `最奥ボス：${boss ? boss.name : "強大な守護者"}`,
          description: "大技の予兆が見えたら『超電導ブレイク』または『防御・回復』で対処しよう！",
          riskLabel: `推奨 Lv.${this.spot?.recommended_lv || 7}`
        }
      ];
      return;
    }

    const candidates = [
      {
        id: "node_battle",
        type: "battle",
        title: "魔物の群れ",
        description: "この階層の魔物と戦う。経験値と装備ドロップを狙える。",
        riskLabel: "通常戦闘"
      },
      {
        id: "node_elite",
        type: "elite",
        title: "強敵の気配",
        description: "手強い魔物と戦う。レア装備の出現率が少し高い。",
        riskLabel: "強敵・高報酬"
      },
      {
        id: "node_treasure",
        type: "treasure",
        title: "古びた宝箱",
        description: "装備品やゴールドが入っている。罠が仕掛けられているかも？",
        riskLabel: "罠解除/トレハン"
      },
      {
        id: "node_spring",
        type: "spring",
        title: "澄んだ休息の泉",
        description: "パーティ全員のHPとMPを50%回復する安全な場所。",
        riskLabel: "回復"
      },
      {
        id: "node_gather",
        type: "gather",
        title: "光る採掘ポイント",
        description: "地域の希少な素材を採取し、採集熟練度を鍛える。",
        riskLabel: "素材・熟練度"
      },
      {
        id: "node_gimmick",
        type: "gimmick",
        title: "古代の仕掛け扉",
        description: "魔法や剣技の熟練度が高ければ無傷で突破し秘宝を得られる。",
        riskLabel: "ギミック"
      }
    ];

    const nonBattlePool = shuffle(
      candidates.filter((c) => c.type !== "battle" && c.type !== "elite")
    );
    const battlePool = shuffle(
      candidates.filter((c) => c.type === "battle" || c.type === "elite")
    );

    // 必ず戦闘系と非戦闘系が混ざる3択を構成
    const picked = [battlePool[0], nonBattlePool[0], nonBattlePool[1]];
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

    if (node.type === "spring") {
      for (const char of this.state.party) {
        const res = this.partyResources[char.id];
        if (!res) continue;
        res.hp = Math.min(res.maxHp, res.hp + Math.round(res.maxHp * 0.5));
        res.mp = Math.min(res.maxMp, res.mp + Math.round(res.maxMp * 0.5));
        processActionTags(this.state, char, ["adventure:explore"], 4);
      }
      this.lastEventText = "休息の泉で喉を潤し、全員のHP/MPが50%回復した！";
      appendBattleLog(this.state, this.lastEventText, "heal");
    } else if (node.type === "gather") {
      const matPool =
        this.region?.gather_materials && this.region.gather_materials.length > 0
          ? this.region.gather_materials
          : ["mat_ancient_shard", "mat_wind_feather"];
      const matId = matPool[Math.floor(Math.random() * matPool.length)];
      const qty = Math.random() < 0.35 ? 2 : 1;
      this.state.inventory.materials[matId] = (this.state.inventory.materials[matId] || 0) + qty;
      for (const char of this.state.party) {
        processActionTags(this.state, char, ["adventure:gather"], 6);
      }
      const mat = getMaterialById(matId);
      this.lastEventText = `採掘ポイントから【${mat ? mat.name : matId} ×${qty}】を採取した！`;
      appendBattleLog(this.state, this.lastEventText, "loot");
    } else if (node.type === "treasure") {
      const maxLockpickRank = Math.max(
        1,
        ...this.state.party.map((c) => c.masteries?.lockpick_trap?.rank || 1)
      );
      const maxLuk = Math.max(
        10,
        ...this.state.party.map((c) => calculateCharacterStats(c).LUK || 10)
      );
      const trapAvoidChance = Math.min(0.95, 0.55 + maxLockpickRank * 0.04 + maxLuk * 0.002);
      const goldFound = 35 + Math.floor(Math.random() * 35);
      this.state.gold += goldFound;
      this.runSummary.gainedGold += goldFound;

      const dropped = rollEquipmentDrop(
        this.region?.id || "arcadia",
        this.spot?.recommended_lv || 6,
        { rarityBonusPct: (this.spot?.rarity_bonus_pct || 20) + 30, guaranteeMinRarity: "magic" }
      );
      if (dropped) {
        this.state.inventory.equipment.push(dropped);
        this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
        this.runSummary.gainedItems += 1;
      }

      if (Math.random() < trapAvoidChance) {
        for (const char of this.state.party) {
          processActionTags(this.state, char, ["adventure:lockpick"], 5);
        }
        this.lastEventText = `宝箱の罠を解除！ ${goldFound} G と${
          dropped ? `『${dropped.name}』` : "お宝"
        }を手に入れた！`;
        appendBattleLog(this.state, this.lastEventText, "loot");
      } else {
        for (const char of this.state.party) {
          const res = this.partyResources[char.id];
          if (res) {
            res.hp = Math.max(1, res.hp - Math.round(res.maxHp * 0.12));
          }
          processActionTags(this.state, char, ["adventure:lockpick", "action:trap_hit"], 3);
        }
        this.lastEventText = `宝箱の毒針に少し掠めたが（HP-12%）、${goldFound} G と${
          dropped ? `『${dropped.name}』` : "お宝"
        }を回収した！`;
        appendBattleLog(this.state, this.lastEventText, "enemy");
      }
    } else if (node.type === "gimmick") {
      const hasHighMastery = this.state.party.some(
        (c) =>
          (c.masteries?.fire_magic?.rank || 0) >= 2 ||
          (c.masteries?.thunder_magic?.rank || 0) >= 2 ||
          (c.masteries?.swordsmanship?.rank || 0) >= 3
      );
      if (hasHighMastery) {
        const bonusGold = 45;
        this.state.gold += bonusGold;
        this.runSummary.gainedGold += bonusGold;
        for (const char of this.state.party) {
          processActionTags(this.state, char, ["adventure:explore", "adventure:lockpick"], 5);
        }
        this.lastEventText = `熟練の技で仕掛け扉を無傷で解除！隠し部屋から ${bonusGold} G を見つけた！`;
        appendBattleLog(this.state, this.lastEventText, "loot");
      } else {
        for (const char of this.state.party) {
          const res = this.partyResources[char.id];
          if (res) {
            res.hp = Math.max(1, res.hp - Math.round(res.maxHp * 0.1));
          }
          processActionTags(this.state, char, ["adventure:explore", "action:trap_hit"], 4);
        }
        this.lastEventText = "強引に仕掛け扉を押し開けた（全員HP-10%）。先へ進もう。";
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
    processActionTags(this.state, char, ["adventure:potion"], 5);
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
    // 残HP/MPを引き継ぎ保存
    for (const ally of result.alliesState || []) {
      this.partyResources[ally.id] = {
        hp: Math.max(1, ally.hp),
        maxHp: ally.maxHp,
        mp: ally.mp,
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
    for (const char of this.state.party || []) {
      processActionTags(this.state, char, ["adventure:dungeon", "adventure:explore"], 12);
    }
    const firstTime = !(this.state.clearedDungeons || []).includes(spot.id);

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

    this.lastEventText = `『${spot.name}』を踏破した！`;
    appendBattleLog(this.state, `=== 祝！『${spot.name}』を踏破！ ===`, "win");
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
