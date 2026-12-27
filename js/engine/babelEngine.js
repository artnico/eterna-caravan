/**
 * 無限試練塔『バベルの塔』進行エンジン
 * 案A：階層間HP/MP完全引き継ぎ・5Fクリアごとに全回復＆チェックポイント解放
 */

import {
  BABEL_MILESTONES,
  BABEL_TOWER_DROPS,
  getBabelFloorScaling,
  getBabelFloorEncounter,
  getBabelCheckpoints
} from "../../data/babel.js";
import { getEnemyById } from "../../data/enemies.js";
import { AFFIXES, RARITY_META } from "../../data/items.js";
import {
  calculateCharacterStats,
  getCaravanBonuses,
  appendBattleLog,
  saveState,
  recordItemDiscovered,
  recordMaterialDiscovered,
  recordStatIncrement,
  recordRecentDrop
} from "../state.js";
import { rollUniqueDropInstance } from "./lootEngine.js";

export class BabelEngine {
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
    this.phase = "idle"; // idle | in_battle | floor_cleared | failed
    this.currentFloor = 1;
    this.startFloor = 1;
    this.autoAdvance = true;
    this.advanceTimerId = null;
    this.partyResources = {};
    this.lastEventText = "";
    this.runSummary = {
      floorsCleared: 0,
      gainedGold: 0,
      gainedItems: 0,
      milestoneMessages: [],
      towerDrops: [],
      lastClearedFloor: 0
    };
  }

  /**
   * セーブデータ初期化後に同期する
   * @param {object} newState
   */
  reset(newState) {
    this._clearAdvanceTimer();
    this.state = newState;
    this.active = false;
    this.phase = "idle";
    this.currentFloor = 1;
    this.startFloor = 1;
    this.partyResources = {};
    this.lastEventText = "";
    this._emit();
  }

  /**
   * 指定チェックポイント階から『バベルの塔』へ突入する
   * @param {number} [startFloor=1]
   */
  enterTower(startFloor = 1) {
    this._clearAdvanceTimer();
    if (!this.state.babelTower) {
      this.state.babelTower = { bestFloor: 0, claimedMilestones: [], totalFloorsCleared: 0 };
    }
    const checkpoints = getBabelCheckpoints(this.state.babelTower.bestFloor);
    const validStart = checkpoints.includes(Number(startFloor)) ? Number(startFloor) : 1;

    this.battleEngine.stop();
    this.active = true;
    this.startFloor = validStart;
    this.currentFloor = validStart;
    this.runSummary = {
      floorsCleared: 0,
      gainedGold: 0,
      gainedItems: 0,
      milestoneMessages: [],
      towerDrops: [],
      lastClearedFloor: 0
    };

    // 挑戦開始時は全員HP/MP全回復
    this._fullHealPartyResources();
    this.lastEventText = `『バベルの塔』${validStart}Fから登攀開始！（5Fクリアごとに全員全回復＆チェックポイント解放）`;
    appendBattleLog(
      this.state,
      `=== 🗼 バベルの塔 挑戦開始（${validStart}F〜） ===`,
      "discovery"
    );
    saveState(this.state);
    this._startCurrentFloorBattle();
  }

  /**
   * 自動登攀（勝利後に次階層へ自動で進む）を切り替える
   */
  toggleAutoAdvance() {
    this.autoAdvance = !this.autoAdvance;
    if (this.autoAdvance && this.active && this.phase === "floor_cleared") {
      this._scheduleAutoNextFloor();
    } else if (!this.autoAdvance) {
      this._clearAdvanceTimer();
    }
    this._emit();
  }

  /**
   * 手動で次階層の戦闘へ進む
   */
  proceedNextFloor() {
    if (!this.active || this.phase !== "floor_cleared") return;
    this._clearAdvanceTimer();
    this._startCurrentFloorBattle();
  }

  /**
   * 直近のチェックポイント（5F刻み）から再挑戦する
   */
  retryFromCheckpoint() {
    const cps = getBabelCheckpoints(this.state.babelTower?.bestFloor || 0);
    const fallback = cps[cps.length - 1] || 1;
    this.enterTower(fallback);
  }

  /**
   * 塔からフィールド自動周回へ安全に帰還する（獲得品はすべて保持）
   * @param {string|null} [moveRegionId=null]
   * @param {string|null} [moveSpotId=null]
   */
  retreatToField(moveRegionId = null, moveSpotId = null) {
    this._clearAdvanceTimer();
    this.active = false;
    this.phase = "idle";
    this.battleEngine.exitBabelMode();
    if (moveRegionId && moveSpotId) {
      this.battleEngine.changeSpot(moveRegionId, moveSpotId);
    } else {
      this.battleEngine.startNewBattle();
    }
    this.battleEngine.start();
    saveState(this.state);
    this._emit();
  }

  _fullHealPartyResources() {
    this.partyResources = {};
    for (const char of this.state.party || []) {
      const stats = calculateCharacterStats(char);
      this.partyResources[char.id] = {
        hp: stats.HP,
        maxHp: stats.HP,
        mp: stats.MP,
        maxMp: stats.MP
      };
    }
  }

  _startCurrentFloorBattle() {
    this.phase = "in_battle";
    const encounter = getBabelFloorEncounter(this.currentFloor);
    const scaling = getBabelFloorScaling(this.currentFloor);
    const templates = encounter.enemyIds
      .map((id) => getEnemyById(id))
      .filter(Boolean);
    if (templates.length === 0) {
      const fallback = getEnemyById("astral_guardian") || getEnemyById("green_slime");
      if (fallback) templates.push(fallback);
    }

    this.battleEngine.startBabelBattle({
      floor: this.currentFloor,
      title: encounter.title,
      isBoss: encounter.isBoss,
      templates,
      scaling,
      partyResources: this.partyResources,
      onComplete: (result) => this._handleBattleComplete(result)
    });
    this._emit();
  }

  _handleBattleComplete(result) {
    if (!this.active) return;

    // 残HP/MPを引き継ぎ（戦闘不能者はHP1で復帰／野営キッチン稼働時は戦闘後HP/MP追加回復）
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
      this._clearAdvanceTimer();
      this.phase = "failed";
      this.lastEventText = `${this.currentFloor}Fで力尽きた……（装備・獲得品のロストはありません）`;
      saveState(this.state);
      this._emit();
      return;
    }

    const clearedFloor = this.currentFloor;
    this.runSummary.floorsCleared += 1;
    this.runSummary.lastClearedFloor = clearedFloor;

    if (!this.state.babelTower) {
      this.state.babelTower = { bestFloor: 0, claimedMilestones: [], totalFloorsCleared: 0 };
    }
    const bt = this.state.babelTower;
    const isNewRecord = clearedFloor > (bt.bestFloor || 0);
    if (isNewRecord) {
      bt.bestFloor = clearedFloor;
    }
    bt.totalFloorsCleared = (bt.totalFloorsCleared || 0) + 1;

    // 塔限定レアドロップ抽選（マイルストーン確定配布とは別枠）
    const scaling = getBabelFloorScaling(clearedFloor);
    const dropRateMult = 1 + (result.dropRatePct || 0) / 100;
    for (const entry of BABEL_TOWER_DROPS) {
      if (clearedFloor < entry.minFloor) continue;
      const chance = Math.min(0.4, entry.chance * dropRateMult);
      if (Math.random() < chance) {
        const uItem = rollUniqueDropInstance(entry.itemId, "aeterna", {
          rarityBonusPct: (result.rarityUpPct || 0) + scaling.rarityBonusPct,
          minRarity: entry.minRarity || "epic",
          statBonusPct: scaling.equipStatBonusPct || 0
        });
        if (!uItem) continue;
        this.state.inventory.equipment.push(uItem);
        recordItemDiscovered(this.state, uItem.baseId);
        if (!Array.isArray(this.state.discoveredUniqueDrops)) {
          this.state.discoveredUniqueDrops = [];
        }
        if (!this.state.discoveredUniqueDrops.includes(entry.itemId)) {
          this.state.discoveredUniqueDrops.push(entry.itemId);
        }
        this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
        this.runSummary.gainedItems += 1;
        this.runSummary.towerDrops.push(uItem.name);
        const rLabel = RARITY_META[uItem.rarity]?.label || uItem.rarity;
        recordRecentDrop(this.state, {
          name: uItem.name,
          rarity: uItem.rarity,
          slot: uItem.slot,
          isUnique: true,
          isCrest: uItem.slot === "crest",
          sourceName: `バベル ${clearedFloor}F`,
          spotName: "バベルの塔"
        });
        appendBattleLog(
          this.state,
          `💎【塔限定ドロップ！】★${rLabel}『${uItem.name}』を獲得した！（${clearedFloor}F）`,
          "special"
        );
      }
    }

    // 初到達マイルストーン報酬
    const milestone = BABEL_MILESTONES.find((m) => m.floor === clearedFloor);
    if (milestone && !bt.claimedMilestones.includes(clearedFloor)) {
      bt.claimedMilestones.push(clearedFloor);
      const notes = [];
      if (milestone.gold) {
        this.state.gold += milestone.gold;
        this.runSummary.gainedGold += milestone.gold;
        recordStatIncrement(this.state, "totalGoldEarned", milestone.gold);
        notes.push(`+${milestone.gold.toLocaleString()} G`);
      }
      if (milestone.protectStones) {
        this.state.inventory.materials.mat_protect_stone =
          (this.state.inventory.materials.mat_protect_stone || 0) + milestone.protectStones;
        recordMaterialDiscovered(this.state, "mat_protect_stone");
        notes.push(`🛡星護の保護石×${milestone.protectStones}`);
      }
      if (milestone.shardCount && AFFIXES.length > 0) {
        const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
        this.state.inventory.affixShards[af.id] =
          (this.state.inventory.affixShards[af.id] || 0) + milestone.shardCount;
        notes.push(`💠${af.name}の欠片×${milestone.shardCount}`);
      }
      if (milestone.uniqueItemId) {
        const uItem = rollUniqueDropInstance(milestone.uniqueItemId, "aeterna", {
          rarityBonusPct: scaling.rarityBonusPct + 120,
          minRarity: milestone.uniqueMinRarity || "epic",
          statBonusPct: scaling.equipStatBonusPct || 0
        });
        if (uItem) {
          this.state.inventory.equipment.push(uItem);
          recordItemDiscovered(this.state, uItem.baseId);
          if (!Array.isArray(this.state.discoveredUniqueDrops)) {
            this.state.discoveredUniqueDrops = [];
          }
          if (!this.state.discoveredUniqueDrops.includes(milestone.uniqueItemId)) {
            this.state.discoveredUniqueDrops.push(milestone.uniqueItemId);
          }
          this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
          this.runSummary.gainedItems += 1;
          const rLabel = RARITY_META[uItem.rarity]?.label || uItem.rarity;
          recordRecentDrop(this.state, {
            name: uItem.name,
            rarity: uItem.rarity,
            slot: uItem.slot,
            isUnique: true,
            isCrest: uItem.slot === "crest",
            sourceName: `${clearedFloor}F初到達報酬`,
            spotName: "バベルの塔"
          });
          notes.push(`★${rLabel}『${uItem.name}』`);
        }
      }
      const msg = `🏆【バベル ${clearedFloor}F 初到達報酬】${notes.join(" / ")}`;
      this.runSummary.milestoneMessages.push(msg);
      appendBattleLog(this.state, msg, "special");
    }

    // 5FクリアごとにHP/MP完全全回復＆チェックポイント解放
    const isRestFloor = clearedFloor % 5 === 0;
    if (isRestFloor) {
      this._fullHealPartyResources();
      this.lastEventText = `🎉 ${clearedFloor}F踏破！全員HP/MP全回復＆チェックポイント【${clearedFloor + 1}F】解放！`;
      appendBattleLog(this.state, `✨ ${this.lastEventText}`, "win");
    } else {
      this.lastEventText = `✅ ${clearedFloor}F 突破！次は ${clearedFloor + 1}F（HP/MP引き継ぎ）。`;
    }

    this.currentFloor = clearedFloor + 1;
    this.phase = "floor_cleared";
    saveState(this.state);
    this._emit();

    if (this.autoAdvance) {
      this._scheduleAutoNextFloor();
    }
  }

  _scheduleAutoNextFloor() {
    this._clearAdvanceTimer();
    const delay = this.battleEngine?.speed >= 4 ? 350 : this.battleEngine?.speed >= 2 ? 550 : 800;
    this.advanceTimerId = window.setTimeout(() => {
      if (this.active && this.phase === "floor_cleared" && this.autoAdvance) {
        this._startCurrentFloorBattle();
      }
    }, delay);
  }

  _clearAdvanceTimer() {
    if (this.advanceTimerId !== null) {
      window.clearTimeout(this.advanceTimerId);
      this.advanceTimerId = null;
    }
  }

  getSnapshot() {
    return {
      active: this.active,
      phase: this.phase,
      currentFloor: this.currentFloor,
      startFloor: this.startFloor,
      autoAdvance: this.autoAdvance,
      bestFloor: this.state.babelTower?.bestFloor || 0,
      partyResources: this.partyResources,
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
