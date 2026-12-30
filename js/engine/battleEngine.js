/**
 * 自動周回＆手動コマンド対応バトルエンジン
 * 行動タイムライン（CT）、状態異常管理＆REACTIONS連携、作戦AI、ドロップ・成長ループを担当
 */

import {
  getRegionById,
  getSpotById,
  supportsSecretDepth,
  SECRET_DEPTH_CONFIG,
  getSecretDepthMultipliers
} from "../../data/regions.js";
import { CARAVAN_ROUTE_REGION } from "../../data/caravan.js";
import { getBabelFloorScaling } from "../../data/babel.js";
import { getEnemyById } from "../../data/enemies.js";
import { getJobById } from "../../data/jobs.js";
import { getRaceById } from "../../data/races.js";
import {
  AFFIXES,
  RARITY_META,
  WEAPON_ELEMENT_STATUS,
  NON_ELEMENTAL_WEAPON_CONFIG,
  SUB_WEAPON_META,
  isNonElementalMainWeapon,
  isPureTwoHandedWeapon,
  getSubWeaponType,
  getEquipmentElement,
  getItemById,
  getMaterialById
} from "../../data/items.js";
import {
  MASTERIES,
  getMasteryById,
  getMasteryRank,
  computeMasteryPassiveValue,
  getPartyMasteryPassiveTotal,
  getSharedMasteryPassiveTotal
} from "../../data/masteries.js";
import {
  getSkillById,
  getStatusMeta,
  BUFF_META,
  getBuffMeta,
  matchReaction,
  ELEMENT_LABELS,
  SKILL_GROWTH_CONFIG
} from "../../data/skills.js";
import {
  ADVENTURE_EXPLORE_EVENTS,
  COMBAT_TRAINING_EVENTS,
  WEAPON_ELEMENT_TRAINING_TEXTS,
  PARTY_COOP_EVENTS,
  REGION_PARTY_BANTER,
  PAIR_SPARRING_TEMPLATES,
  PAIR_TACTICS_TEMPLATES,
  MENTOR_TRAINING_TEMPLATES,
  ENCOUNTER_PRELUDES,
  SPECIAL_EXPLORE_RATES,
  CHAIN_EXPLORE_EVENTS,
  STRAY_MONSTER_PATTERNS,
  getRegionScenery,
  getExploreBlessingById,
  pickTierForRank
} from "../../data/exploreEvents.js";
import {
  calculateCharacterStats,
  getEquippedSkillIds,
  getCharacterCombatSkillEntries,
  getCharacterActivePassiveSpecs,
  getSkillLevelInfo,
  getEffectiveMpCost,
  getRequiredExp,
  getUnlockedSpeeds,
  isSpdDynamicUnlocked,
  isRelicActive,
  getActiveTickReductionMs,
  getAchievementBonuses,
  getCaravanBonuses,
  getPartyAuraBonuses,
  getSecretRealmDepthState,
  getSelectedSecretDepth,
  advanceSecretRealmDepth,
  appendBattleLog,
  saveState,
  recordEnemyKill,
  recordDamageDealt,
  recordItemDiscovered,
  recordChainProgress,
  recordStrayEncounter,
  recordStatIncrement
} from "../state.js";
import {
  processActionTags,
  processPartyActionTags,
  grantMasteryExpById,
  grantJobExp,
  grantSkillExp
} from "./growthEngine.js";
import { processBattleLoot, rollEquipmentDrop } from "./lootEngine.js";
import { addRegionContrib, getTownRankBonuses } from "./questEngine.js";
import { advanceExpeditionsOnBattleWin } from "./companionEngine.js";

export class BattleEngine {
  /**
   * @param {object} state ゲーム状態
   * @param {Function} onUpdate UI更新コールバック
   */
  constructor(state, onUpdate) {
    this.state = state;
    this.onUpdate = onUpdate;
    this.timerId = null;
    this.running = Boolean(state.settings?.autoBattleRunning);
    const unlocked = getUnlockedSpeeds(state);
    const savedSpeed = state.settings?.battleSpeed || 1;
    this.speed = unlocked.includes(savedSpeed) ? savedSpeed : Math.max(...unlocked);
    if (this.state.settings) {
      this.state.settings.battleSpeed = this.speed;
    }
    this.controlMode = state.settings?.controlMode || "auto";

    this.phase = "idle"; // idle | exploring | fighting | waiting_command | victory_wait | defeat_wait
    this.mode = "field"; // field | dungeon | babel
    this.dungeonContext = null;
    this.babelContext = null;
    this.lastDiscovery = null;
    this.pendingActorId = null;
    this.selectedTargetId = null;
    this.turn = 0;
    this.exploreStep = 0;
    this.exploreTotalSteps = 3;
    this.lastExploreText = "";
    this.lastExploreWasSpecial = false;
    this.lastExploreSpecialTitle = null;
    this.specialExploreRolled = false;
    this.activeChain = null;
    this.pendingStray = null;
    this.forcedRareEnemyId = null;
    this.pendingTrialReward = null;
    this.activeTrialReward = null;
    this.lastDebugChainId = null;
    this.debugForceExploreEvent = null;
    this.allies = [];
    this.enemies = [];
    this.lastTickDelayMs = state.settings?.baseTickMs || 2000;
    this.lastTickReductionMs = getActiveTickReductionMs(state);
    this.lastSpdFactor = 1.0;
    this.skillRotationCounts = {};
  }

  /**
   * 隠しスポット発見バナーを閉じる
   */
  clearDiscoveryBanner() {
    this.lastDiscovery = null;
    this._emit();
  }

  /**
   * デバッグ用または直接呼び出しで未発見スポットを即時発見する
   * @param {string} targetSpotId
   * @param {string} message
   * @returns {boolean}
   */
  unlockHiddenSpot(targetSpotId, message) {
    const spot = getSpotById(targetSpotId);
    if (!spot) return false;
    if (!Array.isArray(this.state.unlockedSpots)) {
      this.state.unlockedSpots = [];
    }
    if (this.state.unlockedSpots.includes(targetSpotId)) {
      return false;
    }
    this.state.unlockedSpots.push(targetSpotId);
    if (!Array.isArray(this.state.newUnlockedSpots)) {
      this.state.newUnlockedSpots = [];
    }
    if (!this.state.newUnlockedSpots.includes(targetSpotId)) {
      this.state.newUnlockedSpots.push(targetSpotId);
    }
    const text = message || `【新発見】《${spot.name}》が出現した！`;
    this.lastDiscovery = {
      spotId: targetSpotId,
      spotName: spot.name,
      message: text
    };
    appendBattleLog(this.state, `★ ${text}`, "discovery");
    saveState(this.state);
    this._emit();
    return true;
  }

  /**
   * 手動攻撃時のターゲット敵を切り替える
   * @param {string} enemyId
   */
  selectTarget(enemyId) {
    const target = this.enemies.find((e) => e.id === enemyId && e.hp > 0);
    if (!target) return;
    this.selectedTargetId = target.id;
    this._emit();
  }

  /**
   * 自動周回を開始する
   */
  start() {
    this.running = true;
    this.state.settings.autoBattleRunning = true;
    if (
      this.phase === "idle" ||
      (this.phase !== "exploring" && (this.allies.length === 0 || this.enemies.length === 0))
    ) {
      this.startExploring();
    }
    this._scheduleNextTick();
    this._emit();
  }

  /**
   * 自動周回を一時停止する
   */
  stop() {
    this.running = false;
    this.state.settings.autoBattleRunning = false;
    this._clearTimer();
    saveState(this.state);
    this._emit();
  }

  /**
   * 実行状態を切り替える
   */
  toggleRunning() {
    if (this.running) {
      this.stop();
    } else {
      this.start();
    }
  }

  /**
   * オート／手動コマンド操作を切り替える
   * @param {"auto"|"manual"} mode
   */
  setControlMode(mode) {
    if (mode !== "auto" && mode !== "manual") return;
    this.controlMode = mode;
    this.state.settings.controlMode = mode;

    // 手動待機中にオートへ戻した場合は待機中アクターをAIで即実行する
    if (mode === "auto" && this.phase === "waiting_command") {
      const pending = this.allies.find((a) => a.id === this.pendingActorId && a.hp > 0);
      this.pendingActorId = null;
      this.phase = "fighting";
      if (pending) {
        const aliveEnemies = this.enemies.filter((e) => e.hp > 0);
        if (aliveEnemies.length > 0) {
          this._executeAllyAction(pending, aliveEnemies);
          this._checkBattleEnd();
        }
      }
      if (this.running) {
        this._scheduleNextTick(this.phase === "victory_wait" || this.phase === "defeat_wait");
      }
    }

    saveState(this.state);
    this._emit();
  }

  /**
   * 戦闘速度を変更する（未解放の倍速はヒントをログ出力）
   * @param {number} speed
   */
  setSpeed(speed) {
    const allowed = getUnlockedSpeeds(this.state);
    if (!allowed.includes(speed)) {
      if (speed === 2) {
        appendBattleLog(
          this.state,
          "🔒 2倍速は未解放です（『疾風の時空歯車』を入手＋設定ONで解放：ギアヘイム暴走時計塔・鉄道鉄門／蒼海淵の海竜洞レア発掘）",
          "system"
        );
      } else if (speed === 4) {
        appendBattleLog(
          this.state,
          "🔒 4倍速は未解放です（『星辰の時空儀』を入手＋設定ONで解放：ノルンヘイム蒼氷竜の氷窟・天界転移門／暴走時計塔レア発掘）",
          "system"
        );
      }
      this._emit();
      return;
    }
    this.speed = speed;
    this.state.settings.battleSpeed = speed;
    this._computeNextDelayMs(false);
    saveState(this.state);
    if (this.running && this.phase !== "waiting_command") {
      this._scheduleNextTick();
    }
    this._emit();
  }

  /**
   * 設定画面での変更（基準間隔・SPD可変・デバッグモード）を反映する
   */
  applySettings() {
    const allowed = getUnlockedSpeeds(this.state);
    if (!allowed.includes(this.speed)) {
      this.speed = Math.max(...allowed);
      this.state.settings.battleSpeed = this.speed;
    }
    this._computeNextDelayMs(false);
    saveState(this.state);
    if (this.running && this.phase !== "waiting_command") {
      this._scheduleNextTick();
    }
    this._emit();
  }

  /**
   * キャラクターの作戦AIを更新する
   * @param {string} charId
   * @param {string} strategy
   */
  setCharacterStrategy(charId, strategy) {
    const member = this.state.party.find((c) => c.id === charId);
    if (!member) return;
    member.aiStrategy = strategy;
    const runtimeAlly = this.allies.find((a) => a.id === charId);
    if (runtimeAlly) {
      runtimeAlly.aiStrategy = strategy;
    }
    saveState(this.state);
    this._emit();
  }

  /**
   * 狩場を移動して新しい戦闘を開始する
   * @param {string} regionId
   * @param {string} spotId
   */
  changeSpot(regionId, spotId) {
    const spot = getSpotById(spotId);
    if (!spot) return;
    if (!spot.is_caravan_route) {
      this.state.currentRegionId = regionId;
    }
    this.state.currentSpotId = spotId;
    this.pendingActorId = null;
    saveState(this.state);
    appendBattleLog(this.state, `移動：『${spot.name}』へ到着した。`, "system");
    this.startExploring();
    if (this.running) {
      this._scheduleNextTick();
    }
  }

  /**
   * 装備変更・転職・仲間加入後に戦闘中味方を最新化する
   */
  syncParty() {
    const updatedAllies = [];
    for (const char of this.state.party) {
      const existing = this.allies.find((a) => a.id === char.id);
      const stats = calculateCharacterStats(char);
      const job = getJobById(char.jobId);
      const { skills, skillMetaMap } = this._buildAllySkillState(char);

      if (existing) {
        const hpRatio = existing.maxHp > 0 ? existing.hp / existing.maxHp : 1;
        const mpRatio = existing.maxMp > 0 ? existing.mp / existing.maxMp : 1;
        existing.name = char.name;
        existing.row = char.row;
        existing.jobName = job ? job.name : "冒険者";
        existing.level = char.level;
        existing.jobLevel = char.jobLevels?.[char.jobId]?.level || 1;
        existing.aiStrategy = char.aiStrategy;
        existing.stats = stats;
        existing.maxHp = stats.HP;
        existing.hp = Math.min(stats.HP, Math.max(existing.hp > 0 ? 1 : 0, Math.round(stats.HP * hpRatio)));
        existing.maxMp = stats.MP;
        existing.mp = Math.min(stats.MP, Math.round(stats.MP * mpRatio));
        existing.skills = skills;
        existing.skillMetaMap = skillMetaMap;
        updatedAllies.push(existing);
      } else {
        // 新加入メンバーを即座に戦闘へ合流させる
        updatedAllies.push(this._createAllyRuntime(char));
      }
    }
    this.allies = updatedAllies;
    this._emit();
  }

  /**
   * 手動ダンジョン内の戦闘を開始する（HP/MP引き継ぎ・常に手動コマンド）
   * @param {object} options
   */
  startDungeonBattle(options) {
    this._clearTimer();
    this.mode = "dungeon";
    const dungeonSecretDepth = supportsSecretDepth(options.spot)
      ? (options.secretDepth !== undefined
          ? options.secretDepth
          : getSelectedSecretDepth(this.state, options.spot.id))
      : 0;
    this.dungeonContext = { ...options, secretDepth: dungeonSecretDepth };
    this.state.battleCount += 1;
    this.turn = 0;
    this.phase = "fighting";
    this.pendingActorId = null;

    this.allies = this.state.party.map((char) => {
      const runtime = this._createAllyRuntime(char);
      const savedRes = options.partyResources?.[char.id];
      if (savedRes) {
        runtime.hp = Math.min(runtime.maxHp, Math.max(1, savedRes.hp));
        runtime.mp = Math.min(runtime.maxMp, Math.max(0, savedRes.mp));
      }
      return runtime;
    });

    const isBoss = Boolean(options.isBoss);
    const count = isBoss ? 1 : this._rollEnemyCount(Boolean(options.isElite));
    const templates = [];

    if (isBoss) {
      templates.push(getEnemyById(options.enemyId) || getEnemyById("boss_chapel_warden"));
      for (const escId of options.spot?.boss_escorts || []) {
        const escTpl = getEnemyById(escId);
        if (escTpl) templates.push(escTpl);
      }
    } else {
      for (let i = 0; i < count; i++) {
        if (i === 0 && options.enemyId) {
          templates.push(getEnemyById(options.enemyId) || this._pickEnemyFromSpot(options.spot));
        } else {
          templates.push(this._pickEnemyFromSpot(options.spot));
        }
      }
    }

    this.enemies = this._instantiateEnemies(templates, {
      idPrefix: "dg",
      isElite: Boolean(options.isElite),
      isBoss,
      isDungeon: true,
      isSecretRealm: Boolean(options.spot?.is_secret_realm),
      isCaravanRoute: Boolean(options.spot?.is_caravan_route),
      supportsDepth: supportsSecretDepth(options.spot),
      secretDepth: dungeonSecretDepth,
      targetLevel:
        options.spot?.is_secret_realm || options.spot?.is_caravan_route
          ? options.spot.recommended_lv || 80
          : null
    });
    this.selectedTargetId = this.enemies[0]?.id || null;

    const enemySummary =
      this.enemies.length === 1
        ? `${this.enemies[0].name}(Lv.${this.enemies[0].level})`
        : `${this.enemies.map((e) => e.name).join("・")}（${this.enemies.length}体）`;

    const dungeonAutoActive =
      !isBoss && isRelicActive(this.state, "relic_dungeon_tactician");
    const modeNote = dungeonAutoActive
      ? "（秘宝『迷宮踏破の作戦盤』によりオート進行）"
      : isBoss && isRelicActive(this.state, "relic_dungeon_tactician")
        ? "（ボス戦のため手動コマンドへ切替）"
        : "";
    appendBattleLog(
      this.state,
      `--- [ダンジョン戦] ${enemySummary} が立ちはだかった！ ---${modeNote}`,
      isBoss ? "warning" : "system"
    );

    this.running = true;
    this._scheduleNextTick();
    this._emit();
  }

  /**
   * ダンジョンモードを終了してフィールド自動周回モードへ戻る
   */
  exitDungeonMode() {
    this._clearTimer();
    this.mode = "field";
    this.dungeonContext = null;
    this.pendingActorId = null;
    this.phase = "idle";
  }

  /**
   * バベルの塔の1階層戦闘を開始する（HP/MP引き継ぎ・倍速＆オート/手動リアルタイム切替可）
   * @param {object} options
   */
  startBabelBattle(options) {
    this._clearTimer();
    this.mode = "babel";
    this.dungeonContext = null;
    this.babelContext = options;
    this.state.battleCount += 1;
    this.turn = 0;
    this.phase = "fighting";
    this.pendingActorId = null;

    this.allies = this.state.party.map((char) => {
      const runtime = this._createAllyRuntime(char);
      const savedRes = options.partyResources?.[char.id];
      if (savedRes) {
        runtime.hp = Math.min(runtime.maxHp, Math.max(1, savedRes.hp));
        runtime.mp = Math.min(runtime.maxMp, Math.max(0, savedRes.mp));
      }
      return runtime;
    });

    const isBoss = Boolean(options.isBoss);
    const scaling = options.scaling || getBabelFloorScaling(options.floor || 1);
    const templates = (options.templates || []).filter(Boolean);
    this.enemies = this._instantiateEnemies(templates, {
      idPrefix: "bbl",
      isElite: false,
      isBoss,
      isDungeon: false,
      isSecretRealm: false,
      isBabel: true,
      babelFloor: options.floor || 1,
      targetLevel: scaling.targetLevel
    });
    this.selectedTargetId = this.enemies[0]?.id || null;

    const enemySummary =
      this.enemies.length === 1
        ? `${this.enemies[0].name}(Lv.${this.enemies[0].level})`
        : `${this.enemies.map((e) => e.name).join("・")}（${this.enemies.length}体）`;

    appendBattleLog(
      this.state,
      `🗼［バベル ${options.floor}F］${enemySummary} が現れた！`,
      isBoss ? "warning" : "system"
    );

    this.running = true;
    this._scheduleNextTick();
    this._emit();
  }

  /**
   * バベルの塔モードを終了してフィールド自動周回モードへ戻る
   */
  exitBabelMode() {
    this._clearTimer();
    this.mode = "field";
    this.babelContext = null;
    this.pendingActorId = null;
    this.phase = "idle";
  }

  /**
   * 手動コマンド待機中の味方にスキルまたはダンジョンポーションを実行させる
   * @param {string} skillId
   */
  submitManualCommand(skillId) {
    if (this.phase !== "waiting_command" || !this.pendingActorId) return;
    const actor = this.allies.find((a) => a.id === this.pendingActorId && a.hp > 0);
    if (!actor) return;

    // ダンジョン戦闘中のポーション使用
    if (skillId === "item_potion") {
      const potionsRef = this.dungeonContext?.potionsRef;
      if (!potionsRef || potionsRef.count <= 0) return;

      // 最もHP割合が低い生存味方を回復
      const aliveAllies = this.allies.filter((a) => a.hp > 0);
      const target =
        [...aliveAllies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || actor;
      potionsRef.count -= 1;
      const healAmt = Math.round(target.maxHp * 0.5);
      const before = target.hp;
      target.hp = Math.min(target.maxHp, target.hp + healAmt);
      const actorChar = this.state.party.find((c) => c.id === actor.id);
      if (actorChar) {
        processActionTags(this.state, actorChar, ["adventure:potion"], 1);
      }
      appendBattleLog(
        this.state,
        `🧪 ${actor.name} はポーションを使った！ ${target.name} のHPが ${target.hp - before} 回復（残:${potionsRef.count}）`,
        "heal"
      );

      this.pendingActorId = null;
      this.phase = "fighting";
      this._advanceAllyCooldowns(actor, null);
      this._tickDownStatuses(actor);
      if (this.running) {
        this._scheduleNextTick(false);
      }
      this._emit();
      return;
    }

    const skill = getSkillById(skillId);
    if (
      !skill ||
      actor.mp < getEffectiveMpCost(actor, skill) ||
      (actor.skillCooldowns?.[skill.id] || 0) > 0
    ) {
      return;
    }

    this.pendingActorId = null;
    this.phase = "fighting";

    const aliveEnemies = this.enemies.filter((e) => e.hp > 0);
    if (aliveEnemies.length > 0) {
      this._executeAllyAction(actor, aliveEnemies, skill);
      this._checkBattleEnd();
    }
    if (this.running) {
      this._scheduleNextTick(this.phase === "victory_wait" || this.phase === "defeat_wait");
    }
    this._emit();
  }

  /**
   * セーブデータ初期化後にエンジン状態をリセットする
   * @param {object} newState
   */
  reset(newState) {
    this._clearTimer();
    this.state = newState;
    this.mode = "field";
    this.dungeonContext = null;
    this.babelContext = null;
    this.lastDiscovery = null;
    this.running = Boolean(newState.settings?.autoBattleRunning);
    const unlocked = getUnlockedSpeeds(newState);
    const savedSpeed = newState.settings?.battleSpeed || 1;
    this.speed = unlocked.includes(savedSpeed) ? savedSpeed : Math.max(...unlocked);
    if (this.state.settings) {
      this.state.settings.battleSpeed = this.speed;
    }
    this.controlMode = newState.settings?.controlMode || "auto";
    this.phase = "idle";
    this.pendingActorId = null;
    this.exploreStep = 0;
    this.exploreTotalSteps = 3;
    this.lastExploreText = "";
    this.lastExploreWasSpecial = false;
    this.lastExploreSpecialTitle = null;
    this.specialExploreRolled = false;
    this.activeChain = null;
    this.pendingStray = null;
    this.forcedRareEnemyId = null;
    this.pendingTrialReward = null;
    this.activeTrialReward = null;
    this.lastDebugChainId = null;
    this.debugForceExploreEvent = null;
    this.skillRotationCounts = {};
    this.allies = [];
    this.enemies = [];
    if (this.running) {
      this.start();
    } else {
      this.startExploring();
      this._emit();
    }
  }

  /**
   * フィールド戦闘間の「道中探索フェーズ（3〜4歩）」を開始する
   */
  startExploring() {
    this.mode = "field";
    this.phase = "exploring";
    this.pendingActorId = null;
    this.selectedTargetId = null;
    this.exploreStep = 0;
    this.lastExploreWasSpecial = false;
    this.lastExploreSpecialTitle = null;
    this.specialExploreRolled = false;
    this.activeChain = null;
    this.pendingStray = null;
    this.forcedRareEnemyId = null;
    const swiftBoots = isRelicActive(this.state, "relic_swift_boots");
    this.exploreTotalSteps = swiftBoots
      ? Math.random() < 0.5
        ? 1
        : 2
      : Math.random() < 0.5
      ? 3
      : 4;
    this.enemies = [];
    this.allies = this.state.party.map((char) => this._createAllyRuntime(char));
    this._advanceExploreStep();
  }

  /**
   * デバッグ用：次の探索ステップで連鎖イベントまたははぐれモンスターを確定誘発する
   * @param {"chain"|"stray"} type
   */
  triggerDebugSpecialExplore(type) {
    this.debugForceExploreEvent = type;
    if (this.mode === "field") {
      this.activeChain = null;
      this.pendingStray = null;
      this.forcedRareEnemyId = null;
      this.pendingTrialReward = null;
      if (this.phase !== "exploring") {
        this.startExploring();
      } else {
        this._advanceExploreStep();
      }
    }
  }

  /**
   * 有効な探索祝福バフの効果オブジェクトを返す
   * @returns {object}
   */
  _getActiveBlessingEffects() {
    if (this.state?.exploreBlessing && this.state.exploreBlessing.remainingBattles > 0) {
      return this.state.exploreBlessing.effects || {};
    }
    return {};
  }

  /**
   * 探索祝福バフを付与する
   * @param {string} blessingId
   * @returns {string|null}
   */
  _applyExploreBlessing(blessingId) {
    const def = getExploreBlessingById(blessingId);
    if (!def) return null;
    this.state.exploreBlessing = {
      id: def.id,
      name: def.name,
      icon: def.icon,
      summary: def.summary,
      remainingBattles: def.battles,
      effects: { ...def.effects }
    };
    return `✨祝福【${def.name}】(${def.battles}戦)`;
  }

  /**
   * 勝利時に探索祝福バフの残り戦闘回数を1消費する
   */
  _consumeExploreBlessingBattle() {
    const blessing = this.state?.exploreBlessing;
    if (!blessing || blessing.remainingBattles <= 0) return;
    blessing.remainingBattles -= 1;
    if (blessing.remainingBattles <= 0) {
      const finishedName = blessing.name;
      this.state.exploreBlessing = null;
      appendBattleLog(
        this.state,
        `⏳ 祝福【${finishedName}】の効果が終了した。`,
        "system"
      );
    }
  }

  /**
   * 連鎖イベント・試練戦闘の報酬をまとめて付与し、ログ用の獲得表記リストを返す
   * @param {object} rw
   * @param {object|undefined} region
   * @param {object|undefined} spot
   * @returns {Array<string>}
   */
  _grantChainOrTrialReward(rw, region, spot) {
    if (!rw) return [];
    const rewardNotes = [];
    if (!this.state.inventory) {
      this.state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!this.state.inventory.materials) this.state.inventory.materials = {};
    if (!this.state.inventory.affixShards) this.state.inventory.affixShards = {};

    if (rw.contribGain && region?.id) {
      addRegionContrib(this.state, region.id, rw.contribGain);
      rewardNotes.push(`貢献度+${rw.contribGain}`);
    }

    if (rw.minRarity) {
      const dropped = rollEquipmentDrop(region?.id || "arcadia", spot?.recommended_lv || 5, {
        rarityBonusPct: rw.rarityBonusPct || 120,
        guaranteeMinRarity: rw.minRarity,
        slotFilter: rw.slotFilter || null
      });
      if (dropped) {
        this.state.inventory.equipment.push(dropped);
        this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
        const rLabel = RARITY_META[dropped.rarity]?.label || dropped.rarity;
        rewardNotes.push(`${rLabel}『${dropped.name}』`);
      }
    }

    if (rw.protectStoneChance && Math.random() < rw.protectStoneChance) {
      this.state.inventory.materials.mat_protect_stone =
        (this.state.inventory.materials.mat_protect_stone || 0) + 1;
      rewardNotes.push("🛡星護の保護石×1");
    }

    if (rw.shardCount > 0 && AFFIXES.length > 0) {
      const af = AFFIXES[Math.floor(Math.random() * AFFIXES.length)];
      this.state.inventory.affixShards[af.id] =
        (this.state.inventory.affixShards[af.id] || 0) + rw.shardCount;
      rewardNotes.push(`💠${af.name}の欠片×${rw.shardCount}`);
    }

    if (rw.materialCount > 0) {
      const matPool = region?.gather_materials || ["mat_ancient_shard"];
      const matId = matPool[Math.floor(Math.random() * matPool.length)];
      this.state.inventory.materials[matId] =
        (this.state.inventory.materials[matId] || 0) + rw.materialCount;
      const matDef = getMaterialById(matId);
      rewardNotes.push(`${matDef ? matDef.name : matId}×${rw.materialCount}`);
    }

    if (rw.goldMult) {
      const gold = Math.max(15, Math.round((spot?.recommended_lv || 1) * 8 * rw.goldMult));
      this.state.gold += gold;
      rewardNotes.push(`+${gold} G`);
    }

    if (rw.blessingId) {
      const bNote = this._applyExploreBlessing(rw.blessingId);
      if (bNote) rewardNotes.push(bNote);
    }

    return rewardNotes;
  }

  /**
   * 熟練度上昇結果をコンパクトな表示用サマリ文字列へ整形する
   * @param {Array<object>} gainedList
   * @param {{ isPartyAll?: boolean, isRareBonus?: boolean, sharedMasteryName?: string, perCharEntries?: Array<{ charName: string, items: Array<object> }> }} [options={}]
   * @returns {string}
   */
  _formatMasteryGainSuffix(gainedList, options = {}) {
    if (this.state?.settings?.showMasteryGainLog === false) {
      return "";
    }

    const formatToken = (name, exp) => {
      const highlight = exp >= 2 || (options.isRareBonus && exp >= 2);
      return highlight ? `★${name}+${exp}` : `${name}+${exp}`;
    };

    if (Array.isArray(options.perCharEntries) && options.perCharEntries.length > 0) {
      if (options.sharedMasteryName) {
        const parts = options.perCharEntries
          .filter((entry) => Array.isArray(entry.items) && entry.items.length > 0)
          .map((entry) => {
            const exp = Math.max(...entry.items.map((g) => g.exp || 0));
            return `${entry.charName}${exp >= 2 ? `★+${exp}` : `+${exp}`}`;
          });
        if (parts.length === 0) return "";
        return ` 〔${options.sharedMasteryName} ${parts.join(" / ")}〕`;
      }

      const charParts = [];
      for (const entry of options.perCharEntries) {
        const unique = new Map();
        for (const g of entry.items || []) {
          const prev = unique.get(g.id);
          if (!prev || (g.exp || 0) > prev.exp) {
            unique.set(g.id, { name: g.name, exp: g.exp || 1 });
          }
        }
        if (unique.size === 0) continue;
        const inner = Array.from(unique.values())
          .map((v) => formatToken(v.name, v.exp))
          .join("・");
        charParts.push(`${entry.charName}:${inner}`);
      }
      if (charParts.length === 0) return "";
      return ` 〔${charParts.join(" / ")}〕`;
    }

    if (!Array.isArray(gainedList) || gainedList.length === 0) {
      return "";
    }
    const unique = new Map();
    for (const g of gainedList) {
      const prev = unique.get(g.id);
      if (!prev || (g.exp || 0) > prev.exp) {
        unique.set(g.id, { name: g.name, exp: g.exp || 1 });
      }
    }
    const body = Array.from(unique.values())
      .map((v) => formatToken(v.name, v.exp))
      .join("・");
    const prefix = options.isPartyAll && (this.state.party?.length || 0) >= 2 ? "全員 " : "";
    return ` 〔${prefix}${body}〕`;
  }

  /**
   * パーティから異なる2名をランダムに選出する
   * @param {Array<object>} party
   * @returns {[object, object] | null}
   */
  _pickTwoDistinctMembers(party) {
    if (!Array.isArray(party) || party.length < 2) return null;
    const i1 = Math.floor(Math.random() * party.length);
    let i2 = Math.floor(Math.random() * (party.length - 1));
    if (i2 >= i1) i2 += 1;
    return [party[i1], party[i2]];
  }

  /**
   * キャラクターの装備中メイン／サブ武器に由来する熟練度タグ配列を返す
   * @param {object|undefined} charModel
   * @returns {Array<string>}
   */
  _getCharEquipMasteryTags(charModel) {
    const tagSet = new Set();
    const mainW = charModel?.equipment?.main_weapon;
    const subW = charModel?.equipment?.sub_weapon;
    if (mainW) {
      for (const t of mainW.tags || []) tagSet.add(t);
      if (isPureTwoHandedWeapon(mainW)) {
        tagSet.add("style:two_hand");
      }
    } else {
      tagSet.add("action:martial");
    }
    if (subW) {
      for (const t of subW.tags || []) tagSet.add(t);
      const subType = getSubWeaponType(subW);
      if (subType && SUB_WEAPON_META[subType]?.tag) {
        tagSet.add(SUB_WEAPON_META[subType].tag);
      }
    }
    return Array.from(tagSet);
  }

  /**
   * キャラクターの装備状況から鍛錬用の名称と行動タグ配列を返す
   * @param {object} char
   * @returns {{ label: string, tags: Array<string> }}
   */
  _getCharWeaponTrainingInfo(char) {
    const mainW = char?.equipment?.main_weapon;
    const tagSet = new Set(this._getCharEquipMasteryTags(char));
    let label = "素手";
    if (mainW) {
      label = mainW.name || "武器";
      const weaponEl = getEquipmentElement(mainW);
      if (weaponEl && weaponEl !== "none") {
        tagSet.add(`element:${weaponEl}`);
      }
    }
    if (tagSet.size === 0) {
      tagSet.add("action:martial");
    }
    return { label, tags: Array.from(tagSet) };
  }

  /**
   * 道中イベントのプチ報酬（素材・ゴールド・地域貢献度）を付与して表示文言配列を返す
   * @param {object|undefined} rewardSpec
   * @param {object|undefined} region
   * @param {object|undefined} spot
   * @returns {Array<string>}
   */
  _grantExploreMiniRewards(rewardSpec, region, spot) {
    const rewards = [];
    if (!rewardSpec) return rewards;
    if (rewardSpec.materialChance && Math.random() < rewardSpec.materialChance) {
      const matPool = region?.gather_materials || ["mat_ancient_shard"];
      const matId = matPool[Math.floor(Math.random() * matPool.length)];
      const qty = rewardSpec.materialQty || 1;
      if (!this.state.inventory) {
        this.state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
      }
      this.state.inventory.materials[matId] =
        (this.state.inventory.materials[matId] || 0) + qty;
      const mat = getMaterialById(matId);
      rewards.push(`${mat ? mat.name : matId}×${qty}`);
    }
    if (rewardSpec.goldMult) {
      const gold = Math.max(
        4,
        Math.round((spot?.recommended_lv || 1) * 2.5 * rewardSpec.goldMult)
      );
      this.state.gold += gold;
      rewards.push(`+${gold} G`);
    }
    if (rewardSpec.contribGain && region?.id) {
      addRegionContrib(this.state, region.id, rewardSpec.contribGain);
      rewards.push(`貢献度+${rewardSpec.contribGain}`);
    }
    return rewards;
  }

  /**
   * 道中探索を1歩進め、情景・熟練度連動イベント・連鎖/はぐれ/隠し発見判定を実行する
   */
  _advanceExploreStep() {
    const regionId = this.state.currentRegionId || "arcadia";
    const region = getRegionById(regionId);
    const spot = getSpotById(this.state.currentSpotId);
    const spotName = spot ? spot.name : region?.name || "街道";

    let text = "";

    // 1. 進行中の連鎖イベントを最優先で進める
    if (this.activeChain) {
      text = this._advanceChainStep(region, spot);
      this.lastExploreText = text;
      saveState(this.state);
      this._emit();
      return;
    }

    // 2. 発見済みのはぐれモンスターとの接触結果を解決する
    if (this.pendingStray) {
      text = this._resolveStrayMonster(region, spot);
      this.lastExploreText = text;
      saveState(this.state);
      this._emit();
      return;
    }

    this.exploreStep += 1;

    // 3. デバッグ誘発または1道中1回限定の特別イベント（連鎖 / はぐれモンスター）抽選
    const forced = this.debugForceExploreEvent;
    this.debugForceExploreEvent = null;
    const canRollSpecial =
      !forced &&
      !this.specialExploreRolled &&
      this.exploreStep >= Math.min(2, this.exploreTotalSteps);
    if (canRollSpecial) {
      this.specialExploreRolled = true;
    }

    const eligibleChains = CHAIN_EXPLORE_EVENTS.filter((c) => {
      const matchSpot = Array.isArray(c.spotIds) && c.spotIds.includes(spot?.id);
      const matchRegion = Array.isArray(c.regionIds) && c.regionIds.includes(regionId);
      return matchSpot || matchRegion;
    });

    let triggeredChain = null;
    if (forced === "chain") {
      const chainPool = eligibleChains.length > 0 ? eligibleChains : CHAIN_EXPLORE_EVENTS;
      const filteredPool =
        chainPool.length > 1 && this.lastDebugChainId
          ? chainPool.filter((c) => c.id !== this.lastDebugChainId)
          : chainPool;
      triggeredChain = filteredPool[Math.floor(Math.random() * filteredPool.length)];
      this.lastDebugChainId = triggeredChain ? triggeredChain.id : null;
    } else if (
      canRollSpecial &&
      eligibleChains.length > 0 &&
      Math.random() < (SPECIAL_EXPLORE_RATES.chainPerExplore || 0.018)
    ) {
      const totalWeight = eligibleChains.reduce((sum, c) => sum + (c.triggerChance || 0.01), 0);
      let roll = Math.random() * totalWeight;
      triggeredChain = eligibleChains[0];
      for (const c of eligibleChains) {
        roll -= c.triggerChance || 0.01;
        if (roll <= 0) {
          triggeredChain = c;
          break;
        }
      }
    }

    if (triggeredChain) {
      this.activeChain = {
        event: triggeredChain,
        stepIndex: 0,
        forceComplete: forced === "chain"
      };
      text = this._advanceChainStep(region, spot);
      this.lastExploreText = text;
      saveState(this.state);
      this._emit();
      return;
    }

    if (
      forced === "stray" ||
      (canRollSpecial && Math.random() < (SPECIAL_EXPLORE_RATES.strayPerExplore || 0.025))
    ) {
      const eligibleStrays = STRAY_MONSTER_PATTERNS.filter(
        (s) => !s.regionIds || s.regionIds.length === 0 || s.regionIds.includes(regionId)
      );
      const pool = eligibleStrays.length > 0 ? eligibleStrays : STRAY_MONSTER_PATTERNS;
      const pattern = pool[Math.floor(Math.random() * pool.length)];
      this.pendingStray = { pattern };
      this.lastExploreWasSpecial = true;
      this.lastExploreSpecialTitle = "✨ はぐれ魔物";
      text = `${pattern.icon} ${pattern.discoverText}`;
      appendBattleLog(this.state, text, "special");
      this.lastExploreText = text;
      saveState(this.state);
      this._emit();
      return;
    }

    // 4. 通常道中ステップ
    this.lastExploreWasSpecial = false;
    this.lastExploreSpecialTitle = null;
    if (this.exploreStep === 1) {
      const scenery = getRegionScenery(regionId);
      text = `${scenery.icon} ${scenery.text.replace("{spot}", spotName)}`;
      processPartyActionTags(this.state, this.state.party || [], ["adventure:explore"], 1, {
        silentGainLog: true
      });
      appendBattleLog(this.state, text, "explore");
    } else if (this.exploreStep === 2) {
      const partyLen = (this.state.party || []).length;
      if (partyLen >= 2 && Math.random() < 0.42) {
        text =
          Math.random() < 0.65
            ? this._runPartyCoopEvent(region, spot)
            : this._runRegionPartyBanter(region, spot);
      } else {
        text = this._runAdventureExploreEvent(region, spot);
      }
    } else if (this.exploreStep === 3) {
      const partyLen = (this.state.party || []).length;
      if (partyLen >= 2 && Math.random() < 0.42) {
        text =
          (Math.random() < 0.35 ? this._runMentorTrainingEvent() : null) ||
          this._runPartyPairTrainingEvent();
      } else {
        text = this._runCombatTrainingEvent();
      }
    } else {
      if (Math.random() < 0.5) {
        const partyLen = (this.state.party || []).length;
        if (partyLen >= 2 && Math.random() < 0.42) {
          text =
            Math.random() < 0.65
              ? this._runPartyCoopEvent(region, spot)
              : this._runRegionPartyBanter(region, spot);
        } else {
          text = this._runAdventureExploreEvent(region, spot);
        }
      } else {
        text = ENCOUNTER_PRELUDES[Math.floor(Math.random() * ENCOUNTER_PRELUDES.length)];
        appendBattleLog(this.state, text, "explore");
      }
    }

    if (this.exploreStep >= this.exploreTotalSteps) {
      this._checkDiscoveryDrops(spot);
    }

    this.lastExploreText = text;
    saveState(this.state);
    this._emit();
  }

  /**
   * 多段階連鎖イベントを1段階進める
   * @param {object|undefined} region
   * @param {object|undefined} spot
   * @returns {string}
   */
  _advanceChainStep(region, spot) {
    const chain = this.activeChain;
    if (!chain) return "";
    const { event, stepIndex, forceComplete } = chain;
    const step = event.steps[stepIndex];
    recordChainProgress(this.state, event.id, stepIndex + 1);
    this.lastExploreWasSpecial = true;
    this.lastExploreSpecialTitle = `✨ 連鎖：${event.name}`;
    const party = this.state.party || [];
    const leadChar = party[Math.floor(Math.random() * party.length)];

    let gainedAll = [];
    const stepExp = Math.max(1, step.exp || 1);
    if (step.tags && step.tags.length > 0 && party.length > 0) {
      const targets = step.allParty ? party : leadChar ? [leadChar] : [];
      gainedAll = processPartyActionTags(this.state, targets, step.tags, stepExp, {
        silentGainLog: true
      });
    }

    const baseText = step.text.replace("{name}", leadChar ? leadChar.name : "アレン");
    const gainSuffix = this._formatMasteryGainSuffix(gainedAll, {
      isPartyAll: Boolean(step.allParty) && party.length >= 2,
      isRareBonus: true
    });

    // 案B：最終段階が試練の幻影レア敵との戦闘になる分岐
    if (step.battleTrigger) {
      this.forcedRareEnemyId = step.battleTrigger.enemyId;
      this.pendingTrialReward = {
        chainName: event.name,
        ...(step.battleTrigger.victoryReward || {})
      };
      this.activeChain = null;
      this.exploreStep = this.exploreTotalSteps;
      const msg = `${step.icon} ${baseText}${gainSuffix}`;
      appendBattleLog(this.state, msg, "warning");
      return msg;
    }

    if (step.contribGain && region?.id) {
      addRegionContrib(this.state, region.id, step.contribGain);
    }

    const rewardNotes = this._grantChainOrTrialReward(step.reward, region, spot);
    const rwStr = rewardNotes.length > 0 ? `（獲得：${rewardNotes.join(" / ")}）` : "";

    const hasNext = stepIndex + 1 < event.steps.length;
    const masteryId = step.continueMasteryId || event.continueMasteryId;
    const maxRank = masteryId
      ? Math.max(0, ...party.map((c) => getMasteryRank(this.state, c, masteryId)))
      : 0;
    const perRankBonus = step.continueBonusPerRank ?? event.continueBonusPerRank ?? 0.008;
    const masteryBonus = Math.min(0.12, maxRank * perRankBonus);
    const expLoreBonus =
      (getPartyMasteryPassiveTotal(this.state, "chain_continue_pct", 12) +
        (getCaravanBonuses(this.state).chainContinuePct || 0)) /
      100;
    const baseChance = step.continueChance ?? 0.42;
    const effectiveChance = Math.min(0.85, baseChance + masteryBonus + expLoreBonus);
    const roll = Math.random();
    const continues = hasNext && (forceComplete || roll < effectiveChance);
    const savedByMastery = continues && !forceComplete && roll >= baseChance;

    let msg = `${step.icon} ${baseText}${rwStr}${gainSuffix}`;
    if (continues) {
      chain.stepIndex += 1;
      if (savedByMastery && masteryId) {
        const masteryDef = getMasteryById(masteryId);
        if (masteryDef) {
          msg += `（${masteryDef.name}の勘が冴えた！）`;
        }
      }
      if (step.continueText) {
        msg += ` ${step.continueText}`;
      }
    } else {
      this.activeChain = null;
      if (hasNext && step.endText) {
        msg += ` ${step.endText}`;
      }
    }

    appendBattleLog(this.state, msg, "special");
    return msg;
  }

  /**
   * はぐれモンスターとの接触結果（友好 or 敵対レア戦）を解決する
   * @param {object|undefined} region
   * @param {object|undefined} spot
   * @returns {string}
   */
  _resolveStrayMonster(region, spot) {
    const pending = this.pendingStray;
    this.pendingStray = null;
    if (!pending) return "";
    const { pattern } = pending;
    recordStrayEncounter(this.state, pattern.id);
    this.lastExploreWasSpecial = true;
    this.lastExploreSpecialTitle = "✨ はぐれ魔物";

    const isFriendly = Math.random() < (pattern.friendlyRate ?? 0.4);
    if (isFriendly) {
      const friendlyExp = Math.max(1, pattern.friendlyExp || 4);
      const gainedAll = processPartyActionTags(
        this.state,
        this.state.party || [],
        [pattern.friendlyTag || "adventure:appraise"],
        friendlyExp,
        { silentGainLog: true }
      );
      const notes = [];
      if (pattern.friendlyGoldMult) {
        const gold = Math.max(
          10,
          Math.round((spot?.recommended_lv || 1) * 4 * pattern.friendlyGoldMult)
        );
        this.state.gold += gold;
        notes.push(`+${gold} G`);
      }
      const noteStr = notes.length > 0 ? `（${notes.join(" / ")}）` : "";
      const gainSuffix = this._formatMasteryGainSuffix(gainedAll, {
        isPartyAll: (this.state.party?.length || 0) >= 2,
        isRareBonus: true
      });
      const msg = `${pattern.icon}【友好】${pattern.friendlyText}${noteStr}${gainSuffix}`;
      appendBattleLog(this.state, msg, "special");
      return msg;
    }

    this.forcedRareEnemyId = pattern.enemyId;
    this.exploreStep = this.exploreTotalSteps;
    const msg = `⚔️【敵対】${pattern.hostileText}`;
    appendBattleLog(this.state, msg, "warning");
    return msg;
  }

  /**
   * 冒険・生活熟練度に連動した道中プチイベントを実行する
   * @param {object|undefined} region
   * @param {object|undefined} spot
   * @returns {string}
   */
  _runAdventureExploreEvent(region, spot) {
    const party = this.state.party || [];
    const char = party[Math.floor(Math.random() * party.length)];
    if (!char) return "🧭 周囲の様子をうかがいながら進んだ。";

    const totalW = ADVENTURE_EXPLORE_EVENTS.reduce((s, e) => s + (e.weight || 1), 0);
    let roll = Math.random() * totalW;
    let ev = ADVENTURE_EXPLORE_EVENTS[0];
    for (const entry of ADVENTURE_EXPLORE_EVENTS) {
      roll -= entry.weight || 1;
      if (roll <= 0) {
        ev = entry;
        break;
      }
    }

    const rank = getMasteryRank(this.state, char, ev.masteryId);
    const tier = pickTierForRank(ev.tiers, rank);
    const gained = processActionTags(this.state, char, [ev.triggerTag], 1, {
      silentGainLog: true
    });

    const rewards = this._grantExploreMiniRewards(tier, region, spot);

    const body = tier.text.replace("{name}", char.name);
    const rewardSuffix = rewards.length > 0 ? `（${rewards.join(" / ")}）` : "";
    const gainSuffix = this._formatMasteryGainSuffix(gained);
    const msg = `${ev.icon} ${body}${rewardSuffix}${gainSuffix}`;
    appendBattleLog(this.state, msg, "explore");
    return msg;
  }

  /**
   * 複数パーティ（2人以上）で発生する全員協力の道中コモンイベントを実行する
   * @param {object|undefined} region
   * @param {object|undefined} spot
   * @returns {string}
   */
  _runPartyCoopEvent(region, spot) {
    const party = this.state.party || [];
    if (party.length < 2) {
      return this._runAdventureExploreEvent(region, spot);
    }

    const totalW = PARTY_COOP_EVENTS.reduce((s, e) => s + (e.weight || 1), 0);
    let roll = Math.random() * totalW;
    let ev = PARTY_COOP_EVENTS[0];
    for (const entry of PARTY_COOP_EVENTS) {
      roll -= entry.weight || 1;
      if (roll <= 0) {
        ev = entry;
        break;
      }
    }

    const gainedAll = processPartyActionTags(this.state, party, ev.triggerTags || [], 1, {
      silentGainLog: true
    });

    const lead = party[Math.floor(Math.random() * party.length)];
    const template = ev.texts[Math.floor(Math.random() * ev.texts.length)];
    const body = template.replace("{lead}", lead ? lead.name : "一行");
    const rewards = this._grantExploreMiniRewards(ev.reward, region, spot);
    const rewardSuffix = rewards.length > 0 ? `（${rewards.join(" / ")}）` : "";
    const gainSuffix = this._formatMasteryGainSuffix(gainedAll, { isPartyAll: true });
    const msg = `${ev.icon} ${body}${rewardSuffix}${gainSuffix}`;
    appendBattleLog(this.state, msg, "explore");
    return msg;
  }

  /**
   * 滞在国ごとのご当地パーティ掛け合いイベント（2人以上）を実行する
   * @param {object|undefined} region
   * @param {object|undefined} spot
   * @returns {string}
   */
  _runRegionPartyBanter(region, spot) {
    const party = this.state.party || [];
    const pair = this._pickTwoDistinctMembers(party);
    if (!pair) {
      return this._runAdventureExploreEvent(region, spot);
    }
    const regionId = region?.id || "arcadia";
    const pool = REGION_PARTY_BANTER[regionId] || REGION_PARTY_BANTER.arcadia;
    const entry = pool[Math.floor(Math.random() * pool.length)];

    const gainedAll = processPartyActionTags(this.state, party, entry.triggerTags || [], 1, {
      silentGainLog: true
    });

    const spotName = spot?.name || region?.name || "街道";
    const body = entry.text
      .replace("{name1}", pair[0].name)
      .replace("{name2}", pair[1].name)
      .replace("{spot}", spotName);
    const rewards = this._grantExploreMiniRewards(entry.reward, region, spot);
    const rewardSuffix = rewards.length > 0 ? `（${rewards.join(" / ")}）` : "";
    const gainSuffix = this._formatMasteryGainSuffix(gainedAll, { isPartyAll: true });
    const msg = `${entry.icon || "🤝"} ${body}${rewardSuffix}${gainSuffix}`;
    appendBattleLog(this.state, msg, "explore");
    return msg;
  }

  /**
   * 2人ペアの掛け合い鍛錬（模擬戦／連携打ち合わせ）を実行する
   * @returns {string}
   */
  _runPartyPairTrainingEvent() {
    const pair = this._pickTwoDistinctMembers(this.state.party || []);
    if (!pair) {
      return this._runCombatTrainingEvent();
    }
    const [c1, c2] = pair;
    const w1 = this._getCharWeaponTrainingInfo(c1);
    const w2 = this._getCharWeaponTrainingInfo(c2);
    const isTactics = Math.random() < 0.35;

    const tags1 = isTactics ? Array.from(new Set([...w1.tags, "action:reaction"])) : w1.tags;
    const tags2 = isTactics ? Array.from(new Set([...w2.tags, "action:reaction"])) : w2.tags;

    const g1 = processActionTags(this.state, c1, tags1, 1, { silentGainLog: true });
    const g2 = processActionTags(this.state, c2, tags2, 1, { silentGainLog: true });

    const templates = isTactics ? PAIR_TACTICS_TEMPLATES : PAIR_SPARRING_TEMPLATES;
    const body = templates[Math.floor(Math.random() * templates.length)]
      .replace("{name1}", c1.name)
      .replace("{name2}", c2.name)
      .replace("{weapon1}", w1.label)
      .replace("{weapon2}", w2.label);
    const gainSuffix = this._formatMasteryGainSuffix([], {
      perCharEntries: [
        { charName: c1.name, items: g1 },
        { charName: c2.name, items: g2 }
      ]
    });
    const msg = `🤝 ${body}${gainSuffix}`;
    appendBattleLog(this.state, msg, "explore");
    return msg;
  }

  /**
   * 熟練度ランク差（師弟関係）を活かした教え合いイベントを実行する（候補なし時はnull）
   * @returns {string | null}
   */
  _runMentorTrainingEvent() {
    const party = this.state.party || [];
    if (party.length < 2) return null;

    const baseMasteries = MASTERIES.filter((m) => !m.unlock_conditions && !m.shared);
    const candidates = [];
    for (const masteryDef of baseMasteries) {
      for (const mentor of party) {
        const mentorRank = mentor.masteries?.[masteryDef.id]?.rank || 0;
        if (mentorRank < 3) continue;
        for (const student of party) {
          if (student.id === mentor.id) continue;
          const studentRank = student.masteries?.[masteryDef.id]?.rank || 1;
          if (mentorRank - studentRank >= 2) {
            candidates.push({ mentor, student, masteryDef });
          }
        }
      }
    }

    if (candidates.length === 0) return null;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    const { mentor, student, masteryDef } = picked;

    const gMentor = grantMasteryExpById(this.state, mentor, masteryDef.id, 1, {
      silentGainLog: true
    });
    const gStudent = grantMasteryExpById(this.state, student, masteryDef.id, 2, {
      silentGainLog: true
    });

    const catKey = masteryDef.category === "adventure" ? "adventure" : "combat";
    const templates = MENTOR_TRAINING_TEMPLATES[catKey];
    const body = templates[Math.floor(Math.random() * templates.length)]
      .replace("{mentor}", mentor.name)
      .replace("{student}", student.name)
      .replace("{mastery}", masteryDef.name);
    const gainSuffix = this._formatMasteryGainSuffix([], {
      sharedMasteryName: masteryDef.name,
      perCharEntries: [
        { charName: mentor.name, items: gMentor ? [gMentor] : [] },
        { charName: student.name, items: gStudent ? [gStudent] : [] }
      ]
    });
    const msg = `🤝 ${body}${gainSuffix}`;
    appendBattleLog(this.state, msg, "explore");
    return msg;
  }

  /**
   * 戦闘・魔法・上位複合熟練度に連動した道中の鍛錬フレーバーを実行する（属性武器対応）
   * @returns {string}
   */
  _runCombatTrainingEvent() {
    const party = this.state.party || [];
    const char = party[Math.floor(Math.random() * party.length)];
    if (!char) return "⚔️ 武器と呼吸を整え、次の遭遇に備えた。";

    const mainWeapon = char.equipment?.main_weapon;
    const weaponEl = getEquipmentElement(mainWeapon);
    if (
      mainWeapon &&
      weaponEl &&
      weaponEl !== "none" &&
      WEAPON_ELEMENT_TRAINING_TEXTS[weaponEl] &&
      Math.random() < 0.45
    ) {
      const elEntry = WEAPON_ELEMENT_TRAINING_TEXTS[weaponEl];
      const info = this._getCharWeaponTrainingInfo(char);
      const gained = processActionTags(this.state, char, info.tags, 1, {
        silentGainLog: true
      });
      const template = elEntry.texts[Math.floor(Math.random() * elEntry.texts.length)];
      const body = template.replace("{name}", char.name).replace("{weapon}", info.label);
      const gainSuffix = this._formatMasteryGainSuffix(gained);
      const msg = `${elEntry.icon} ${body}${gainSuffix}`;
      appendBattleLog(this.state, msg, "explore");
      return msg;
    }

    const equipTagSet = new Set(this._getCharWeaponTrainingInfo(char).tags);
    const matching = COMBAT_TRAINING_EVENTS.filter(
      (ev) => (char.masteries?.[ev.masteryId]?.rank || 0) >= 1
    );
    const equippedMatching = matching.filter((ev) =>
      (ev.triggerTags || []).some((t) => equipTagSet.has(t))
    );
    const pool =
      equippedMatching.length > 0 && Math.random() < 0.55
        ? equippedMatching
        : matching.length > 0
          ? matching
          : [COMBAT_TRAINING_EVENTS[0]];
    const ev = pool[Math.floor(Math.random() * pool.length)];
    const gained = processActionTags(this.state, char, ev.triggerTags, 1, {
      silentGainLog: true
    });

    const template = ev.texts[Math.floor(Math.random() * ev.texts.length)];
    const gainSuffix = this._formatMasteryGainSuffix(gained);
    const msg = `${ev.icon} ${template.replace("{name}", char.name)}${gainSuffix}`;
    appendBattleLog(this.state, msg, "explore");
    return msg;
  }

  /**
   * はぐれモンスター（レア敵）を現在のスポット推奨レベルに合わせてスケーリング生成する
   * @param {object} template
   * @param {number} targetLv
   * @returns {object}
   */
  _scaleRareEnemyTemplate(template, targetLv) {
    const lvScale = 1 + Math.max(0, targetLv - 1) * 0.22;
    return {
      ...template,
      level: targetLv,
      stats: {
        ...template.stats,
        HP: Math.max(10, Math.round(template.stats.HP * lvScale)),
        ATK: Math.round(template.stats.ATK * lvScale),
        DEF: Math.round(template.stats.DEF * lvScale),
        MATK: Math.round(template.stats.MATK * lvScale),
        MDEF: Math.round(template.stats.MDEF * lvScale),
        SPD: Math.round(template.stats.SPD + targetLv * 0.5),
        TEC: Math.round(template.stats.TEC + targetLv * 0.4)
      },
      exp: Math.round((template.exp || 50) * lvScale),
      gold: Math.round((template.gold || 50) * lvScale)
    };
  }

  /**
   * 新しい戦闘を開始する（1戦ごとにパーティHP/MP・状態異常はリセット）
   * @param {{ forcedRareEnemyId?: string|null }} [options={}]
   */
  startNewBattle(options = {}) {
    this.state.battleCount += 1;
    this.turn = 0;
    this.phase = "fighting";
    this.pendingActorId = null;

    const spot = getSpotById(this.state.currentSpotId);
    const rareId = options.forcedRareEnemyId || this.forcedRareEnemyId;
    this.forcedRareEnemyId = null;
    this.activeTrialReward = this.pendingTrialReward || null;
    this.pendingTrialReward = null;

    const templates = [];
    if (rareId) {
      const rareRaw = getEnemyById(rareId);
      if (rareRaw) {
        const targetLv = Math.max(1, spot?.recommended_lv || 1);
        templates.push(
          rareRaw.scale_to_spot ? this._scaleRareEnemyTemplate(rareRaw, targetLv) : rareRaw
        );
      }
    }
    if (templates.length === 0) {
      const count = this._rollEnemyCount(false);
      for (let i = 0; i < count; i++) {
        templates.push(this._pickEnemyFromSpot(spot));
      }
    }

    this.allies = this.state.party.map((char) => this._createAllyRuntime(char));
    const fieldSecretDepth = supportsSecretDepth(spot)
      ? getSelectedSecretDepth(this.state, spot.id)
      : 0;
    this.enemies = this._instantiateEnemies(templates, {
      idPrefix: "fld",
      isElite: false,
      isBoss: false,
      isDungeon: false,
      isSecretRealm: Boolean(spot?.is_secret_realm),
      isCaravanRoute: Boolean(spot?.is_caravan_route),
      supportsDepth: supportsSecretDepth(spot),
      secretDepth: fieldSecretDepth,
      targetLevel:
        spot?.is_secret_realm || spot?.is_caravan_route ? spot.recommended_lv || 75 : null
    });
    this.selectedTargetId = this.enemies[0]?.id || null;

    const isRareBattle = this.enemies.some((e) => e.isRare);
    const isTrialBattle = Boolean(this.activeTrialReward);
    let enemySummary = "";
    if (this.enemies.length === 1) {
      enemySummary = `${this.enemies[0].name}(Lv.${this.enemies[0].level})`;
    } else {
      const counts = new Map();
      for (const e of this.enemies) {
        counts.set(e.name, (counts.get(e.name) || 0) + 1);
      }
      enemySummary = Array.from(counts.entries())
        .map(([name, n]) => (n > 1 ? `${name}×${n}` : name))
        .join("・");
    }

    appendBattleLog(
      this.state,
      isTrialBattle
        ? `⚔️── 試練の幻影【${enemySummary}】が現れた！ ──⚔️`
        : isRareBattle
        ? `✨── レア敵【${enemySummary}】が現れた！ ──✨`
        : `── ${enemySummary} が現れた！ ──`,
      isRareBattle ? "special" : "system"
    );
    this._emit();
  }

  /**
   * PT人数+1体（上限4体）までの範囲で敵出現数を抽選する
   * @param {boolean} isElite
   * @returns {number}
   */
  _rollEnemyCount(isElite = false) {
    const maxCount = Math.max(1, Math.min(4, (this.state.party?.length || 1) + 1));
    if (maxCount <= 1) return 1;
    if (maxCount === 2) {
      if (isElite) return 2;
      return Math.random() < 0.62 ? 1 : 2;
    }

    const minCount = isElite ? 2 : 1;
    const weights = [];
    for (let n = minCount; n <= maxCount; n++) {
      const w = n === 1 ? 25 : n === maxCount ? 30 : 40;
      weights.push({ n, w });
    }
    const total = weights.reduce((s, e) => s + e.w, 0);
    let roll = Math.random() * total;
    for (const entry of weights) {
      roll -= entry.w;
      if (roll <= 0) return entry.n;
    }
    return minCount;
  }

  /**
   * 敵テンプレート配列からランタイム敵ユニットを生成する（同種複数時はA/B/Cを付与）
   * 通常フィールドは現状維持。ダンジョン・ボス・秘境のみ速度・攻撃力・防御貫通を強化し、
   * 秘境の雑魚敵は推奨Lv（Lv.75〜105）へ自動スケーリングする。
   * @param {Array<object>} templates
   * @param {{ idPrefix: string, isElite: boolean, isBoss: boolean, isDungeon?: boolean, isSecretRealm?: boolean, targetLevel?: number|null }} options
   * @returns {Array<object>}
   */
  _instantiateEnemies(templates, options) {
    const countsByTemplate = {};
    for (const t of templates) {
      countsByTemplate[t.id] = (countsByTemplate[t.id] || 0) + 1;
    }
    const seenByTemplate = {};
    const letters = ["A", "B", "C", "D", "E"];
    const eliteMult = options.isElite ? 1.2 : 1.0;
    const isDungeon = Boolean(options.isDungeon);
    const isSecretRealm = Boolean(options.isSecretRealm);
    const isBabel = Boolean(options.isBabel);
    const babelFloor = isBabel ? Math.max(1, Number(options.babelFloor) || 1) : 0;
    const babelScaling = isBabel ? getBabelFloorScaling(babelFloor) : null;
    const secretDepth =
      isSecretRealm || options.supportsDepth
        ? Math.max(0, Math.min(SECRET_DEPTH_CONFIG.maxDepth, Number(options.secretDepth) || 0))
        : 0;
    const depthMults = secretDepth > 0 ? getSecretDepthMultipliers(secretDepth) : null;
    const targetLevel = options.targetLevel || null;

    return templates.map((template, index) => {
      const idx = seenByTemplate[template.id] || 0;
      seenByTemplate[template.id] = idx + 1;
      const suffix = countsByTemplate[template.id] > 1 ? letters[idx] || String(idx + 1) : "";
      const isBossUnit = Boolean(template.is_boss || (options.isBoss && index === 0));
      const isBossEscort = Boolean(options.isBoss && !isBossUnit);
      const baseTplLv = template.level || 1;
      const effectiveEliteMult = options.isElite
        ? isDungeon && baseTplLv >= 24
          ? 1.45
          : isDungeon && baseTplLv >= 12
            ? 1.35
            : 1.2
        : 1.0;
      const scaleSecretMob = Boolean(
        (isSecretRealm || options.isCaravanRoute) && !isBossUnit && targetLevel
      );

      let effLv = baseTplLv;
      let maxHp = Math.round(template.stats.HP * effectiveEliteMult);
      let atk = Math.round(template.stats.ATK * effectiveEliteMult);
      let matk = Math.round(template.stats.MATK * effectiveEliteMult);
      let def = template.stats.DEF;
      let mdef = template.stats.MDEF;
      let spd = template.stats.SPD;
      let tec = template.stats.TEC;
      let exp = Math.round((template.exp || 20) * effectiveEliteMult);
      let gold = Math.round((template.gold || 10) * effectiveEliteMult);
      let baseName = options.isElite
        ? `強敵・${template.name}`
        : isBossEscort
          ? `護衛・${template.name}`
          : template.name;

      // 秘境の雑魚敵は推奨Lv（Lv.75〜105）相当へ自動スケーリング
      if (scaleSecretMob) {
        const baseLv = Math.max(1, template.level || 1);
        effLv = Math.max(baseLv, targetLevel);
        const lvRatio = effLv / baseLv;
        const hpGrowth = Math.pow(lvRatio, 1.05);
        const offGrowth = Math.pow(lvRatio, 0.92);
        const defGrowth = Math.pow(lvRatio, 0.85);
        const atkBase = Math.max(1, template.stats.ATK || 1);
        const matkBase = Math.max(1, template.stats.MATK || 1);
        const offMax = Math.max(atkBase, matkBase);
        const targetOffBase = effLv * 11.5;

        maxHp = Math.round(
          Math.max(template.stats.HP * hpGrowth, effLv * 75 + effLv * effLv * 0.45) * eliteMult
        );
        atk = Math.round(
          Math.max(atkBase * offGrowth, targetOffBase * (atkBase / offMax)) * eliteMult
        );
        matk = Math.round(
          Math.max(matkBase * offGrowth, targetOffBase * (matkBase / offMax)) * eliteMult
        );
        def = Math.max(Math.round((template.stats.DEF || 10) * defGrowth), Math.round(effLv * 5.2));
        mdef = Math.max(
          Math.round((template.stats.MDEF || 10) * defGrowth),
          Math.round(effLv * 5.0)
        );
        spd = Math.max(template.stats.SPD || 10, Math.round(55 + effLv * 1.7));
        tec = Math.max(template.stats.TEC || 10, Math.round(25 + effLv * 0.7));
        exp = Math.round(Math.max(template.exp || 20, effLv * 15) * eliteMult);
        gold = Math.round(Math.max(template.gold || 10, effLv * 11) * eliteMult);
        baseName = options.isElite
          ? isSecretRealm
            ? `秘境強敵・${template.name}`
            : `航路強敵・${template.name}`
          : isSecretRealm
            ? `秘境・${template.name}`
            : template.name;
      }

      // 通常フィールド以外のダンジョン・ボス・秘境のみ攻撃力・速度・防御貫通を強化
      let enemyDefIgnoreRate = 0;
      if (isDungeon || isBossUnit || isSecretRealm) {
        let offenseMult = 1.0;
        if (isSecretRealm && isBossUnit) {
          offenseMult = 1.35;
          spd = Math.max(spd, Math.round(70 + effLv * 1.95));
          enemyDefIgnoreRate = 0.35;
        } else if (isBossUnit) {
          if (!isBabel && effLv >= 33) {
            maxHp = Math.round(maxHp * 1.6);
            offenseMult = 1.78;
            spd = Math.max(spd, Math.round((spd + effLv * 1.75) * 1.15));
            spd = Math.round(spd * 1.28);
          } else if (!isBabel && effLv >= 21) {
            maxHp = Math.round(maxHp * 1.45);
            offenseMult = 1.7;
            spd = Math.max(spd, Math.round((spd + effLv * 1.75) * 1.15));
            spd = Math.round(spd * 1.22);
          } else if (!isBabel && effLv >= 11) {
            maxHp = Math.round(maxHp * 1.25);
            offenseMult = 1.58;
            spd = Math.max(spd, Math.round((spd + effLv * 1.75) * 1.15));
            spd = Math.round(spd * 1.15);
          } else {
            offenseMult = 1.45;
            spd = Math.max(spd, Math.round((spd + effLv * 1.75) * 1.15));
          }
          enemyDefIgnoreRate = 0.25;
        } else if (isSecretRealm) {
          offenseMult = 1.25;
          spd = Math.max(spd, Math.round(55 + effLv * 1.7));
          if (isBossEscort) {
            maxHp = Math.round(maxHp * 0.85);
          }
          enemyDefIgnoreRate = 0.25;
        } else {
          offenseMult = 1.32;
          spd = Math.max(spd, Math.round(spd + effLv * 1.45));
          if (isBossEscort && effLv >= 12) {
            maxHp = Math.round(maxHp * 1.15);
            spd = Math.round(spd * 1.1);
          }
          if (isDungeon && options.isElite && effLv >= 12) {
            spd = Math.round(spd * (effLv >= 24 ? 1.22 : 1.15));
          }
          enemyDefIgnoreRate = 0.15;
        }
        atk = Math.round(atk * offenseMult);
        matk = Math.round(matk * offenseMult);
      }

      // 秘境「覚醒深度（深度1〜5）」のスケーリング適用
      if (depthMults) {
        effLv += depthMults.levelAdd;
        maxHp = Math.round(maxHp * depthMults.hpMult);
        atk = Math.round(atk * depthMults.offenseMult);
        matk = Math.round(matk * depthMults.offenseMult);
        def = Math.round(def * depthMults.defenseMult);
        mdef = Math.round(mdef * depthMults.defenseMult);
        spd = Math.round(spd + depthMults.spdAdd);
        enemyDefIgnoreRate = Math.min(
          SECRET_DEPTH_CONFIG.maxDefIgnore || 0.65,
          enemyDefIgnoreRate + depthMults.defIgnoreAdd
        );
        exp = Math.round(exp * depthMults.expMult);
        gold = Math.round(gold * depthMults.goldMult);
        baseName = `[深${secretDepth}]${baseName}`;
      }

      // バベルの塔スケーリング（通常・中ボス・大ボス共通）
      if (isBabel && babelScaling) {
        effLv = babelScaling.targetLevel;
        if (isBossUnit) {
          const baseLv = Math.max(1, template.level || 1);
          const lvBoost = Math.max(0.85, effLv / baseLv);
          maxHp = Math.round(
            Math.max(template.stats.HP * lvBoost, effLv * 680) * babelScaling.hpScale * 0.9
          );
          atk = Math.round(
            Math.max(template.stats.ATK * Math.pow(lvBoost, 0.8), effLv * 11.2) *
              babelScaling.offenseScale
          );
          matk = Math.round(
            Math.max(template.stats.MATK * Math.pow(lvBoost, 0.8), effLv * 11.2) *
              babelScaling.offenseScale
          );
          def = Math.round(
            Math.max(template.stats.DEF * Math.pow(lvBoost, 0.72), effLv * 6.8) *
              babelScaling.defenseScale
          );
          mdef = Math.round(
            Math.max(template.stats.MDEF * Math.pow(lvBoost, 0.72), effLv * 6.6) *
              babelScaling.defenseScale
          );
        } else {
          maxHp = Math.round(Math.max(template.stats.HP, effLv * 85) * babelScaling.hpScale * 0.72);
          const atkBase = Math.max(1, template.stats.ATK || 1);
          const matkBase = Math.max(1, template.stats.MATK || 1);
          const offMax = Math.max(atkBase, matkBase);
          const targetOff = effLv * 11.5;
          atk = Math.round(
            Math.max(atkBase, targetOff * (atkBase / offMax)) * babelScaling.offenseScale
          );
          matk = Math.round(
            Math.max(matkBase, targetOff * (matkBase / offMax)) * babelScaling.offenseScale
          );
          def = Math.round(Math.max(template.stats.DEF, effLv * 5.2) * babelScaling.defenseScale);
          mdef = Math.round(Math.max(template.stats.MDEF, effLv * 5.0) * babelScaling.defenseScale);
        }
        spd = Math.max(template.stats.SPD || 10, Math.round(70 + effLv * 1.5 + babelScaling.spdAdd));
        tec = Math.max(template.stats.TEC || 10, Math.round(30 + effLv * 0.7));
        enemyDefIgnoreRate = Math.min(0.65, babelScaling.defIgnoreRate);
        exp = Math.round(Math.max(template.exp || 50, effLv * (isBossUnit ? 85 : 22)) * babelScaling.expMult);
        gold = Math.round(Math.max(template.gold || 40, effLv * (isBossUnit ? 70 : 18)) * babelScaling.goldMult);
        baseName = `[塔${babelFloor}F]${template.name}`;
      }

      const eStats = {
        ...template.stats,
        HP: maxHp,
        ATK: atk,
        MATK: matk,
        DEF: def,
        MDEF: mdef,
        SPD: spd,
        TEC: tec,
        critRate: 5 + tec * 0.2,
        critMult: 1.5
      };

      const traitCaps = {
        follow_up_pct: 50,
        assist_follow_pct: 45,
        counter_pct: 45,
        thorns_pct: 40,
        cover_pct: 45
      };
      const enemyTraits = {};
      if (template.traits && typeof template.traits === "object") {
        const depthBonus = depthMults && secretDepth > 0 ? secretDepth * 2 : 0;
        const babelBonus = isBabel && babelFloor >= 10 ? Math.min(12, Math.floor(babelFloor / 10) * 2) : 0;
        for (const [tKey, tVal] of Object.entries(template.traits)) {
          const cap = traitCaps[tKey] ?? 50;
          enemyTraits[tKey] = Math.min(cap, Math.round((Number(tVal) || 0) + depthBonus + babelBonus));
        }
      }

      return {
        id: `${template.id}_${options.idPrefix}_${this.state.battleCount}_${index}`,
        templateId: template.id,
        name: `${baseName}${suffix}`,
        side: "enemy",
        isBoss: isBossUnit,
        isRare: Boolean(template.is_rare),
        enemyDefIgnoreRate,
        level: effLv,
        element: template.element,
        weaknesses: template.weaknesses || [],
        resistances: template.resistances || [],
        traits: enemyTraits,
        stats: eStats,
        hp: maxHp,
        maxHp,
        mp: eStats.MP,
        maxMp: eStats.MP,
        ct: index * 8,
        statuses: [],
        buffs: [],
        charging: false,
        chargeTurnCount: 0,
        chargeInterval: template.charge_interval || 3,
        chargeSkillId: template.charge_skill_id || null,
        chargeWarning: template.charge_warning || "",
        exp,
        gold,
        equip_drop_rate: options.isBoss
          ? 1.0
          : (template.equip_drop_rate || 0.2) + (options.isElite ? 0.2 : 0),
        preferred_drops: template.preferred_drops || null,
        unique_drops: template.unique_drops || [],
        material_drops: template.material_drops || [],
        skills: template.skills || ["skill_enemy_tackle"]
      };
    });
  }

  /**
   * キャラクターから戦闘用スキル配列とスキル成長メタマップを構築する
   * @param {object} char
   * @returns {{ skills: Array<string>, skillMetaMap: Record<string, object> }}
   */
  _buildAllySkillState(char) {
    const entries = getCharacterCombatSkillEntries(char);
    const skillMetaMap = {};
    for (const e of entries) {
      skillMetaMap[e.skillId] = {
        source: e.source,
        level: e.level,
        growthScale: e.growthScale
      };
    }
    return {
      skills: entries.map((e) => e.skillId),
      skillMetaMap
    };
  }

  /**
   * スキル成長Lvと継承倍率に基づく威力・異常付与率ボーナスを算出する
   * @param {object} actor
   * @param {object} skill
   * @returns {{ powerMult: number, statusBonusPct: number }}
   */
  _getSkillGrowthMults(actor, skill) {
    if (!actor || actor.side !== "ally" || !skill) {
      return { powerMult: 1, statusBonusPct: 0 };
    }
    const meta = actor.skillMetaMap?.[skill.id];
    if (!meta || !meta.growthScale || meta.growthScale <= 0) {
      return { powerMult: 1, statusBonusPct: 0 };
    }
    const lvDelta = Math.max(0, (meta.level || 1) - 1);
    return {
      powerMult: 1 + lvDelta * SKILL_GROWTH_CONFIG.activePowerPctPerLv * meta.growthScale,
      statusBonusPct: lvDelta * SKILL_GROWTH_CONFIG.activeStatusPctPerLv * meta.growthScale
    };
  }

  /**
   * 使用したアクティブスキルの使い込みEXPを加算し、ランタイムのスキルLvを同期する
   * @param {object} actor
   * @param {object|undefined} charModel
   * @param {object|undefined} skill
   */
  _grantUsedSkillExp(actor, charModel, skill) {
    if (!charModel || !skill) return;
    const meta = actor?.skillMetaMap?.[skill.id];
    const source = meta ? meta.source : "job";
    grantSkillExp(this.state, charModel, skill.id, 1, source);
    if (meta && source !== "unique") {
      meta.level = getSkillLevelInfo(charModel, skill.id).level;
    }
  }

  /**
   * 味方ランタイムユニットを生成する
   * @param {object} char
   * @returns {object}
   */
  _createAllyRuntime(char) {
    const stats = calculateCharacterStats(char);
    const job = getJobById(char.jobId);
    const { skills, skillMetaMap } = this._buildAllySkillState(char);
    return {
      id: char.id,
      name: char.name,
      side: "ally",
      row: char.row,
      jobName: job ? job.name : "冒険者",
      level: char.level,
      jobLevel: char.jobLevels?.[char.jobId]?.level || 1,
      aiStrategy: char.aiStrategy,
      stats,
      hp: stats.HP,
      maxHp: stats.HP,
      mp: stats.MP,
      maxMp: stats.MP,
      ct: Math.min(80, Math.max(0, stats.initCtPct || 0)),
      statuses: [],
      buffs: [],
      defending: false,
      gutsUsed: false,
      shield: 0,
      lockOnTargetId: null,
      lockOnStacks: 0,
      bloodBladeCharge: 0,
      actionCount: 0,
      crescendoStacks: 0,
      hourglassBarrierUsed: false,
      skillCooldowns: {},
      skills,
      skillMetaMap
    };
  }

  /**
   * タイマー1ティックごとの処理
   */
  _tick() {
    if (!this.running) return;
    if (this.phase === "waiting_command") return;

    if (this.phase === "victory_wait" || this.phase === "defeat_wait") {
      this.startExploring();
      this._scheduleNextTick();
      return;
    }

    if (this.phase === "exploring") {
      if (this.activeChain || this.pendingStray || this.exploreStep < this.exploreTotalSteps) {
        this._advanceExploreStep();
      } else {
        this.startNewBattle(
          this.forcedRareEnemyId ? { forcedRareEnemyId: this.forcedRareEnemyId } : {}
        );
      }
      this._scheduleNextTick();
      return;
    }

    if (this.phase !== "fighting") {
      this.startExploring();
      this._scheduleNextTick();
      return;
    }

    const aliveAllies = this.allies.filter((u) => u.hp > 0);
    const aliveEnemies = this.enemies.filter((u) => u.hp > 0);
    if (aliveAllies.length === 0 || aliveEnemies.length === 0) {
      this._scheduleNextTick();
      return;
    }

    const actor = this._advanceTimeline([...aliveAllies, ...aliveEnemies]);
    if (!actor) {
      this._scheduleNextTick();
      return;
    }

    this.turn += 1;

    // 行動開始時の状態異常処理（炎上・スタン等）
    const canAct = this._processTurnStartStatuses(actor);
    if (this._checkBattleEnd()) {
      this._scheduleNextTick(true);
      this._emit();
      return;
    }

    if (!canAct) {
      this._tickDownStatuses(actor);
      this._scheduleNextTick();
      this._emit();
      return;
    }

    if (actor.side === "ally") {
      const isDungeonAuto =
        this.mode === "dungeon" &&
        !this.dungeonContext?.isBoss &&
        isRelicActive(this.state, "relic_dungeon_tactician");
      if (
        (this.mode === "dungeon" && !isDungeonAuto) ||
        ((this.mode === "field" || this.mode === "babel") && this.controlMode === "manual")
      ) {
        this.phase = "waiting_command";
        this.pendingActorId = actor.id;
        this._emit();
        return;
      }
      this._executeAllyAction(actor, aliveEnemies);
    } else {
      this._executeEnemyAction(actor, aliveAllies);
    }

    const ended = this._checkBattleEnd();
    this._scheduleNextTick(ended);
    this._emit();
  }

  /**
   * 勝敗判定を行い、終了していれば勝利/敗北処理を呼ぶ
   * @returns {boolean} 戦闘が終了したか
   */
  _checkBattleEnd() {
    if (this.enemies.every((e) => e.hp <= 0)) {
      this._handleVictory();
      return true;
    }
    if (this.allies.every((a) => a.hp <= 0)) {
      this._handleDefeat();
      return true;
    }
    return false;
  }

  /**
   * 行動タイムラインを進め、次に行動するユニットを返す
   * @param {Array} units
   * @returns {object|null}
   */
  _advanceTimeline(units) {
    let guard = 0;
    while (guard < 100) {
      guard += 1;
      const ready = units.filter((u) => u.ct >= 100);
      if (ready.length > 0) {
        ready.sort((a, b) => b.ct - a.ct || b.stats.SPD - a.stats.SPD);
        const actor = ready[0];
        actor.ct -= 100;
        return actor;
      }
      for (const u of units) {
        const statuses = u.statuses || [];
        let spdMult = 1.0;
        if (statuses.some((s) => s.id === "freeze")) spdMult *= 0.7;
        if (statuses.some((s) => s.id === "slow")) spdMult *= 0.75;
        u.ct += Math.max(1, Math.floor(u.stats.SPD * spdMult));
      }
    }
    return units[0] || null;
  }

  /**
   * 行動開始時の状態異常を処理する
   * @param {object} unit
   * @returns {boolean} 行動可能かどうか
   */
  _processTurnStartStatuses(unit) {
    if (unit.side === "ally") {
      unit.defending = false;
    }
    const partyMaxOffense =
      unit.side === "enemy"
        ? Math.max(
            20,
            ...(this.allies || []).map((a) => Math.max(a.stats?.ATK || 0, a.stats?.MATK || 0))
          )
        : 0;

    const burn = (unit.statuses || []).find((s) => s.id === "burn");
    if (burn && unit.hp > 0) {
      let burnDmg = Math.max(3, Math.round(unit.maxHp * 0.06));
      if (unit.side === "enemy") {
        burnDmg = unit.isBoss
          ? Math.max(3, Math.min(Math.round(partyMaxOffense * 1.35), Math.round(unit.maxHp * 0.025)))
          : Math.max(3, Math.min(Math.round(partyMaxOffense * 1.1), Math.round(unit.maxHp * 0.05)));
      }
      unit.hp = Math.max(0, unit.hp - burnDmg);
      appendBattleLog(
        this.state,
        `🔥 ${unit.name} は炎上で ${burnDmg} のダメージを受けた！（残HP:${unit.hp}）`,
        "enemy"
      );
      if (unit.hp <= 0) {
        return false;
      }
    }

    const poison = (unit.statuses || []).find((s) => s.id === "poison");
    if (poison && unit.hp > 0) {
      let poisonDmg = Math.max(3, Math.round(unit.maxHp * 0.05));
      if (unit.side === "enemy") {
        poisonDmg = unit.isBoss
          ? Math.max(3, Math.min(Math.round(partyMaxOffense * 1.2), Math.round(unit.maxHp * 0.02)))
          : Math.max(3, Math.min(Math.round(partyMaxOffense * 1.0), Math.round(unit.maxHp * 0.045)));
      }
      unit.hp = Math.max(0, unit.hp - poisonDmg);
      appendBattleLog(
        this.state,
        `☠ ${unit.name} は毒で ${poisonDmg} のダメージを受けた！（残HP:${unit.hp}）`,
        "enemy"
      );
      if (unit.hp <= 0) {
        return false;
      }
    }

    // 味方の行動開始時HP・MP再生OP処理
    if (unit.side === "ally" && unit.hp > 0) {
      const hpRegenPct = Math.min(25, unit.stats?.hpRegenPct || 0);
      const mpRegenFlat = unit.stats?.mpRegenFlat || 0;
      let hpGain = 0;
      let mpGain = 0;
      if (hpRegenPct > 0 && unit.hp < unit.maxHp) {
        const rawHp = Math.max(1, Math.round((unit.maxHp * hpRegenPct) / 100));
        hpGain = Math.min(unit.maxHp - unit.hp, rawHp);
        unit.hp += hpGain;
      }
      if (mpRegenFlat > 0 && unit.mp < unit.maxMp) {
        mpGain = Math.min(unit.maxMp - unit.mp, mpRegenFlat);
        unit.mp += mpGain;
      }
      if (hpGain > 0 && mpGain > 0) {
        appendBattleLog(
          this.state,
          `💚 ${unit.name} の再生効果！（HP+${hpGain} / MP+${mpGain}）`,
          "heal"
        );
      } else if (hpGain > 0) {
        appendBattleLog(
          this.state,
          `💚 ${unit.name} の再生効果！ HPが ${hpGain} 回復した（${unit.hp}/${unit.maxHp}）`,
          "heal"
        );
      } else if (mpGain > 0) {
        appendBattleLog(
          this.state,
          `💧 ${unit.name} の魔力再生！ MPが ${mpGain} 回復した（${unit.mp}/${unit.maxMp}）`,
          "heal"
        );
      }
    }

    const stun = (unit.statuses || []).find((s) => s.id === "stun");
    if (stun) {
      appendBattleLog(
        this.state,
        `💫 ${unit.name} はスタンしていて動けない！`,
        "system"
      );
      return false;
    }

    return true;
  }

  /**
   * 行動終了時に持続ターンを1減少させて期限切れを解除する（状態異常・一時バフ）
   * @param {object} unit
   */
  _tickDownStatuses(unit) {
    if (Array.isArray(unit.statuses) && unit.statuses.length > 0) {
      const remaining = [];
      for (const s of unit.statuses) {
        const nextDur = s.duration - 1;
        if (nextDur > 0) {
          remaining.push({ ...s, duration: nextDur });
        } else {
          const meta = getStatusMeta(s.id);
          appendBattleLog(
            this.state,
            `${unit.name} の【${meta ? meta.name : s.id}】が解除された。`,
            "system"
          );
        }
      }
      unit.statuses = remaining;
    }

    if (Array.isArray(unit.buffs) && unit.buffs.length > 0) {
      const remainingBuffs = [];
      for (const b of unit.buffs) {
        if (b.skipNextTick) {
          const { skipNextTick: _ignored, ...rest } = b;
          remainingBuffs.push(rest);
          continue;
        }
        const nextDur = b.duration - 1;
        if (nextDur > 0) {
          remainingBuffs.push({ ...b, duration: nextDur });
        } else {
          const meta = getBuffMeta(b.id);
          appendBattleLog(
            this.state,
            `${unit.name} の【${meta ? meta.name : b.id}】の効果が切れた。`,
            "system"
          );
        }
      }
      unit.buffs = remainingBuffs;
    }
  }

  /**
   * ユニットに一時バフを付与または持続ターン上書き更新する（無限スタックなし）
   * @param {object} unit
   * @param {string} buffId
   * @param {number} duration
   * @param {{ skipNextTick?: boolean }} [options]
   */
  _applyBuffToUnit(unit, buffId, duration, options = {}) {
    if (!unit || !buffId || unit.hp <= 0) return;
    if (!Array.isArray(unit.buffs)) unit.buffs = [];
    const { skipNextTick = false } = options || {};
    const dur = Math.max(1, Math.floor(Number(duration) || 2));
    const existing = unit.buffs.find((b) => b.id === buffId);
    if (existing) {
      existing.duration = Math.max(existing.duration, dur);
      if (skipNextTick) existing.skipNextTick = true;
    } else {
      const entry = { id: buffId, duration: dur };
      if (skipNextTick) entry.skipNextTick = true;
      unit.buffs.push(entry);
    }
  }

  /**
   * ユニットが保持する指定バフの効果値（%）を返す（敵側は控えめ値）
   * @param {object} unit
   * @param {string} buffId
   * @returns {number}
   */
  _getUnitBuffPct(unit, buffId) {
    if (!unit || !buffId || !Array.isArray(unit.buffs) || unit.buffs.length === 0) return 0;
    const active = unit.buffs.some((b) => b.id === buffId && b.duration > 0);
    if (!active) return 0;
    const meta = getBuffMeta(buffId);
    if (!meta) return 0;
    return unit.side === "enemy" ? meta.enemyValuePct || 0 : meta.allyValuePct || 0;
  }

  /**
   * 対象の状態異常とスキルのタグから発動するREACTIONSを検索する
   * @param {object} target
   * @param {object} skill
   * @returns {object|null}
   */
  _findReaction(target, skill) {
    return matchReaction(target, skill);
  }

  /**
   * スキルによる状態異常付与を試みる
   * @param {object} actor
   * @param {object} target
   * @param {object} skill
   */
  _tryApplyStatus(actor, target, skill) {
    if (!skill.apply_status || target.hp <= 0) return;
    const { id, chance, duration } = skill.apply_status;
    const bonusPct =
      actor.stats?.statusChanceBonusPct !== undefined
        ? actor.stats.statusChanceBonusPct
        : Math.min(20, Math.max(0, ((actor.stats?.TEC || 10) - 10) * 0.5));
    const { statusBonusPct } = this._getSkillGrowthMults(actor, skill);
    let finalChance = Math.min(0.98, chance + Math.max(0, (bonusPct + statusBonusPct) / 100));
    if (target.side === "ally" && (target.stats?.statusResistPct || 0) > 0) {
      finalChance *= 1 - Math.min(85, target.stats.statusResistPct) / 100;
    }
    if (target.side === "enemy") {
      if (target.isBoss) {
        finalChance *= 0.65;
      }
      const lvDiff = (target.level || 1) - (actor.level || 1);
      if (lvDiff > 0) {
        finalChance *= Math.max(0.5, 1 - lvDiff * 0.04);
      }
      finalChance = Math.max(0.05, finalChance);
    }

    if (Math.random() < finalChance) {
      this._applyStatusToUnit(target, id, duration || 2);
      if (actor.side === "ally" && actor.hp > 0) {
        const mpRec = actor.stats?.uniqueEffects?.onStatusMpRecover || 0;
        if (mpRec > 0 && actor.mp < actor.maxMp) {
          actor.mp = Math.min(actor.maxMp, actor.mp + mpRec);
        }
      }
    } else if (
      target.side === "ally" &&
      target.hp > 0 &&
      actor.hp > 0 &&
      (target.stats?.uniqueEffects?.statusResistCounter || 0) > 0 &&
      !(target.statuses || []).some((s) => s.id === "stun")
    ) {
      // ギミック紋章『鏡面呪返し』：敵の状態異常を弾いた時に即時反撃＆CT+15加速
      target.ct = Math.min(95, (target.ct || 0) + 15);
      appendBattleLog(
        this.state,
        `🪞【鏡面呪返し】${target.name} は異常を弾き返し、CT+15加速して反撃！`,
        "special"
      );
      this._performSingleCounter(target, actor, { isAssist: false, isChain: false });
    }
  }

  /**
   * 属性武器の付与属性による低確率（基本5%）状態異常付与を試みる
   * 魔法職の役割を残すため補正影響も控えめ・ボス/格上耐性あり
   * @param {object} actor
   * @param {object} target
   * @param {{ id: string, chance?: number, duration?: number }} wStatus
   */
  _tryApplyWeaponElementStatus(actor, target, wStatus) {
    if (!wStatus || !target || target.hp <= 0) return;
    const bonusPct =
      actor.stats?.statusChanceBonusPct !== undefined
        ? actor.stats.statusChanceBonusPct
        : Math.min(20, Math.max(0, ((actor.stats?.TEC || 10) - 10) * 0.5));
    let finalChance = Math.min(
      0.12,
      (wStatus.chance ?? 0.05) + (Math.max(0, bonusPct) / 100) * 0.2
    );
    if (target.side === "enemy") {
      if (target.isBoss) {
        finalChance *= 0.65;
      }
      const lvDiff = (target.level || 1) - (actor.level || 1);
      if (lvDiff > 0) {
        finalChance *= Math.max(0.5, 1 - lvDiff * 0.04);
      }
    }
    if (Math.random() < finalChance) {
      this._applyStatusToUnit(target, wStatus.id, wStatus.duration || 2);
    }
  }

  /**
   * 味方攻撃スキルへメイン武器の付与属性（無属性時）または同一属性共鳴（+10%）を適用する
   * @param {object|undefined} charModel
   * @param {object} skill
   * @returns {object}
   */
  _resolveAllyAttackSkill(charModel, skill) {
    if (!skill) return skill;
    const weaponElement = getEquipmentElement(charModel?.equipment?.main_weapon);
    const rawElement = skill.element || "none";
    if (rawElement === "none" && weaponElement !== "none") {
      return {
        ...skill,
        element: weaponElement,
        tags: Array.from(new Set([...(skill.tags || []), `element:${weaponElement}`])),
        _isWeaponImbued: true,
        _isResonance: false
      };
    }
    if (rawElement !== "none" && weaponElement === rawElement) {
      return {
        ...skill,
        _isWeaponImbued: false,
        _isResonance: true
      };
    }
    if (rawElement === "none" && isNonElementalMainWeapon(charModel?.equipment?.main_weapon)) {
      return {
        ...skill,
        _isWeaponImbued: false,
        _isResonance: false,
        _isNonElementalMastery: true
      };
    }
    return skill;
  }

  /**
   * ダメージ計算結果からログ用の弱点・耐性・共鳴タグ文字列を生成する
   * @param {{ affinity?: string, isResonance?: boolean }} result
   * @returns {string}
   */
  _formatAffinityLogTag(result) {
    if (!result) return "";
    let tag = "";
    if (result.isPrismAdapted) tag += "🔮【弱点変換】";
    if (result.isResonance) tag += "【共鳴】";
    if (result.affinity === "weak") tag += "【弱点!】";
    else if (result.affinity === "resist") tag += "【耐性】";
    return tag;
  }

  /**
   * ギミック紋章『連撃漸増』：スタックを加算する
   * @param {object} unit
   */
  _incrementCrescendo(unit) {
    if (!unit || unit.side !== "ally" || unit.hp <= 0) return;
    const per = unit.stats?.uniqueEffects?.crescendoDmgPct || 0;
    const maxStacks = unit.stats?.uniqueEffects?.crescendoMaxStacks || 5;
    if (per <= 0 || maxStacks <= 0) return;
    const prev = unit.crescendoStacks || 0;
    if (prev >= maxStacks) return;
    unit.crescendoStacks = Math.min(maxStacks, prev + 1);
    if (unit.crescendoStacks === maxStacks) {
      appendBattleLog(
        this.state,
        `🎵【漸増MAX】${unit.name} の連撃漸増が最大（与ダメ+${maxStacks * per}%）に到達！`,
        "special"
      );
    }
  }

  /**
   * ユニットに状態異常を付与（または持続延長）してログを出力する
   * @param {object} unit
   * @param {string} statusId
   * @param {number} duration
   */
  _applyStatusToUnit(unit, statusId, duration) {
    if (!Array.isArray(unit.statuses)) {
      unit.statuses = [];
    }
    const existing = unit.statuses.find((s) => s.id === statusId);
    if (existing) {
      existing.duration = Math.max(existing.duration, duration);
    } else {
      unit.statuses.push({ id: statusId, duration });
    }
    const meta = getStatusMeta(statusId);
    appendBattleLog(
      this.state,
      `${meta ? meta.icon : ""} ${unit.name} は【${meta ? meta.name : statusId}】状態になった！（${duration}T）`,
      "system"
    );
  }

  /**
   * 味方スキルのクールタイム（行動数）を返す（装備固有・強化エピソード固有は既定2T）
   * @param {object} actor
   * @param {object} skill
   * @returns {number}
   */
  _getSkillCooldownTurns(actor, skill) {
    if (!skill) return 0;
    if (Number(skill.cooldown_turns) > 0) {
      return Math.floor(Number(skill.cooldown_turns));
    }
    const meta = actor?.skillMetaMap?.[skill.id];
    if (meta?.source === "unique" || meta?.source === "innate" || meta?.source === "race") {
      return skill.cooldown_turns || 2;
    }
    return 0;
  }

  /**
   * 味方の行動終了時に既存クールタイムを減算し、使用スキルのクールタイムを設定する
   * @param {object} actor
   * @param {object|null} usedSkill
   */
  _advanceAllyCooldowns(actor, usedSkill) {
    if (!actor.skillCooldowns) {
      actor.skillCooldowns = {};
    }
    for (const [skId, rem] of Object.entries(actor.skillCooldowns)) {
      if (rem <= 1) {
        delete actor.skillCooldowns[skId];
      } else {
        actor.skillCooldowns[skId] = rem - 1;
      }
    }
    if (usedSkill && usedSkill.id) {
      const cd = this._getSkillCooldownTurns(actor, usedSkill);
      if (cd > 0) {
        actor.skillCooldowns[usedSkill.id] = cd;
      }
    }
    // ギミック紋章『星壁パルス結界』：指定行動数ごとに味方全員へ吸収障壁を展開
    actor.actionCount = (actor.actionCount || 0) + 1;
    const pulseEvery = Math.floor(actor.stats?.uniqueEffects?.pulseShieldEvery || 0);
    const pulsePct = actor.stats?.uniqueEffects?.pulseShieldPct || 0;
    if (pulseEvery > 0 && pulsePct > 0 && actor.actionCount % pulseEvery === 0 && actor.hp > 0) {
      let shielded = 0;
      for (const a of this.allies || []) {
        if (a.hp > 0) {
          this._grantAllyShield(a, Math.round(a.maxHp * (pulsePct / 100)));
          shielded += 1;
        }
      }
      if (shielded > 0) {
        appendBattleLog(
          this.state,
          `💠【星壁パルス】${actor.name} の紋章が共鳴し、味方全員へ吸収障壁を展開した！`,
          "special"
        );
      }
    }
  }

  /**
   * 味方の行動を実行する（自動AIまたは手動選択スキル）
   * @param {object} actor
   * @param {Array} aliveEnemies
   * @param {object|null} [forcedSkill]
   */
  _executeAllyAction(actor, aliveEnemies, forcedSkill = null) {
    const skill = forcedSkill || this._chooseAllySkill(actor, aliveEnemies);
    if (!skill) return;

    const effectiveMpCost = getEffectiveMpCost(actor, skill);
    if (effectiveMpCost > 0) {
      actor.mp = Math.max(0, actor.mp - effectiveMpCost);
    }

    if (skill.id && skill.id !== "skill_basic_attack" && skill.id !== "skill_defend") {
      if (!this.skillRotationCounts[actor.id]) {
        this.skillRotationCounts[actor.id] = {};
      }
      this.skillRotationCounts[actor.id][skill.id] =
        (this.skillRotationCounts[actor.id][skill.id] || 0) + 1;
    }

    const charModel = this.state.party.find((c) => c.id === actor.id);

    const combineCharTags = (baseTags = [], includeWeaponElement = false) => {
      if (!charModel) return baseTags;
      const nonWeaponSkillTags = (baseTags || []).filter((t) => !t.startsWith("weapon:"));
      const equipTags = this._getCharEquipMasteryTags(charModel);
      const weaponEl = includeWeaponElement
        ? getEquipmentElement(charModel.equipment?.main_weapon)
        : "none";
      const weaponElTags = weaponEl !== "none" ? [`element:${weaponEl}`] : [];
      const lowHpTags =
        actor.hp > 0 && actor.hp <= actor.maxHp * 0.35 ? ["action:low_hp"] : [];
      return Array.from(
        new Set([
          ...nonWeaponSkillTags,
          ...equipTags,
          ...weaponElTags,
          ...lowHpTags
        ])
      );
    };

    // 防御スキルの処理
    if (skill.is_defend) {
      actor.defending = true;
      const defendMpGain = (skill.mp_recover || 4) + (actor.stats?.defendMpBonus || 0);
      actor.mp = Math.min(actor.maxMp, actor.mp + defendMpGain);
      if (charModel) {
        processActionTags(this.state, charModel, combineCharTags(skill.tags || []), 1);
      }
      appendBattleLog(
        this.state,
        `🛡 ${actor.name} は身を固めて防御した！（被ダメ半減・MP+${defendMpGain}）`,
        "heal"
      );
      this._advanceAllyCooldowns(actor, skill);
      this._tickDownStatuses(actor);
      return;
    }

    // 回復スキルの処理（単体自己 / 味方単体 / 味方全体）
    if (skill.is_heal) {
      const aliveAllies = this.allies.filter((a) => a.hp > 0);
      let healTargets = [actor];
      if (skill.target === "all_allies" && aliveAllies.length > 0) {
        healTargets = aliveAllies;
      } else if (skill.target === "ally" && aliveAllies.length > 0) {
        const lowest = [...aliveAllies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        healTargets = [lowest || actor];
      }

      let totalActual = 0;
      let cleansedTotal = 0;
      const healPowerMult = 1 + (actor.stats?.healPowerPct || 0) / 100;
      const { powerMult: healGrowthMult } = this._getSkillGrowthMults(actor, skill);
      const healCtBonus = actor.stats?.uniqueEffects?.healTargetCtBonus || 0;
      const cleanseLimit =
        (skill.cleanse_status_count || 0) + (actor.stats?.uniqueEffects?.healCleanseCount || 0);
      for (const hTarget of healTargets) {
        const healAmount = Math.max(
          1,
          Math.round(
            (actor.stats.MATK * (skill.heal_rate || 1.0) +
              hTarget.maxHp * (skill.hp_pct_heal || 0)) *
              healPowerMult *
              healGrowthMult
          )
        );
        const beforeHp = hTarget.hp;
        hTarget.hp = Math.min(hTarget.maxHp, hTarget.hp + healAmount);
        totalActual += hTarget.hp - beforeHp;
        if (healCtBonus > 0 && hTarget.hp > 0) {
          hTarget.ct = Math.min(90, (hTarget.ct || 0) + healCtBonus);
        }
        if (cleanseLimit > 0 && Array.isArray(hTarget.statuses) && hTarget.statuses.length > 0) {
          const removed = hTarget.statuses.splice(0, cleanseLimit);
          cleansedTotal += removed.length;
        }
      }

      if (skill.mp_recover) {
        actor.mp = Math.min(actor.maxMp, actor.mp + skill.mp_recover);
      }
      if (skill.self_ct_bonus > 0) {
        actor.ct = Math.min(90, (actor.ct || 0) + skill.self_ct_bonus);
      }
      if (skill.party_ct_bonus > 0) {
        for (const a of this.allies || []) {
          if (a.hp > 0) {
            a.ct = Math.min(90, (a.ct || 0) + skill.party_ct_bonus);
          }
        }
      }
      if (charModel) {
        processActionTags(this.state, charModel, combineCharTags(skill.tags || []), 1);
        this._grantUsedSkillExp(actor, charModel, skill);
      }

      const bonusNotes = [];
      if (skill.self_ct_bonus > 0) bonusNotes.push(`次行動CT+${skill.self_ct_bonus}`);
      if (skill.party_ct_bonus > 0) bonusNotes.push(`全体CT+${skill.party_ct_bonus}`);
      if (healCtBonus > 0) bonusNotes.push(`対象CT+${healCtBonus}`);
      if (cleansedTotal > 0) bonusNotes.push(`異常${cleansedTotal}件浄化`);
      const ctNote = bonusNotes.length > 0 ? `（${bonusNotes.join("・")}）` : "";
      if (healTargets.length > 1) {
        appendBattleLog(
          this.state,
          `${actor.name} の【${skill.name}】！ 味方全体のHPを合計 ${totalActual} 回復した！${ctNote}`,
          "heal"
        );
      } else {
        const t = healTargets[0];
        appendBattleLog(
          this.state,
          `${actor.name} の【${skill.name}】！ ${t.name} のHPが ${totalActual} 回復した（${t.hp}/${t.maxHp}）${ctNote}`,
          "heal"
        );
      }
      this._advanceAllyCooldowns(actor, skill);
      this._tickDownStatuses(actor);
      return;
    }

    let effectiveSkill = this._resolveAllyAttackSkill(charModel, skill);

    const targets =
      effectiveSkill.target === "all"
        ? aliveEnemies.filter((e) => e.hp > 0)
        : [this._pickAllyTarget(aliveEnemies, effectiveSkill, Boolean(forcedSkill))];

    // ギミック紋章『万華鏡プリズム』：無属性攻撃を敵の弱点属性へ自動変換
    if (
      (actor.stats?.uniqueEffects?.weaknessAdapt || 0) > 0 &&
      (!skill.element || skill.element === "none") &&
      targets[0]?.weaknesses?.length > 0
    ) {
      const weakEl = targets[0].weaknesses[0];
      effectiveSkill = {
        ...effectiveSkill,
        element: weakEl,
        tags: Array.from(new Set([...(effectiveSkill.tags || []), `element:${weakEl}`])),
        _isPrismAdapted: true,
        _isNonElementalMastery: false
      };
    }

    const mpGain = (skill.mp_recover || 0) + 1;
    actor.mp = Math.min(actor.maxMp, actor.mp + mpGain);

    // 行動タグ＋装備武器/盾タグ＋武器付与属性タグで熟練度EXPを加算＆スキル使い込み成長
    if (charModel) {
      processActionTags(this.state, charModel, combineCharTags(effectiveSkill.tags || [], true), 1);
      this._grantUsedSkillExp(actor, charModel, skill);
      actor.stats = calculateCharacterStats(charModel);
    }

    const elemTag =
      effectiveSkill.element && effectiveSkill.element !== "none"
        ? `[${ELEMENT_LABELS[effectiveSkill.element] || effectiveSkill.element}]`
        : "";

    // 背水スキルなどの発動時HP消費（最低HP1残す）
    if (skill.self_hp_cost_pct > 0 && actor.hp > 1) {
      const hpCost = Math.min(
        actor.hp - 1,
        Math.max(1, Math.round(actor.maxHp * skill.self_hp_cost_pct))
      );
      actor.hp -= hpCost;
      appendBattleLog(
        this.state,
        `🩸 ${actor.name} は【${skill.name}】の代償にHP ${hpCost} を消費した！（残HP:${actor.hp}/${actor.maxHp}）`,
        "warning"
      );
    }

    let totalDealtDmg = 0;
    let killedCount = 0;
    let triggeredCrit = false;
    let triggeredReaction = false;
    let triggeredBellHeal = false;
    let triggeredStarPursuit = false;
    const grantedBuffIds = new Set();
    const hitCount = Math.max(1, Number(effectiveSkill.hits) || 1);
    const attackedTargets = [];

    // 敵の守護（かばう）：単体攻撃かつ複数敵生存時に1回のみ肩代わり
    let enemyCoveredId = null;
    if (effectiveSkill.target !== "all" && targets.length === 1 && targets[0]) {
      const origTarget = targets[0];
      const coverCandidates = aliveEnemies
        .filter(
          (e) =>
            e.id !== origTarget.id &&
            e.hp > 0 &&
            !(e.statuses || []).some((s) => s.id === "stun") &&
            (e.traits?.cover_pct || 0) > 0
        )
        .sort((a, b) => (b.traits?.cover_pct || 0) - (a.traits?.cover_pct || 0));
      for (const guardEnemy of coverCandidates) {
        const coverChance = Math.min(45, guardEnemy.traits?.cover_pct || 0);
        if (Math.random() * 100 < coverChance) {
          targets[0] = guardEnemy;
          enemyCoveredId = guardEnemy.id;
          appendBattleLog(
            this.state,
            `🛡️【敵かばう】${guardEnemy.name} が ${origTarget.name} をかばった！（被ダメ-20%）`,
            "warning"
          );
          break;
        }
      }
    }

    for (const target of targets) {
      if (target.hp <= 0) continue;
      const wasAlive = target.hp > 0;
      const statusesSnapshot = (target.statuses || []).map((s) => ({ ...s }));
      const coverMult = target.id === enemyCoveredId ? 0.8 : 1.0;
      const reaction = this._findReaction(target, effectiveSkill);
      if (reaction) triggeredReaction = true;
      const result = this._calculateDamage(actor, target, effectiveSkill, reaction);
      if (coverMult < 1) {
        result.damage = Math.max(1, Math.round(result.damage * coverMult));
      }
      if (result.isCrit) triggeredCrit = true;
      let targetTotalDmg = Math.min(target.hp, result.damage);
      let rawSumDmg = result.damage;
      let actualHits = 1;
      recordDamageDealt(this.state, result.damage, actor.name, skill.name, target.name);
      target.hp = Math.max(0, target.hp - result.damage);

      for (let h = 1; h < hitCount; h++) {
        if (target.hp <= 0) break;
        const extraHit = this._calculateDamage(actor, target, effectiveSkill, null);
        if (coverMult < 1) {
          extraHit.damage = Math.max(1, Math.round(extraHit.damage * coverMult));
        }
        if (extraHit.isCrit) triggeredCrit = true;
        recordDamageDealt(this.state, extraHit.damage, actor.name, skill.name, target.name);
        targetTotalDmg += Math.min(target.hp, extraHit.damage);
        rawSumDmg += extraHit.damage;
        target.hp = Math.max(0, target.hp - extraHit.damage);
        actualHits += 1;
      }

      // 獣人Lv.75『血月の渇望』：蓄積された血刃チャージを防御無視ダメージとして放出
      if (
        actor.bloodBladeCharge > 0 &&
        this._hasRaceGimmick(actor, "beastkin_blood_blade") &&
        target.hp > 0
      ) {
        const bonusDmg = actor.bloodBladeCharge;
        actor.bloodBladeCharge = 0;
        const dealtBonus = Math.min(target.hp, bonusDmg);
        targetTotalDmg += dealtBonus;
        rawSumDmg += bonusDmg;
        target.hp = Math.max(0, target.hp - bonusDmg);
        recordDamageDealt(this.state, bonusDmg, actor.name, "血月放出", target.name);
        appendBattleLog(
          this.state,
          `🩸【血月放出】${actor.name} の血刃が炸裂！ ${target.name} に防御無視 +${bonusDmg} ダメージ！（残HP:${target.hp}）`,
          "special"
        );
      }

      // 機人Lv.75『解析ロックオン』＆ギミック紋章『連撃漸増』：蓄積更新
      if (targetTotalDmg > 0) {
        this._updateAutomataLockOn(actor, target);
        this._incrementCrescendo(actor);
        attackedTargets.push({ target, dealt: targetTotalDmg });
      }

      totalDealtDmg += targetTotalDmg;
      const affText = this._formatAffinityLogTag(result);
      const critText = result.isCrit ? "【会心!】" : "";
      const hitLabel = hitCount > 1 ? `${actualHits}ヒット計 ` : "";

      if (reaction) {
        recordStatIncrement(this.state, "totalReactions", 1);
        if (charModel) {
          processActionTags(this.state, charModel, ["action:reaction"], 1);
        }
        // ギミック紋章『共鳴鐘楼』：連携起爆時に味方全体のHP・MP回復（1行動1回）
        if (!triggeredBellHeal) {
          const bellHolder = (this.allies || []).find(
            (a) => a.hp > 0 && (a.stats?.uniqueEffects?.onReactionPartyHealPct || 0) > 0
          );
          if (bellHolder) {
            triggeredBellHeal = true;
            const hPct = bellHolder.stats.uniqueEffects.onReactionPartyHealPct || 0;
            const mpFlat = bellHolder.stats.uniqueEffects.onReactionPartyMpFlat || 0;
            for (const a of this.allies || []) {
              if (a.hp <= 0) continue;
              a.hp = Math.min(a.maxHp, a.hp + Math.max(1, Math.round(a.maxHp * (hPct / 100))));
              if (mpFlat > 0) a.mp = Math.min(a.maxMp, a.mp + mpFlat);
            }
            appendBattleLog(
              this.state,
              `🔔【共鳴鐘楼】連携の響きで味方全員のHP+${hPct}%${mpFlat > 0 ? `＆MP+${mpFlat}` : ""}回復した！`,
              "heal"
            );
          }
        }
        const reactCtBonus = Math.round(actor.stats?.uniqueEffects?.onReactionCtBonus || 0);
        if (reactCtBonus > 0 && actor.hp > 0) {
          actor.ct = Math.min(90, (actor.ct || 0) + reactCtBonus);
          appendBattleLog(
            this.state,
            `↳ 元素流転！ ${actor.name} のCTが +${reactCtBonus} 加速した！`,
            "system"
          );
        }
        const consumeStatusId = reaction._matchedStatusId || reaction.required_status;
        if (reaction.consume_status && consumeStatusId) {
          target.statuses = (target.statuses || []).filter(
            (s) => s.id !== consumeStatusId
          );
        }
        if (reaction.cancel_boss_charge && target.charging) {
          target.charging = false;
          target.chargeTurnCount = 0;
          if (charModel) {
            processActionTags(this.state, charModel, ["action:break"], 1);
          }
          appendBattleLog(
            this.state,
            `${reaction.icon || "⚡"}【ブレイク成功！】${reaction.name} で ${target.name} の大技チャージを強制キャンセルした！`,
            "reaction"
          );
        }

        appendBattleLog(
          this.state,
          `${reaction.icon || "⚡"}【連携発動：${reaction.name}】${actor.name} の${elemTag}【${skill.name}】！ ${affText}${critText}${target.name} に ${hitLabel}${rawSumDmg} ダメージ！（残HP:${target.hp}）`,
          "reaction"
        );

        if (reaction.grant_buff?.id) {
          const buffId = reaction.grant_buff.id;
          if (!grantedBuffIds.has(buffId)) {
            grantedBuffIds.add(buffId);
            const buffDur = reaction.grant_buff.duration || 2;
            const bMeta = getBuffMeta(buffId);
            if (reaction.grant_buff.scope === "all_allies") {
              for (const a of this.allies || []) {
                if (a.hp > 0) {
                  this._applyBuffToUnit(a, buffId, buffDur, { skipNextTick: a.id === actor.id });
                }
              }
              appendBattleLog(
                this.state,
                `↳ ${bMeta ? bMeta.icon : "✨"}【加護発動】${reaction.name} により味方全員へ【${
                  bMeta ? bMeta.name : buffId
                }】（${buffDur}T）が付与された！`,
                "reaction"
              );
            } else if (actor.hp > 0) {
              this._applyBuffToUnit(actor, buffId, buffDur, { skipNextTick: true });
            }
          }
        }

        if (target.hp > 0 && reaction.apply_stun_turns > 0) {
          this._applyStatusToUnit(target, "stun", reaction.apply_stun_turns);
        }
        if (target.hp > 0 && reaction.apply_status) {
          this._applyStatusToUnit(
            target,
            reaction.apply_status.id,
            reaction.apply_status.duration || 2
          );
        }

        // 周囲拡散（広域麻痺・烈火拡散・猛毒爆破など）
        if (reaction.splash_ratio > 0) {
          const others = aliveEnemies.filter((e) => e.id !== target.id && e.hp > 0);
          if (others.length > 0) {
            const splashDmg = Math.max(1, Math.round(result.damage * reaction.splash_ratio));
            for (const other of others) {
              const otherWasAlive = other.hp > 0;
              totalDealtDmg += Math.min(other.hp, splashDmg);
              other.hp = Math.max(0, other.hp - splashDmg);
              if (otherWasAlive && other.hp <= 0) {
                killedCount += 1;
              }
              if (other.hp > 0 && reaction.splash_status) {
                this._applyStatusToUnit(
                  other,
                  reaction.splash_status.id,
                  reaction.splash_status.duration || 2
                );
              }
            }
            appendBattleLog(
              this.state,
              `↳ ${reaction.name} の余波が周囲 ${others.length}体 に広がり、各 ${splashDmg} ダメージ！`,
              "reaction"
            );
          }
        }

        // デバフ数に応じた追加連撃（急所連撃）
        if (target.hp > 0 && reaction.extra_hits_per_debuff > 0) {
          const debuffCount = (target.statuses || []).length;
          const extraHits = Math.min(
            reaction.max_extra_hits || 3,
            debuffCount * reaction.extra_hits_per_debuff
          );
          if (extraHits > 0) {
            let totalExtraDmg = 0;
            let actualHits = 0;
            for (let h = 0; h < extraHits; h++) {
              if (target.hp <= 0) break;
              const hitSkill = {
                ...skill,
                power_rate: (skill.power_rate || 1.0) * (reaction.extra_hit_power_rate || 0.35)
              };
              const hitRes = this._calculateDamage(actor, target, hitSkill, null);
              totalDealtDmg += Math.min(target.hp, hitRes.damage);
              target.hp = Math.max(0, target.hp - hitRes.damage);
              totalExtraDmg += hitRes.damage;
              actualHits += 1;
            }
            if (actualHits > 0) {
              appendBattleLog(
                this.state,
                `↳ 弱点連撃 ${actualHits}ヒット！ ${target.name} に計 ${totalExtraDmg} 追加ダメージ！（残HP:${target.hp}）`,
                "reaction"
              );
            }
          }
        }
      } else {
        appendBattleLog(
          this.state,
          `${actor.name} の${elemTag}【${skill.name}】！ ${affText}${critText}${target.name} に ${hitLabel}${rawSumDmg} ダメージ！（残HP:${target.hp}）`,
          "player"
        );
      }

      if (wasAlive && target.hp <= 0) {
        killedCount += 1;
        killedCount += this._handleRaceKillEffects(actor, target, {
          statusesSnapshot,
          overkillDmg: Math.max(0, rawSumDmg - targetTotalDmg)
        });
      }

      // 状態異常付与判定（スキル固有の異常がなければ、武器付与属性の低確率5%異常を判定）
      this._tryApplyStatus(actor, target, skill);
      if (skill.extra_apply_status && target.hp > 0) {
        this._tryApplyStatus(actor, target, { ...skill, apply_status: skill.extra_apply_status });
      }
      if (Array.isArray(skill.extra_apply_statuses) && target.hp > 0) {
        for (const extraSt of skill.extra_apply_statuses) {
          if (target.hp <= 0) break;
          this._tryApplyStatus(actor, target, { ...skill, apply_status: extraSt });
        }
      }
      if (effectiveSkill._isWeaponImbued && !skill.apply_status && target.hp > 0) {
        const wStatus = WEAPON_ELEMENT_STATUS[effectiveSkill.element];
        if (wStatus) {
          this._tryApplyWeaponElementStatus(actor, target, wStatus);
        }
      }
      // セット効果『深淵の潮汐』：攻撃時に確率で浸水を追加付与
      const wetChancePct = actor.side === "ally" ? actor.stats?.uniqueEffects?.onAttackWetChance || 0 : 0;
      if (wetChancePct > 0 && target.hp > 0) {
        this._tryApplyStatus(actor, target, {
          ...skill,
          apply_status: { id: "wet", chance: wetChancePct / 100, duration: 2 }
        });
      }
      // セット効果『黄金の号令』：攻撃時に確率で防御低下を追加付与
      const abChancePct =
        actor.side === "ally" ? actor.stats?.uniqueEffects?.onAttackArmorBreakChance || 0 : 0;
      if (abChancePct > 0 && target.hp > 0) {
        this._tryApplyStatus(actor, target, {
          ...skill,
          apply_status: { id: "armor_break", chance: abChancePct / 100, duration: 2 }
        });
      }

      // 星民Lv.75『星環伝播』：状態異常3種以上の敵へ確定『星光追討』（1行動1回）
      if (
        !triggeredStarPursuit &&
        target.hp > 0 &&
        this._hasRaceGimmick(actor, "astral_contagion") &&
        (target.statuses || []).length >= 3
      ) {
        triggeredStarPursuit = true;
        const pursuitSkill = {
          ...effectiveSkill,
          element: "holy",
          stat_type: "MATK",
          power_rate: (effectiveSkill.power_rate || 1.0) * 0.4
        };
        const pRes = this._calculateDamage(actor, target, pursuitSkill, null);
        const pWasAlive = target.hp > 0;
        const pSnap = (target.statuses || []).map((s) => ({ ...s }));
        const pDealt = Math.min(target.hp, pRes.damage);
        totalDealtDmg += pDealt;
        target.hp = Math.max(0, target.hp - pRes.damage);
        recordDamageDealt(this.state, pRes.damage, actor.name, "星光追討", target.name);
        if (charModel) {
          grantMasteryExpById(this.state, charModel, "follow_combo_arts", 1, { silentGainLog: true });
          actor.stats = calculateCharacterStats(charModel);
        }
        appendBattleLog(
          this.state,
          `✨【星光追討】${actor.name} の星の追討！ ${target.name} に ${pRes.damage} ダメージ！（残HP:${target.hp}）`,
          "special"
        );
        if (pWasAlive && target.hp <= 0) {
          killedCount += 1;
          killedCount += this._handleRaceKillEffects(actor, target, {
            statusesSnapshot: pSnap,
            overkillDmg: Math.max(0, pRes.damage - pDealt)
          });
        }
      }

      // 敵の棘装甲（物理攻撃のみ・1対象につき1回・最大HP8%上限・非致死）
      const enemyThornsPct = Math.min(40, target.traits?.thorns_pct || 0);
      if (
        effectiveSkill.stat_type !== "MATK" &&
        targetTotalDmg > 0 &&
        enemyThornsPct > 0 &&
        actor.hp > 1
      ) {
        const rawThorns = Math.max(
          1,
          Math.round(targetTotalDmg * (enemyThornsPct / 100) * 0.28)
        );
        const maxCap = Math.max(1, Math.round(actor.maxHp * 0.08));
        const actualThorns = Math.min(actor.hp - 1, Math.min(rawThorns, maxCap));
        if (actualThorns > 0) {
          actor.hp -= actualThorns;
          appendBattleLog(
            this.state,
            `🌵【敵・棘装甲】${target.name} の棘で ${actor.name} に ${actualThorns} 反射ダメージ！（残HP:${actor.hp}/${actor.maxHp}）`,
            "warning"
          );
        }
      }
    }

    // 敵の反撃判定（味方本体の攻撃後・1味方行動あたり最大2体まで・再連鎖なし）
    let enemyCounterCount = 0;
    for (const entry of attackedTargets) {
      if (enemyCounterCount >= 2 || actor.hp <= 0) break;
      const eUnit = entry.target;
      if (!eUnit || eUnit.hp <= 0) continue;
      if ((eUnit.statuses || []).some((s) => s.id === "stun")) continue;
      const eCounterRate = Math.min(45, eUnit.traits?.counter_pct || 0);
      if (eCounterRate > 0 && Math.random() * 100 < eCounterRate) {
        this._performEnemyCounter(eUnit, actor);
        enemyCounterCount += 1;
      }
    }

    // エルフLv.75『精霊の残響』：属性・魔法スキル使用時35%(連携時100%)でMP0残響詠唱(威力50%)
    const isEchoEligible = Boolean(
      effectiveSkill.stat_type === "MATK" ||
        (effectiveSkill.element && effectiveSkill.element !== "none")
    );
    if (actor.hp > 0 && isEchoEligible && this._hasRaceGimmick(actor, "elf_echo")) {
      const echoTargets =
        effectiveSkill.target === "all"
          ? targets.filter((t) => t.hp > 0)
          : targets.filter((t) => t.hp > 0).slice(0, 1);
      const echoChance = triggeredReaction ? 100 : 35;
      if (echoTargets.length > 0 && Math.random() * 100 < echoChance) {
        const echoSkill = {
          ...effectiveSkill,
          power_rate: (effectiveSkill.power_rate || 1.0) * 0.5
        };
        let echoSum = 0;
        for (const et of echoTargets) {
          if (et.hp <= 0) continue;
          const eWasAlive = et.hp > 0;
          const eSnap = (et.statuses || []).map((s) => ({ ...s }));
          const eRes = this._calculateDamage(actor, et, echoSkill, null);
          const eDealt = Math.min(et.hp, eRes.damage);
          totalDealtDmg += eDealt;
          echoSum += eRes.damage;
          et.hp = Math.max(0, et.hp - eRes.damage);
          recordDamageDealt(this.state, eRes.damage, actor.name, `${skill.name}(残響)`, et.name);
          if (eWasAlive && et.hp <= 0) {
            killedCount += 1;
            killedCount += this._handleRaceKillEffects(actor, et, {
              statusesSnapshot: eSnap,
              overkillDmg: Math.max(0, eRes.damage - eDealt)
            });
          }
        }
        if (echoSum > 0) {
          if (charModel) {
            const echoMasteryId =
              (charModel.masteries?.archmage_arts?.rank || 0) >= 1
                ? "archmage_arts"
                : "staff_wand_arts";
            grantMasteryExpById(this.state, charModel, echoMasteryId, 1, { silentGainLog: true });
            actor.stats = calculateCharacterStats(charModel);
          }
          appendBattleLog(
            this.state,
            `🌿【精霊残響】${actor.name} の【${skill.name}】がもう一度木霊した！（計 ${echoSum} ダメージ）`,
            "special"
          );
        }
      }
    }

    // 装備OP「連撃手」などによる自己追撃判定（生存している主対象へ1回・種族上限突破対応）
    const followTarget = targets.find((t) => t.hp > 0);
    const followCap = actor.stats?.caps?.followUpPct || 80;
    const followUpPct = Math.min(followCap, actor.stats.followUpPct || 0);
    if (actor.hp > 0 && followTarget && followUpPct > 0 && Math.random() * 100 < followUpPct) {
      const followWasAlive = followTarget.hp > 0;
      const followSnap = (followTarget.statuses || []).map((s) => ({ ...s }));
      const followSkill = { ...effectiveSkill, power_rate: (effectiveSkill.power_rate || 1.0) * 0.55 };
      const followRes = this._calculateDamage(actor, followTarget, followSkill, null);
      recordDamageDealt(this.state, followRes.damage, actor.name, `${skill.name}(追撃)`, followTarget.name);
      const followDealt = Math.min(followTarget.hp, followRes.damage);
      totalDealtDmg += followDealt;
      followTarget.hp = Math.max(0, followTarget.hp - followRes.damage);
      this._updateAutomataLockOn(actor, followTarget);
      this._incrementCrescendo(actor);
      if (followWasAlive && followTarget.hp <= 0) {
        killedCount += 1;
        killedCount += this._handleRaceKillEffects(actor, followTarget, {
          statusesSnapshot: followSnap,
          overkillDmg: Math.max(0, followRes.damage - followDealt)
        });
      }
      const followAff = this._formatAffinityLogTag(followRes);
      if (charModel) {
        processActionTags(this.state, charModel, ["action:follow_up"], 1, { silentGainLog: true });
        actor.stats = calculateCharacterStats(charModel);
      }
      appendBattleLog(
        this.state,
        `↳ ${actor.name} の追撃！ ${followAff}${followTarget.name} に ${followRes.damage} ダメージ！（残HP:${followTarget.hp}）`,
        "player"
      );
    }

    // 吸血OP・スキル固有吸血処理（種族上限突破・獣人『血月の渇望』余剰チャージ対応）
    const lifestealPct = Math.min(60, (actor.stats?.lifestealPct || 0) + (skill.lifesteal_pct || 0));
    const hasBloodBlade = this._hasRaceGimmick(actor, "beastkin_blood_blade");
    if (
      totalDealtDmg > 0 &&
      lifestealPct > 0 &&
      actor.hp > 0 &&
      (actor.hp < actor.maxHp || hasBloodBlade)
    ) {
      const capMax = actor.stats?.caps?.lifestealTotalCap || 40;
      const capPct = Math.min(capMax, actor.stats?.lifestealCapPct || 8);
      const maxDrain = Math.max(1, Math.round((actor.maxHp * capPct) / 100));
      const rawDrain = Math.max(1, Math.round((totalDealtDmg * lifestealPct) / 100));
      const cappedDrain = Math.min(rawDrain, maxDrain);
      const drain = Math.min(Math.max(0, actor.maxHp - actor.hp), cappedDrain);
      const overflow = Math.max(0, cappedDrain - drain);
      if (drain > 0) {
        actor.hp += drain;
        if (charModel) {
          processActionTags(this.state, charModel, ["action:lifesteal"], 1, { silentGainLog: true });
          actor.stats = calculateCharacterStats(charModel);
        }
        const capNote = rawDrain > maxDrain ? `（上限${capPct}%）` : "";
        appendBattleLog(
          this.state,
          `🩸 ${actor.name} の吸血！ HPを ${drain} 吸収した${capNote}（${actor.hp}/${actor.maxHp}）`,
          "heal"
        );
      }
      if (overflow > 0 && hasBloodBlade) {
        const maxCharge = Math.max(1, Math.round(actor.maxHp * 0.25));
        actor.bloodBladeCharge = Math.min(maxCharge, (actor.bloodBladeCharge || 0) + overflow);
        if (charModel) {
          grantMasteryExpById(this.state, charModel, "blood_drain_arts", 1, { silentGainLog: true });
          actor.stats = calculateCharacterStats(charModel);
        }
        appendBattleLog(
          this.state,
          `🩸【血刃チャージ】余剰吸血 ${overflow} を血刃へ蓄積！（蓄積:${actor.bloodBladeCharge}/${maxCharge}）`,
          "special"
        );
      }
    }

    // 討伐時回復OP処理
    const onKillHealPct = actor.stats?.onKillHealPct || 0;
    if (killedCount > 0 && onKillHealPct > 0 && actor.hp > 0 && actor.hp < actor.maxHp) {
      const killHeal = Math.min(
        actor.maxHp - actor.hp,
        Math.max(1, Math.round((actor.maxHp * (onKillHealPct * killedCount)) / 100))
      );
      actor.hp += killHeal;
      appendBattleLog(
        this.state,
        `✨ ${actor.name} の討伐時回復！ HPが ${killHeal} 回復した（${actor.hp}/${actor.maxHp}）`,
        "heal"
      );
    }

    // 味方の攻撃に呼応する援護追撃（再連鎖なし・各キャラ1行動につき基礎1回＋拡張最大2回）
    this._triggerAllyAssistFollowUps(actor, targets, effectiveSkill);

    // 攻癒一体スキル：攻撃後に生存中の味方全体を回復＆浄化
    if (skill.attack_party_heal_rate > 0 || skill.attack_party_heal_hp_pct > 0) {
      const aliveAllies = this.allies.filter((a) => a.hp > 0);
      if (aliveAllies.length > 0) {
        const healPowerMult = 1 + (actor.stats?.healPowerPct || 0) / 100;
        const { powerMult: healGrowthMult } = this._getSkillGrowthMults(actor, skill);
        const healCtBonus = actor.stats?.uniqueEffects?.healTargetCtBonus || 0;
        const cleanseLimit =
          (skill.attack_cleanse_count || 0) + (actor.stats?.uniqueEffects?.healCleanseCount || 0);
        let totalActual = 0;
        let cleansedTotal = 0;
        for (const hTarget of aliveAllies) {
          const healAmount = Math.max(
            1,
            Math.round(
              (actor.stats.MATK * (skill.attack_party_heal_rate || 0) +
                hTarget.maxHp * (skill.attack_party_heal_hp_pct || 0)) *
                healPowerMult *
                healGrowthMult
            )
          );
          const beforeHp = hTarget.hp;
          hTarget.hp = Math.min(hTarget.maxHp, hTarget.hp + healAmount);
          totalActual += hTarget.hp - beforeHp;
          if (healCtBonus > 0 && hTarget.hp > 0) {
            hTarget.ct = Math.min(90, (hTarget.ct || 0) + healCtBonus);
          }
          if (cleanseLimit > 0 && Array.isArray(hTarget.statuses) && hTarget.statuses.length > 0) {
            const removed = hTarget.statuses.splice(0, cleanseLimit);
            cleansedTotal += removed.length;
          }
        }
        const notes = [];
        if (healCtBonus > 0) notes.push(`対象CT+${healCtBonus}`);
        if (cleansedTotal > 0) notes.push(`異常${cleansedTotal}件浄化`);
        const noteStr = notes.length > 0 ? `（${notes.join("・")}）` : "";
        appendBattleLog(
          this.state,
          `✨ 攻癒効果！ 味方全体のHPを合計 ${totalActual} 回復した！${noteStr}`,
          "heal"
        );
      }
    }

    // 会心発生時のCT加速パッシブ（1行動1回）
    const onCritCtBonus = Math.round(actor.stats?.uniqueEffects?.onCritCtBonus || 0);
    if (triggeredCrit && onCritCtBonus > 0 && actor.hp > 0) {
      actor.ct = Math.min(90, (actor.ct || 0) + onCritCtBonus);
      appendBattleLog(
        this.state,
        `↳ 会心の勢いで ${actor.name} の次行動CTが +${onCritCtBonus} 加速した！`,
        "system"
      );
    }

    // ギミック紋章『逆転砂時計』：会心時に固有技などのクールタイムを1短縮
    if (
      triggeredCrit &&
      actor.hp > 0 &&
      (actor.stats?.uniqueEffects?.cdAccelerateOnCrit || 0) > 0 &&
      actor.skillCooldowns
    ) {
      let reduced = 0;
      for (const [skId, rem] of Object.entries(actor.skillCooldowns)) {
        if (rem > 0) {
          reduced += 1;
          if (rem <= 1) delete actor.skillCooldowns[skId];
          else actor.skillCooldowns[skId] = rem - 1;
        }
      }
      if (reduced > 0) {
        appendBattleLog(
          this.state,
          `⏳【逆転砂時計】会心の閃きで ${actor.name} のクールタイムが1短縮された！`,
          "special"
        );
      }
    }

    // 人間Lv.75『旅団の号令』：連携・会心発動時に他味方全員のCT+12加速
    if (
      (triggeredCrit || triggeredReaction) &&
      actor.hp > 0 &&
      this._hasRaceGimmick(actor, "human_rally")
    ) {
      let boostedCount = 0;
      for (const a of this.allies || []) {
        if (a.id !== actor.id && a.hp > 0) {
          a.ct = Math.min(95, (a.ct || 0) + 12);
          boostedCount += 1;
        }
      }
      if (boostedCount > 0) {
        if (charModel) {
          grantMasteryExpById(this.state, charModel, "tactics_combo_arts", 1, { silentGainLog: true });
          actor.stats = calculateCharacterStats(charModel);
        }
        appendBattleLog(
          this.state,
          `🎺【旅団の号令】${actor.name} の一撃に鼓舞され、仲間全員のCTが +12 加速した！`,
          "special"
        );
      }
    }

    // スキル固有の行動後CT加速
    if (skill.self_ct_bonus > 0 && actor.hp > 0) {
      actor.ct = Math.min(90, (actor.ct || 0) + skill.self_ct_bonus);
      appendBattleLog(
        this.state,
        `↳ ${actor.name} は態勢を整え、次行動CTが +${skill.self_ct_bonus} 加速した！`,
        "system"
      );
    }

    // スキル固有の味方全体CT加速
    if (skill.party_ct_bonus > 0) {
      for (const a of this.allies || []) {
        if (a.hp > 0) {
          a.ct = Math.min(90, (a.ct || 0) + skill.party_ct_bonus);
        }
      }
      appendBattleLog(
        this.state,
        `↳ 号令により生存中の味方全員のCTが +${skill.party_ct_bonus} 加速した！`,
        "system"
      );
    }

    // ターゲット中の敵が倒れたら次の生存敵へ自動切替
    if (!this.enemies.some((e) => e.id === this.selectedTargetId && e.hp > 0)) {
      const nextAlive = this.enemies.find((e) => e.hp > 0);
      this.selectedTargetId = nextAlive ? nextAlive.id : null;
    }

    this._advanceAllyCooldowns(actor, skill);
    this._tickDownStatuses(actor);
  }

  /**
   * 複数敵の中から攻撃対象を選定する（手動は選択ターゲット、オートは連携・未状態異常・低HP優先）
   * @param {Array<object>} aliveEnemies
   * @param {object} skill
   * @param {boolean} isManual
   * @returns {object}
   */
  _pickAllyTarget(aliveEnemies, skill, isManual) {
    if (isManual) {
      const chosen = aliveEnemies.find((e) => e.id === this.selectedTargetId);
      if (chosen) return chosen;
    }

    // リアクション起爆できる敵が複数いる場合は、予兆解除・支援バフ・弱点・低HPを優先
    const reactionCandidates = aliveEnemies
      .map((enemy) => ({ enemy, reaction: this._findReaction(enemy, skill) }))
      .filter((entry) => entry.reaction !== null);
    if (reactionCandidates.length > 0) {
      reactionCandidates.sort((a, b) => {
        const aBreak = a.enemy.charging && a.reaction.cancel_boss_charge ? 1 : 0;
        const bBreak = b.enemy.charging && b.reaction.cancel_boss_charge ? 1 : 0;
        if (bBreak !== aBreak) return bBreak - aBreak;
        const aBuff =
          a.reaction.grant_buff?.id && this._needsSupportBuff(null, a.reaction.grant_buff.id) ? 1 : 0;
        const bBuff =
          b.reaction.grant_buff?.id && this._needsSupportBuff(null, b.reaction.grant_buff.id) ? 1 : 0;
        if (bBuff !== aBuff) return bBuff - aBuff;
        const aWeak =
          skill.element && skill.element !== "none" && (a.enemy.weaknesses || []).includes(skill.element)
            ? 1
            : 0;
        const bWeak =
          skill.element && skill.element !== "none" && (b.enemy.weaknesses || []).includes(skill.element)
            ? 1
            : 0;
        if (bWeak !== aWeak) return bWeak - aWeak;
        return a.enemy.hp - b.enemy.hp;
      });
      return reactionCandidates[0].enemy;
    }

    // 弱点属性または未付与状態異常を持つ敵を優先し、同率なら残HP最小から撃破
    const scored = aliveEnemies.map((enemy) => {
      const isWeak =
        skill.element && skill.element !== "none" && (enemy.weaknesses || []).includes(skill.element)
          ? 2
          : 0;
      const isResist =
        skill.element && skill.element !== "none" && (enemy.resistances || []).includes(skill.element)
          ? -1
          : 0;
      const needsStatus =
        skill.apply_status && !(enemy.statuses || []).some((st) => st.id === skill.apply_status.id)
          ? 1
          : 0;
      return { enemy, score: isWeak + isResist + needsStatus };
    });
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.enemy.hp - b.enemy.hp;
    });
    return scored[0]?.enemy || aliveEnemies[0];
  }

  /**
   * 味方の攻撃に呼応する援護追撃処理（再連鎖なし・各キャラ1行動あたり基礎1回＋拡張最大2回）
   * @param {object} actor
   * @param {Array} targets
   * @param {object} effectiveSkill
   */
  _triggerAllyAssistFollowUps(actor, targets, effectiveSkill) {
    const livingInitial = targets.filter((t) => t.hp > 0);
    if (livingInitial.length === 0) return;

    const isMagicAttack = Boolean(
      (effectiveSkill.element && effectiveSkill.element !== "none") ||
        effectiveSkill.stat_type === "MATK"
    );
    const isPhysicalAttack = Boolean(effectiveSkill.stat_type !== "MATK" || !isMagicAttack);
    const baseAttack = getSkillById("skill_basic_attack") || {
      id: "skill_basic_attack",
      name: "通常攻撃",
      stat_type: "ATK",
      element: "none"
    };

    for (const ally of this.allies || []) {
      if (!ally || ally.id === actor.id || ally.hp <= 0) continue;
      if ((ally.statuses || []).some((s) => s.id === "stun")) continue;

      const allyFollowCap = ally.stats?.caps?.followUpPct || 80;
      const baseFollowPct = Math.min(allyFollowCap, ally.stats?.followUpPct || 0);
      if (baseFollowPct <= 0) continue;

      const livingTargets = targets.filter((t) => t.hp > 0);
      if (livingTargets.length === 0) break;
      const statusTarget =
        livingTargets.find((t) => Array.isArray(t.statuses) && t.statuses.length > 0) || null;

      const u = ally.stats?.uniqueEffects || {};
      let bestScale = 0;
      let assistLabel = "";
      let preferStatus = false;

      if (isPhysicalAttack && (u.assistPhysicalScalePct || 0) > bestScale) {
        bestScale = u.assistPhysicalScalePct;
        assistLabel = "物理";
        preferStatus = false;
      }
      if (isMagicAttack && (u.assistMagicScalePct || 0) > bestScale) {
        bestScale = u.assistMagicScalePct;
        assistLabel = "属性";
        preferStatus = false;
      }
      if (statusTarget && (u.assistStatusScalePct || 0) > bestScale) {
        bestScale = u.assistStatusScalePct;
        assistLabel = "異常";
        preferStatus = true;
      }
      if (bestScale <= 0) continue;

      const triggerPct = Math.min(allyFollowCap, (baseFollowPct * Math.min(75, bestScale)) / 100);
      const extraHitCap = ally.stats?.caps?.assistExtraHits || 2;
      const maxHits =
        1 + Math.min(extraHitCap, Math.floor(ally.stats?.assistExtraHits ?? u.assistExtraHits ?? 0));
      const allyModel = this.state.party.find((c) => c.id === ally.id);

      for (let hitIdx = 0; hitIdx < maxHits; hitIdx++) {
        const curLiving = targets.filter((t) => t.hp > 0);
        if (curLiving.length === 0) break;
        const target =
          (preferStatus
            ? curLiving.find((t) => Array.isArray(t.statuses) && t.statuses.length > 0)
            : null) || curLiving[0];
        if (!target || Math.random() * 100 >= triggerPct) break;

        const assistSkill = this._resolveAllyAttackSkill(allyModel, {
          ...baseAttack,
          power_rate: 0.65
        });
        const res = this._calculateDamage(ally, target, assistSkill, null);
        const dealtDmg = Math.min(target.hp, res.damage);
        const wasAlive = target.hp > 0;
        const aSnap = (target.statuses || []).map((s) => ({ ...s }));
        recordDamageDealt(this.state, res.damage, ally.name, "援護追撃", target.name);
        target.hp = Math.max(0, target.hp - res.damage);
        this._updateAutomataLockOn(ally, target);
        this._incrementCrescendo(ally);
        if (allyModel) {
          processActionTags(this.state, allyModel, ["action:assist_follow"], 1, { silentGainLog: true });
          ally.stats = calculateCharacterStats(allyModel);
        }

        const affText = this._formatAffinityLogTag(res);
        const critText = res.isCrit ? "【会心!】" : "";
        const headText =
          hitIdx === 0
            ? `🏹【援護追撃】${ally.name} が ${actor.name} の${assistLabel}攻撃に呼応！`
            : `🏹【連続援護${hitIdx + 1}】${ally.name} の追撃！`;
        appendBattleLog(
          this.state,
          `${headText} ${affText}${critText}${target.name} に ${res.damage} ダメージ！（残HP:${target.hp}）`,
          "player"
        );

        if (assistSkill._isWeaponImbued && target.hp > 0) {
          const wStatus = WEAPON_ELEMENT_STATUS[assistSkill.element];
          if (wStatus) {
            this._tryApplyWeaponElementStatus(ally, target, wStatus);
          }
        }

        const lifestealPct = Math.min(35, ally.stats?.lifestealPct || 0);
        if (dealtDmg > 0 && lifestealPct > 0 && ally.hp > 0 && ally.hp < ally.maxHp) {
          const capMax = ally.stats?.caps?.lifestealTotalCap || 40;
          const capPct = Math.min(capMax, ally.stats?.lifestealCapPct || 8);
          const maxDrain = Math.max(1, Math.round((ally.maxHp * capPct) / 100));
          const rawDrain = Math.max(1, Math.round((dealtDmg * lifestealPct) / 100));
          const drain = Math.min(ally.maxHp - ally.hp, Math.min(rawDrain, maxDrain));
          ally.hp += drain;
          if (drain > 0 && allyModel) {
            processActionTags(this.state, allyModel, ["action:lifesteal"], 1, { silentGainLog: true });
            ally.stats = calculateCharacterStats(allyModel);
          }
        }

        if (wasAlive && target.hp <= 0) {
          this._handleRaceKillEffects(ally, target, {
            statusesSnapshot: aSnap,
            overkillDmg: Math.max(0, res.damage - dealtDmg)
          });
          const onKillHealPct = ally.stats?.onKillHealPct || 0;
          if (onKillHealPct > 0 && ally.hp > 0 && ally.hp < ally.maxHp) {
            const killHeal = Math.min(
              ally.maxHp - ally.hp,
              Math.max(1, Math.round((ally.maxHp * onKillHealPct) / 100))
            );
            ally.hp += killHeal;
          }
        }
      }
    }
  }

  /**
   * 種族固有ギミックの所持判定
   * @param {object} unit
   * @param {string} gimmickId
   * @returns {boolean}
   */
  _hasRaceGimmick(unit, gimmickId) {
    return Boolean(
      unit?.side === "ally" &&
        Array.isArray(unit.stats?.raceGimmicks) &&
        unit.stats.raceGimmicks.includes(gimmickId)
    );
  }

  /**
   * 味方ユニットへ一時吸収障壁（最大HP30%上限）を付与する
   * @param {object} unit
   * @param {number} amount
   */
  _grantAllyShield(unit, amount) {
    if (!unit || unit.hp <= 0 || amount <= 0) return;
    const maxShield = Math.max(1, Math.round(unit.maxHp * 0.3));
    const before = unit.shield || 0;
    unit.shield = Math.min(maxShield, before + Math.max(1, Math.round(amount)));
    const gained = unit.shield - before;
    if (gained > 0) {
      if (this._hasRaceGimmick(unit, "dwarf_shield")) {
        const uModel = this.state.party.find((c) => c.id === unit.id);
        if (uModel) {
          grantMasteryExpById(this.state, uModel, "guardian_aegis_arts", 1, { silentGainLog: true });
          unit.stats = calculateCharacterStats(uModel);
        }
      }
      appendBattleLog(
        this.state,
        `🛡️【城塞障壁】${unit.name} に吸収障壁 +${gained}（計:${unit.shield}）！`,
        "special"
      );
    }
  }

  /**
   * 吸収障壁を考慮して味方へのダメージを適用する
   * @param {object} targetAlly
   * @param {number} rawDmg
   * @returns {{ hpDmg: number, absorbed: number }}
   */
  _applyDamageWithShield(targetAlly, rawDmg) {
    let remaining = Math.max(0, Math.round(rawDmg));
    let absorbed = 0;
    if ((targetAlly.shield || 0) > 0 && remaining > 0) {
      absorbed = Math.min(targetAlly.shield, remaining);
      targetAlly.shield -= absorbed;
      remaining -= absorbed;
    }
    if (remaining > 0) {
      targetAlly.hp = Math.max(0, targetAlly.hp - remaining);
    }
    return { hpDmg: remaining, absorbed };
  }

  /**
   * 不屈発動時のログおよび竜人Lv.75『逆鱗の覇圧』即時CT100処理
   * @param {object} unit
   */
  _onAllyGutsTriggered(unit) {
    appendBattleLog(
      this.state,
      `🔥【不屈発動！】${unit.name} は致命傷をHP1で踏みとどまった！`,
      "special"
    );
    if (this._hasRaceGimmick(unit, "dragonkin_overkill")) {
      unit.ct = 100;
      const uModel = this.state.party.find((c) => c.id === unit.id);
      if (uModel) {
        grantMasteryExpById(this.state, uModel, "indomitable_spirit", 1, { silentGainLog: true });
        unit.stats = calculateCharacterStats(uModel);
      }
      appendBattleLog(
        this.state,
        `🐉【逆鱗覚醒】${unit.name} の怒りが頂点に達し、即座に行動可能になった！（CT:100）`,
        "special"
      );
    }
  }

  /**
   * 機人Lv.75『解析ロックオン』の蓄積更新
   * @param {object} actor
   * @param {object} target
   */
  _updateAutomataLockOn(actor, target) {
    if (!actor || !target || !this._hasRaceGimmick(actor, "automata_lockon")) return;
    if (actor.lockOnTargetId === target.id) {
      const prev = actor.lockOnStacks || 0;
      actor.lockOnStacks = Math.min(5, prev + 1);
      if (actor.lockOnStacks > prev) {
        const aModel = this.state.party.find((c) => c.id === actor.id);
        if (aModel) {
          grantMasteryExpById(this.state, aModel, "follow_combo_arts", 1, { silentGainLog: true });
          actor.stats = calculateCharacterStats(aModel);
        }
      }
      if (prev < 5 && actor.lockOnStacks === 5) {
        appendBattleLog(
          this.state,
          `🎯【解析ロック】${actor.name} の照準が ${target.name} を完全補足！（段階5/5：与ダメ+40%・会心+30%）`,
          "special"
        );
      }
    } else {
      actor.lockOnTargetId = target.id;
      actor.lockOnStacks = 1;
    }
  }

  /**
   * 撃破時の種族固有ギミック（竜人：オーバーキル拡散 / 星民：状態異常伝播）
   * @param {object} actor
   * @param {object} deadEnemy
   * @param {{ statusesSnapshot?: Array, overkillDmg?: number }} [opts={}]
   * @returns {number} 追加撃破数
   */
  _handleRaceKillEffects(actor, deadEnemy, { statusesSnapshot = [], overkillDmg = 0 } = {}) {
    let extraKills = 0;
    const otherLiving = (this.enemies || []).filter((e) => e.id !== deadEnemy.id && e.hp > 0);
    if (otherLiving.length === 0) return 0;

    if (this._hasRaceGimmick(actor, "dragonkin_overkill") && overkillDmg > 0) {
      const splash = Math.max(1, Math.round(overkillDmg * 0.6));
      const nextTarget = otherLiving[0];
      const wasAlive = nextTarget.hp > 0;
      nextTarget.hp = Math.max(0, nextTarget.hp - splash);
      recordDamageDealt(this.state, splash, actor.name, "竜圧拡散", nextTarget.name);
      const aModel = this.state.party.find((c) => c.id === actor.id);
      if (aModel) {
        grantMasteryExpById(this.state, aModel, "two_hand_arts", 1, { silentGainLog: true });
        actor.stats = calculateCharacterStats(aModel);
      }
      appendBattleLog(
        this.state,
        `🐉【竜圧拡散】撃破の余波が ${nextTarget.name} に ${splash} ダメージ！（残HP:${nextTarget.hp}）`,
        "special"
      );
      if (wasAlive && nextTarget.hp <= 0) {
        extraKills += 1;
      }
    }

    if (this._hasRaceGimmick(actor, "astral_contagion") && statusesSnapshot.length > 0) {
      const livingAfter = (this.enemies || []).filter((e) => e.id !== deadEnemy.id && e.hp > 0);
      if (livingAfter.length > 0) {
        const names = [];
        for (const st of statusesSnapshot) {
          const meta = getStatusMeta(st.id);
          names.push(meta ? meta.name : st.id);
          const dur = st.id === "stun" ? 1 : Math.max(1, st.duration || 2);
          for (const oe of livingAfter) {
            this._applyStatusToUnit(oe, st.id, dur);
          }
        }
        const aModel = this.state.party.find((c) => c.id === actor.id);
        if (aModel) {
          grantMasteryExpById(this.state, aModel, "dark_curse", 1, { silentGainLog: true });
          actor.stats = calculateCharacterStats(aModel);
        }
        appendBattleLog(
          this.state,
          `✨【星環伝播】${deadEnemy.name} の状態異常（${names.join("・")}）が他の敵へ広がった！`,
          "special"
        );
      }
    }
    return extraKills;
  }

  /**
   * 単発の反撃（通常・連続・援護）を実行する
   * @param {object} counterUnit
   * @param {object} enemyActor
   * @param {{ isAssist?: boolean, isChain?: boolean }} [options={}]
   * @returns {boolean} 反撃を実行したか
   */
  _performSingleCounter(counterUnit, enemyActor, { isAssist = false, isChain = false } = {}) {
    if (!counterUnit || !enemyActor || counterUnit.hp <= 0 || enemyActor.hp <= 0) return false;
    if ((counterUnit.statuses || []).some((s) => s.id === "stun")) return false;

    const counterModel = this.state.party.find((c) => c.id === counterUnit.id);
    if (counterModel) {
      const counterTags = [isChain ? "action:chain_counter" : "action:counter"];
      if (isAssist) counterTags.push("action:assist_counter");
      processActionTags(this.state, counterModel, counterTags, 1, { silentGainLog: true });
      counterUnit.stats = calculateCharacterStats(counterModel);
    }

    const baseAttack = getSkillById("skill_basic_attack") || {
      id: "skill_basic_attack",
      name: "通常攻撃",
      stat_type: "ATK",
      element: "none"
    };
    const counterPowerBonusPct = counterUnit.stats?.uniqueEffects?.counterPowerBonusPct || 0;
    const baseRate = isChain ? 0.7 : 0.75;
    const counterSkill = this._resolveAllyAttackSkill(counterModel, {
      ...baseAttack,
      power_rate: baseRate * (1 + counterPowerBonusPct / 100)
    });
    const counterRes = this._calculateDamage(counterUnit, enemyActor, counterSkill, null);
    const dealtCounter = Math.min(enemyActor.hp, counterRes.damage);
    const logLabel = isChain ? "連続反撃" : isAssist ? "援護反撃" : "反撃";
    recordDamageDealt(this.state, counterRes.damage, counterUnit.name, logLabel, enemyActor.name);
    enemyActor.hp = Math.max(0, enemyActor.hp - counterRes.damage);
    this._incrementCrescendo(counterUnit);

    const counterAff = this._formatAffinityLogTag(counterRes);
    const headText = isChain
      ? `⚔️【連続反撃】${counterUnit.name} ${isAssist ? "が続けて踏み込む！" : "の二の太刀！"}`
      : isAssist
        ? `🛡️【援護反撃】${counterUnit.name} が味方をかばって反撃！`
        : `⚔️ ${counterUnit.name} の反撃！`;
    appendBattleLog(
      this.state,
      `${headText} ${counterAff}${counterRes.isCrit ? "【会心!】" : ""}${enemyActor.name} に ${counterRes.damage} ダメージ！（残HP:${enemyActor.hp}）`,
      "player"
    );

    if (counterSkill._isWeaponImbued && enemyActor.hp > 0) {
      const wStatus = WEAPON_ELEMENT_STATUS[counterSkill.element];
      if (wStatus) {
        this._tryApplyWeaponElementStatus(counterUnit, enemyActor, wStatus);
      }
    }

    const lifestealPct = Math.min(35, counterUnit.stats?.lifestealPct || 0);
    if (dealtCounter > 0 && lifestealPct > 0 && counterUnit.hp < counterUnit.maxHp) {
      const counterCapPct = Math.min(
        30,
        5 + Math.floor((counterUnit.stats?.lifestealCapBonusPct || 0) * 0.5)
      );
      const maxDrain = Math.max(1, Math.round((counterUnit.maxHp * counterCapPct) / 100));
      const rawDrain = Math.max(1, Math.round((dealtCounter * lifestealPct) / 100));
      const drain = Math.min(counterUnit.maxHp - counterUnit.hp, Math.min(rawDrain, maxDrain));
      counterUnit.hp += drain;
    }

    // ドワーフLv.75『城塞障壁』：反撃成功時に吸収障壁展開
    if (!isChain && this._hasRaceGimmick(counterUnit, "dwarf_shield")) {
      this._grantAllyShield(counterUnit, Math.round(counterUnit.maxHp * 0.12));
    }

    if (enemyActor.hp <= 0) {
      const onKillHealPct = counterUnit.stats?.onKillHealPct || 0;
      if (onKillHealPct > 0 && counterUnit.hp < counterUnit.maxHp) {
        const killHeal = Math.min(
          counterUnit.maxHp - counterUnit.hp,
          Math.max(1, Math.round((counterUnit.maxHp * onKillHealPct) / 100))
        );
        counterUnit.hp += killHeal;
      }
    }
    return true;
  }

  /**
   * 敵の単発反撃を実行する（反撃合戦の無限ループ防止のため味方反撃・棘反射は再連鎖しない）
   * @param {object} enemyUnit
   * @param {object} targetAlly
   */
  _performEnemyCounter(enemyUnit, targetAlly) {
    if (!enemyUnit || !targetAlly || enemyUnit.hp <= 0 || targetAlly.hp <= 0) return;
    if ((enemyUnit.statuses || []).some((s) => s.id === "stun")) return;
    const baseTackle = getSkillById("skill_enemy_tackle") || {
      id: "skill_enemy_tackle",
      name: "体当たり",
      stat_type: "ATK",
      element: "none"
    };
    const res = this._calculateDamage(enemyUnit, targetAlly, { ...baseTackle, power_rate: 0.65 }, null);
    const defendMult = targetAlly.defending ? 0.5 : 1.0;
    const lowHpCut =
      targetAlly.hp <= targetAlly.maxHp * 0.35 ? targetAlly.stats?.lowHpDmgCutPct || 0 : 0;
    const dmgCutMult = 1 - Math.min(65, (targetAlly.stats?.dmgCutPct || 0) + lowHpCut) / 100;
    const hpBefore = targetAlly.hp;
    const finalDmg = Math.max(1, Math.round(res.damage * defendMult * dmgCutMult));
    const { absorbed } = this._applyDamageWithShield(targetAlly, finalDmg);
    let triggeredGuts = false;
    if (
      targetAlly.hp <= 0 &&
      !targetAlly.gutsUsed &&
      (targetAlly.stats?.uniqueEffects?.gutsOnce || 0) >= 1 &&
      hpBefore >= targetAlly.maxHp * 0.25
    ) {
      targetAlly.hp = 1;
      targetAlly.gutsUsed = true;
      triggeredGuts = true;
    }
    const affText = this._formatAffinityLogTag(res);
    const shieldNote = absorbed > 0 ? `(障壁-${absorbed})` : "";
    appendBattleLog(
      this.state,
      `⚔️【敵反撃】${enemyUnit.name} の反撃！ ${affText}${res.isCrit ? "【痛恨!】" : ""}${targetAlly.name} に ${finalDmg}${shieldNote} ダメージ！（残HP:${targetAlly.hp}/${targetAlly.maxHp}）`,
      "enemy"
    );
    if (triggeredGuts) {
      this._onAllyGutsTriggered(targetAlly);
    }
  }

  /**
   * 敵の追撃・群れ援護追撃を実行する（再連鎖・かばう・反撃・棘反射なし）
   * @param {object} enemyUnit
   * @param {object} targetAlly
   * @param {{ isAssist?: boolean, powerRate?: number, leaderName?: string }} [options={}]
   */
  _performEnemyFollowHit(enemyUnit, targetAlly, { isAssist = false, powerRate = 0.55, leaderName = "" } = {}) {
    if (!enemyUnit || !targetAlly || enemyUnit.hp <= 0 || targetAlly.hp <= 0) return;
    if ((enemyUnit.statuses || []).some((s) => s.id === "stun")) return;
    const baseTackle = getSkillById("skill_enemy_tackle") || {
      id: "skill_enemy_tackle",
      name: "体当たり",
      stat_type: "ATK",
      element: "none"
    };
    const res = this._calculateDamage(enemyUnit, targetAlly, { ...baseTackle, power_rate: powerRate }, null);
    const defendMult = targetAlly.defending ? 0.5 : 1.0;
    const lowHpCut =
      targetAlly.hp <= targetAlly.maxHp * 0.35 ? targetAlly.stats?.lowHpDmgCutPct || 0 : 0;
    const dmgCutMult = 1 - Math.min(65, (targetAlly.stats?.dmgCutPct || 0) + lowHpCut) / 100;
    const hpBefore = targetAlly.hp;
    const finalDmg = Math.max(1, Math.round(res.damage * defendMult * dmgCutMult));
    const { absorbed } = this._applyDamageWithShield(targetAlly, finalDmg);
    let triggeredGuts = false;
    if (
      targetAlly.hp <= 0 &&
      !targetAlly.gutsUsed &&
      (targetAlly.stats?.uniqueEffects?.gutsOnce || 0) >= 1 &&
      hpBefore >= targetAlly.maxHp * 0.25
    ) {
      targetAlly.hp = 1;
      targetAlly.gutsUsed = true;
      triggeredGuts = true;
    }
    const affText = this._formatAffinityLogTag(res);
    const shieldNote = absorbed > 0 ? `(障壁-${absorbed})` : "";
    const headText = isAssist
      ? `🐺【敵・援護追撃】${enemyUnit.name} が ${leaderName} に呼応！`
      : `↳ ${enemyUnit.name} の追撃！`;
    appendBattleLog(
      this.state,
      `${headText} ${affText}${res.isCrit ? "【痛恨!】" : ""}${targetAlly.name} に ${finalDmg}${shieldNote} ダメージ！（残HP:${targetAlly.hp}/${targetAlly.maxHp}）`,
      "enemy"
    );
    if (triggeredGuts) {
      this._onAllyGutsTriggered(targetAlly);
    }
  }

  /**
   * 敵の行動を実行する（ボス大技予兆・チャージ技・全体攻撃に対応）
   * @param {object} actor
   * @param {Array} aliveAllies
   */
  _executeEnemyAction(actor, aliveAllies) {
    let skill = null;

    // すでに予兆チャージ中なら大技を発動
    if (actor.charging && actor.chargeSkillId) {
      skill = getSkillById(actor.chargeSkillId) || getSkillById("skill_enemy_tackle");
      actor.charging = false;
      actor.chargeTurnCount = 0;
      appendBattleLog(
        this.state,
        `💥 ${actor.name} の大技【${skill.name}】が炸裂した！`,
        "warning"
      );
    } else {
      // ボスの大技予兆カウント判定
      if (actor.isBoss && actor.chargeSkillId) {
        actor.chargeTurnCount = (actor.chargeTurnCount || 0) + 1;
        if (actor.chargeTurnCount >= (actor.chargeInterval || 3)) {
          actor.charging = true;
          appendBattleLog(
            this.state,
            `⚠️【大技予兆】${actor.chargeWarning}`,
            "warning"
          );
          this._tickDownStatuses(actor);
          return;
        }
      }

      const availableSkills = (actor.skills || [])
        .map((id) => getSkillById(id))
        .filter((s) => s && s.type === "active" && actor.mp >= (s.mp_cost || 0));

      const healSkills = availableSkills.filter((s) => s.is_heal);
      const attackSkills = availableSkills.filter((s) => !s.is_heal);
      const aliveEnemies = this.enemies.filter((e) => e.hp > 0);
      const injuredEnemy = [...aliveEnemies]
        .filter((e) => e.hp / e.maxHp <= 0.7)
        .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];

      if (healSkills.length > 0 && injuredEnemy && Math.random() < 0.45) {
        skill = healSkills[Math.floor(Math.random() * healSkills.length)];
        if (skill.mp_cost > 0) {
          actor.mp = Math.max(0, actor.mp - skill.mp_cost);
        }
        const healAmt = Math.max(
          10,
          Math.round(
            (actor.stats.MATK || 10) * (skill.heal_rate || 0.9) +
              injuredEnemy.maxHp * (skill.hp_pct_heal || 0.12)
          )
        );
        const beforeHp = injuredEnemy.hp;
        injuredEnemy.hp = Math.min(injuredEnemy.maxHp, injuredEnemy.hp + healAmt);
        appendBattleLog(
          this.state,
          `✨ ${actor.name} の【${skill.name}】！ ${injuredEnemy.name} のHPが ${
            injuredEnemy.hp - beforeHp
          } 回復した（${injuredEnemy.hp}/${injuredEnemy.maxHp}）`,
          "enemy"
        );
        this._tickDownStatuses(actor);
        return;
      }

      skill =
        attackSkills.length > 0
          ? attackSkills[Math.floor(Math.random() * attackSkills.length)]
          : getSkillById("skill_enemy_tackle");
    }

    if (skill.mp_cost > 0) {
      actor.mp = Math.max(0, actor.mp - skill.mp_cost);
    }

    // 後半エリア（Lv.20以上）とボスは状態異常連携（敵版リアクション）を発動可能
    const canEnemyReact = (actor.level || 1) >= 20 || actor.isBoss;

    // 全体攻撃または単体攻撃（後半エリアでは連携できる味方を50%の確率で優先狙い）
    const targets =
      skill.target === "all"
        ? aliveAllies
        : [
            (() => {
              if (canEnemyReact) {
                const reactCandidates = aliveAllies.filter(
                  (a) => this._findReaction(a, skill) !== null
                );
                if (reactCandidates.length > 0 && Math.random() < 0.5) {
                  return reactCandidates[Math.floor(Math.random() * reactCandidates.length)];
                }
              }
              const frontAllies = aliveAllies.filter((a) => a.row === "front");
              const pool = frontAllies.length > 0 ? frontAllies : aliveAllies;
              return pool[Math.floor(Math.random() * pool.length)];
            })()
          ];

    // 味方のかばう判定（敵の単体攻撃時・1敵行動につき最大1回）
    let coveredAllyId = null;
    let coverMitigation = 0;
    if (skill.target !== "all" && targets.length === 1 && targets[0]) {
      const origTarget = targets[0];
      const coverCandidates = aliveAllies
        .filter(
          (a) =>
            a.id !== origTarget.id &&
            a.hp > 0 &&
            !(a.statuses || []).some((s) => s.id === "stun") &&
            (a.stats?.coverPct || 0) > 0
        )
        .sort((a, b) => {
          const diff = (b.stats?.coverPct || 0) - (a.stats?.coverPct || 0);
          if (diff !== 0) return diff;
          return b.hp / b.maxHp - a.hp / a.maxHp;
        });
      for (const guardian of coverCandidates) {
        const cCap = guardian.stats?.caps?.coverPct || 60;
        const cRate = Math.min(cCap, guardian.stats?.coverPct || 0);
        if (Math.random() * 100 < cRate) {
          targets[0] = guardian;
          coveredAllyId = guardian.id;
          coverMitigation = Math.min(
            0.45,
            0.25 + (guardian.stats?.uniqueEffects?.coverMitigationBonusPct || 0) / 100
          );
          appendBattleLog(
            this.state,
            `🛡️【かばう】${guardian.name} が ${origTarget.name} をかばって攻撃を受け止めた！（被ダメ-${Math.round(coverMitigation * 100)}%）`,
            "special"
          );
          const guardianModel = this.state.party.find((c) => c.id === guardian.id);
          if (guardianModel) {
            processActionTags(this.state, guardianModel, ["action:cover"], 1, { silentGainLog: true });
            guardian.stats = calculateCharacterStats(guardianModel);
          }
          if (this._hasRaceGimmick(guardian, "dwarf_shield")) {
            this._grantAllyShield(guardian, Math.round(guardian.maxHp * 0.12));
            if (origTarget.hp > 0) {
              this._grantAllyShield(origTarget, Math.round(origTarget.maxHp * 0.12));
            }
          }
          break;
        }
      }
    }

    const assistCounteredIds = new Set();
    const grantedEnemyBuffIds = new Set();
    let lastHitAlly = null;
    for (const target of targets) {
      if (actor.hp <= 0) break;
      lastHitAlly = target;
      const rawReaction = canEnemyReact ? this._findReaction(target, skill) : null;
      const enemyReaction = rawReaction
        ? {
            ...rawReaction,
            damage_multiplier: Math.min(
              1.22,
              1 + ((rawReaction.damage_multiplier || 1.0) - 1) * 0.6
            ),
            def_ignore_rate: (rawReaction.def_ignore_rate || 0) * 0.5,
            guaranteed_crit: false
          }
        : null;
      const result = this._calculateDamage(actor, target, skill, enemyReaction);
      const defendMult = target.defending ? 0.5 : 1.0;
      const coverMult = target.id === coveredAllyId ? 1 - coverMitigation : 1.0;
      const lowHpCut =
        target.hp <= target.maxHp * 0.35 ? target.stats?.lowHpDmgCutPct || 0 : 0;
      const holyWardPct = this._getUnitBuffPct(target, "holy_ward");
      const dmgCutMult =
        1 - Math.min(72, (target.stats?.dmgCutPct || 0) + lowHpCut + holyWardPct) / 100;
      const hpBeforeHit = target.hp;
      const finalDmg = Math.max(1, Math.round(result.damage * defendMult * dmgCutMult * coverMult));
      const { absorbed: mainAbsorbed } = this._applyDamageWithShield(target, finalDmg);
      let triggeredGuts = false;
      if (
        target.hp <= 0 &&
        !target.gutsUsed &&
        (target.stats?.uniqueEffects?.gutsOnce || 0) >= 1 &&
        hpBeforeHit >= target.maxHp * 0.25
      ) {
        target.hp = 1;
        target.gutsUsed = true;
        triggeredGuts = true;
      }

      const affText = this._formatAffinityLogTag(result);
      const critText = result.isCrit ? "【痛恨!】" : "";
      const defText = `${target.defending ? "[防御軽減]" : ""}${mainAbsorbed > 0 ? `(障壁-${mainAbsorbed})` : ""}`;
      if (rawReaction) {
        const consumeStatusId = rawReaction._matchedStatusId || rawReaction.required_status;
        if (rawReaction.consume_status && consumeStatusId) {
          target.statuses = (target.statuses || []).filter(
            (s) => s.id !== consumeStatusId
          );
        }
        appendBattleLog(
          this.state,
          `⚠️【敵の連携：${rawReaction.name}】${actor.name} の【${skill.name}】！ ${affText}${critText}${defText}${target.name} に ${finalDmg} ダメージ！（残HP:${target.hp}/${target.maxHp}）`,
          "warning"
        );
        if (rawReaction.grant_buff?.id && actor.hp > 0) {
          const buffId = rawReaction.grant_buff.id;
          if (!grantedEnemyBuffIds.has(buffId)) {
            grantedEnemyBuffIds.add(buffId);
            const enemyDur = rawReaction.grant_buff.enemyDuration || 2;
            const bMeta = getBuffMeta(buffId);
            this._applyBuffToUnit(actor, buffId, enemyDur, { skipNextTick: true });
            appendBattleLog(
              this.state,
              `↳ ${bMeta ? bMeta.icon : "⚠️"} ${actor.name} は【${
                bMeta ? bMeta.name : buffId
              }】（${enemyDur}T・効果半減）を得た！`,
              "warning"
            );
          }
        }
        const resistMult = 1 - Math.min(85, target.stats?.statusResistPct || 0) / 100;
        if (target.hp > 0 && rawReaction.apply_stun_turns > 0 && Math.random() < resistMult) {
          this._applyStatusToUnit(target, "stun", 1);
        }
        if (target.hp > 0 && rawReaction.apply_status && Math.random() < resistMult) {
          this._applyStatusToUnit(
            target,
            rawReaction.apply_status.id,
            rawReaction.apply_status.duration || 2
          );
        }
        if (rawReaction.splash_ratio > 0) {
          const otherAllies = aliveAllies.filter((a) => a.id !== target.id && a.hp > 0);
          if (otherAllies.length > 0) {
            const splashDmg = Math.max(
              1,
              Math.round(finalDmg * Math.min(0.25, rawReaction.splash_ratio * 0.6))
            );
            for (const other of otherAllies) {
              const otherBefore = other.hp;
              this._applyDamageWithShield(other, splashDmg);
              if (
                other.hp <= 0 &&
                !other.gutsUsed &&
                (other.stats?.uniqueEffects?.gutsOnce || 0) >= 1 &&
                otherBefore >= other.maxHp * 0.25
              ) {
                other.hp = 1;
                other.gutsUsed = true;
                this._onAllyGutsTriggered(other);
              }
            }
            appendBattleLog(
              this.state,
              `↳ ${rawReaction.name} の余波が味方 ${otherAllies.length}人 に広がり、各 ${splashDmg} ダメージ！`,
              "warning"
            );
          }
        }
        if (target.hp > 0 && rawReaction.extra_hits_per_debuff > 0) {
          const hitSkill = { ...skill, power_rate: (skill.power_rate || 1.0) * 0.3 };
          const hitRes = this._calculateDamage(actor, target, hitSkill, null);
          const targetBeforeExtra = target.hp;
          const extraDmg = Math.max(1, Math.round(hitRes.damage * defendMult * dmgCutMult * coverMult));
          this._applyDamageWithShield(target, extraDmg);
          if (
            target.hp <= 0 &&
            !target.gutsUsed &&
            (target.stats?.uniqueEffects?.gutsOnce || 0) >= 1 &&
            targetBeforeExtra >= target.maxHp * 0.25
          ) {
            target.hp = 1;
            target.gutsUsed = true;
            this._onAllyGutsTriggered(target);
          }
          appendBattleLog(
            this.state,
            `↳ 連携の追撃が ${target.name} に ${extraDmg} ダメージ！（残HP:${target.hp}/${target.maxHp}）`,
            "warning"
          );
        }
      } else {
        appendBattleLog(
          this.state,
          `${actor.name} の【${skill.name}】！ ${affText}${critText}${defText}${target.name} に ${finalDmg} ダメージ！（残HP:${target.hp}/${target.maxHp}）`,
          "enemy"
        );
      }
      if (triggeredGuts) {
        this._onAllyGutsTriggered(target);
      }
      // ギミック紋章『逆転砂時計』：HP35%以下で1戦1回の全浄化＆吸収障壁展開
      const autoBarrierPct = target.stats?.uniqueEffects?.lowHpAutoBarrierPct || 0;
      if (
        target.hp > 0 &&
        target.hp <= target.maxHp * 0.35 &&
        !target.hourglassBarrierUsed &&
        autoBarrierPct > 0
      ) {
        target.hourglassBarrierUsed = true;
        target.statuses = [];
        this._grantAllyShield(target, Math.round(target.maxHp * (autoBarrierPct / 100)));
        appendBattleLog(
          this.state,
          `⏳【逆転砂時計】危機を察知し ${target.name} の状態異常を浄化＆吸収障壁を展開！`,
          "special"
        );
      }
      // セット効果『過熱蒸気炉』：被弾時に自身CT加速＆攻撃者へ炎上返し
      const onHitCt = target.stats?.uniqueEffects?.onHitCtBonus || 0;
      if (target.hp > 0 && onHitCt > 0) {
        target.ct = Math.min(95, (target.ct || 0) + onHitCt);
      }
      const onHitBurnPct = target.stats?.uniqueEffects?.onHitBurnChance || 0;
      if (onHitBurnPct > 0 && actor.hp > 0 && Math.random() < onHitBurnPct / 100) {
        this._tryApplyStatus(target, actor, {
          apply_status: { id: "burn", chance: 1, duration: 2 }
        });
        appendBattleLog(
          this.state,
          `🔥【過熱蒸気炉】熱波が ${actor.name} を灼いた！`,
          "status"
        );
      }
      this._tryApplyStatus(actor, target, skill);

      const targetModel = this.state.party.find((c) => c.id === target.id);
      if (targetModel) {
        processActionTags(this.state, targetModel, ["action:damaged"], 1, {
          silentGainLog: true
        });
        target.stats = calculateCharacterStats(targetModel);
      }

      // 味方の棘反射判定（軽減前ダメージ＋DEF参照・種族上限突破対応）
      const thornsCap = target.stats?.caps?.thornsPct || 50;
      const thornsPct = Math.min(thornsCap, target.stats?.thornsPct || 0);
      if (actor.hp > 0 && hpBeforeHit > 0 && thornsPct > 0) {
        const rawThorns = Math.max(
          1,
          Math.round(
            result.damage * (thornsPct / 100) * 0.55 +
              (target.stats?.DEF || 0) * (thornsPct / 100) * 0.6
          )
        );
        const thornsDmg = Math.min(rawThorns, Math.max(100, Math.round(target.maxHp * 0.65)));
        actor.hp = Math.max(0, actor.hp - thornsDmg);
        recordDamageDealt(this.state, thornsDmg, target.name, "棘反射", actor.name);
        if (targetModel) {
          processActionTags(this.state, targetModel, ["action:thorns"], 1, { silentGainLog: true });
          target.stats = calculateCharacterStats(targetModel);
        }
        appendBattleLog(
          this.state,
          `🌵【棘反射】${target.name} の棘装甲が ${actor.name} に ${thornsDmg} ダメージを跳ね返した！（残HP:${actor.hp}）`,
          "player"
        );
        if (actor.hp <= 0) {
          const onKillHealPct = target.stats?.onKillHealPct || 0;
          if (onKillHealPct > 0 && target.hp > 0 && target.hp < target.maxHp) {
            const killHeal = Math.min(
              target.maxHp - target.hp,
              Math.max(1, Math.round((target.maxHp * onKillHealPct) / 100))
            );
            target.hp += killHeal;
          }
          break;
        }
      }

      // 反撃OP判定（味方・敵双方生存かつ非スタン時、反撃＋連続反撃）
      const counterRate = Math.min(60, target.stats?.counterPct || 0);
      if (
        target.hp > 0 &&
        actor.hp > 0 &&
        counterRate > 0 &&
        !(target.statuses || []).some((s) => s.id === "stun") &&
        Math.random() * 100 < counterRate
      ) {
        const didCounter = this._performSingleCounter(target, actor, {
          isAssist: false,
          isChain: false
        });
        if (didCounter && target.hp > 0 && actor.hp > 0) {
          const chainCap = target.stats?.caps?.chainCounterPct || 80;
          const chainRate = Math.min(chainCap, target.stats?.chainCounterPct || 0);
          if (chainRate > 0 && Math.random() * 100 < chainRate) {
            this._performSingleCounter(target, actor, {
              isAssist: false,
              isChain: true
            });
          }
        }
        if (actor.hp <= 0) break;
      }

      // 援護反撃判定（他の味方被弾時に1敵行動あたり各キャラ最大1回）
      if (actor.hp > 0) {
        for (const guard of this.allies || []) {
          if (actor.hp <= 0) break;
          if (!guard || guard.id === target.id || guard.hp <= 0) continue;
          if (assistCounteredIds.has(guard.id)) continue;
          if ((guard.statuses || []).some((s) => s.id === "stun")) continue;

          const assistScale = Math.min(60, guard.stats?.uniqueEffects?.assistCounterScalePct || 0);
          const guardCounterRate = Math.min(60, guard.stats?.counterPct || 0);
          if (assistScale <= 0 || guardCounterRate <= 0) continue;

          assistCounteredIds.add(guard.id);
          const assistTriggerPct = (guardCounterRate * assistScale) / 100;
          if (Math.random() * 100 < assistTriggerPct) {
            const didAssistCounter = this._performSingleCounter(guard, actor, {
              isAssist: true,
              isChain: false
            });
            if (didAssistCounter && guard.hp > 0 && actor.hp > 0) {
              const gChainCap = guard.stats?.caps?.chainCounterPct || 80;
              const gChainRate = Math.min(gChainCap, guard.stats?.chainCounterPct || 0);
              if (gChainRate > 0 && Math.random() * 100 < gChainRate) {
                this._performSingleCounter(guard, actor, {
                  isAssist: true,
                  isChain: true
                });
              }
            }
          }
        }
        if (actor.hp <= 0) break;
      }
    }

    // 敵の自己追撃
    if (actor.hp > 0 && !(actor.statuses || []).some((s) => s.id === "stun")) {
      const eFollowRate = Math.min(50, actor.traits?.follow_up_pct || 0);
      const livingForFollow = (this.allies || []).filter((a) => a.hp > 0);
      if (eFollowRate > 0 && livingForFollow.length > 0 && Math.random() * 100 < eFollowRate) {
        const ft =
          lastHitAlly && lastHitAlly.hp > 0
            ? lastHitAlly
            : livingForFollow[Math.floor(Math.random() * livingForFollow.length)];
        this._performEnemyFollowHit(actor, ft, { isAssist: false, powerRate: 0.55 });
      }
    }

    // 敵の群れ援護追撃（1敵行動あたり最大2体まで）
    if (actor.hp > 0) {
      let eAssistCount = 0;
      for (const otherE of this.enemies || []) {
        if (eAssistCount >= 2) break;
        if (!otherE || otherE.id === actor.id || otherE.hp <= 0) continue;
        if ((otherE.statuses || []).some((s) => s.id === "stun")) continue;
        const eAssistRate = Math.min(45, otherE.traits?.assist_follow_pct || 0);
        if (eAssistRate <= 0) continue;
        const livingForAssist = (this.allies || []).filter((a) => a.hp > 0);
        if (livingForAssist.length === 0) break;
        if (Math.random() * 100 < eAssistRate) {
          const frontPool = livingForAssist.filter((a) => a.row === "front");
          const pool = frontPool.length > 0 ? frontPool : livingForAssist;
          const ft =
            lastHitAlly && lastHitAlly.hp > 0
              ? lastHitAlly
              : pool[Math.floor(Math.random() * pool.length)];
          this._performEnemyFollowHit(otherE, ft, {
            isAssist: true,
            powerRate: 0.5,
            leaderName: actor.name
          });
          eAssistCount += 1;
        }
      }
    }

    this._tickDownStatuses(actor);
  }

  /**
   * 作戦AIに基づく味方スキル選択（状態異常起点・起爆連携に対応）
   * @param {object} actor
   * @param {Array} aliveEnemies
   * @returns {object}
   */
  _chooseAllySkill(actor, aliveEnemies) {
    const basicAttack = getSkillById("skill_basic_attack");
    const activeSkills = (actor.skills || [])
      .map((id) => getSkillById(id))
      .filter(
        (s) =>
          s &&
          s.type === "active" &&
          actor.mp >= getEffectiveMpCost(actor, s) &&
          !(actor.skillCooldowns?.[s.id] > 0)
      );

    const healSkills = activeSkills.filter((s) => s.is_heal);
    const allyHealSkills = healSkills.filter(
      (s) => s.target === "ally" || s.target === "all_allies"
    );
    const selfHealSkills = healSkills.filter(
      (s) => s.target !== "ally" && s.target !== "all_allies"
    );
    const attackSkills = activeSkills.filter((s) => !s.is_heal && !s.is_defend);

    const aliveAllies = this.allies.filter((a) => a.hp > 0);
    const lowestAllyRatio =
      aliveAllies.length > 0
        ? Math.min(...aliveAllies.map((a) => a.hp / a.maxHp))
        : actor.hp / actor.maxHp;
    const hurtCount = aliveAllies.filter((a) => a.hp < a.maxHp * 0.75).length;

    const pickAllyHeal = () => {
      if (hurtCount >= 2) {
        const group = allyHealSkills.find((s) => s.target === "all_allies");
        if (group) return group;
      }
      return allyHealSkills[0];
    };

    const charModel = (this.state.party || []).find((c) => c.id === actor.id) || null;
    const resolveEffective = (s) => this._resolveAllyAttackSkill(charModel, s);

    // 複数敵の誰かに起爆できるスキル一覧（武器付与属性も含めて判定）
    const reactionSkills = attackSkills.filter((s) => {
      const eff = resolveEffective(s);
      return aliveEnemies.some((e) => this._findReaction(e, eff) !== null);
    });
    const reactionSkill = reactionSkills.length > 0 ? reactionSkills[0] : null;
    const anyEnemyNeedsStatus = (skill) =>
      skill.apply_status &&
      aliveEnemies.some((e) => !(e.statuses || []).some((st) => st.id === skill.apply_status.id));

    if (actor.aiStrategy === "combo") {
      if (lowestAllyRatio <= 0.45 && allyHealSkills.length > 0) {
        return pickAllyHeal();
      }
      if (actor.hp <= actor.maxHp * 0.3 && selfHealSkills.length > 0) {
        return selfHealSkills[0];
      }
      // 1. 起爆可能スキルが複数ある場合は期待価値（予兆解除・バフ・火力）が最大の技を選択
      if (reactionSkills.length > 0) {
        return [...reactionSkills].sort(
          (a, b) =>
            this._evaluateAllySkillScore(actor, charModel, b, aliveEnemies, "combo") -
            this._evaluateAllySkillScore(actor, charModel, a, aliveEnemies, "combo")
        )[0];
      }
      // 2. 敵にまだ付与していない状態異常の起点スキルがあれば期待価値最大を選択
      const setupSkills = attackSkills.filter((s) => anyEnemyNeedsStatus(s));
      if (setupSkills.length > 0) {
        return [...setupSkills].sort(
          (a, b) =>
            this._evaluateAllySkillScore(actor, charModel, b, aliveEnemies, "combo") -
            this._evaluateAllySkillScore(actor, charModel, a, aliveEnemies, "combo")
        )[0];
      }
      // 3. 起点持ちでない場合、起爆用の烈断撃は感電待ちのためMP節約しつつ非起爆技から期待価値最大を選択
      const nonTriggerAttacks = attackSkills.filter(
        (s) => !(s.tags || []).some((t) => t.startsWith("trigger:"))
      );
      if (nonTriggerAttacks.length > 0) {
        return [...nonTriggerAttacks].sort(
          (a, b) =>
            this._evaluateAllySkillScore(actor, charModel, b, aliveEnemies, "combo") -
            this._evaluateAllySkillScore(actor, charModel, a, aliveEnemies, "combo")
        )[0];
      }
      return basicAttack;
    }

    if (actor.aiStrategy === "heal_priority") {
      if (lowestAllyRatio <= 0.72 && allyHealSkills.length > 0) {
        return pickAllyHeal();
      }
      if (actor.hp <= actor.maxHp * 0.5 && selfHealSkills.length > 0) {
        return selfHealSkills[0];
      }
      if (reactionSkill) {
        return reactionSkill;
      }
      if (attackSkills.length > 0) {
        const sorted = [...attackSkills].sort((a, b) => a.mp_cost - b.mp_cost);
        return sorted[0];
      }
      return basicAttack;
    }

    if (actor.aiStrategy === "conserve") {
      return basicAttack;
    }

    if (actor.aiStrategy === "balanced" || actor.aiStrategy === "skill_train") {
      // 緊急回復だけは最優先（ピンチ防止）
      if (lowestAllyRatio <= 0.4 && allyHealSkills.length > 0) {
        return pickAllyHeal();
      }
      if (actor.hp <= actor.maxHp * 0.3 && selfHealSkills.length > 0) {
        return selfHealSkills[0];
      }

      const rawCandidates = [...attackSkills];
      if (lowestAllyRatio < 0.9 && allyHealSkills.length > 0) {
        rawCandidates.push(...allyHealSkills);
      }
      if (actor.hp < actor.maxHp * 0.9 && selfHealSkills.length > 0) {
        rawCandidates.push(...selfHealSkills);
      }
      const seenIds = new Set();
      const candidates = rawCandidates.filter((s) => {
        if (!s || s.id === "skill_basic_attack" || s.id === "skill_defend") return false;
        if (seenIds.has(s.id)) return false;
        seenIds.add(s.id);
        return true;
      });
      if (candidates.length === 0) {
        return basicAttack;
      }

      let pool = candidates;
      if (actor.aiStrategy === "skill_train") {
        const trainable = candidates.filter((s) => {
          const meta = actor.skillMetaMap?.[s.id];
          const isGrowable = meta?.source === "job" || meta?.source === "inherited";
          const notMax = (meta?.level || 1) < SKILL_GROWTH_CONFIG.maxLevel;
          return isGrowable && notMax;
        });
        if (trainable.length > 0) {
          pool = trainable;
        }
      }

      const counts = this.skillRotationCounts[actor.id] || {};
      let bestSkill = pool[0];
      let bestCount = counts[bestSkill.id] || 0;
      for (let i = 1; i < pool.length; i++) {
        const c = counts[pool[i].id] || 0;
        if (c < bestCount) {
          bestCount = c;
          bestSkill = pool[i];
        }
      }
      return bestSkill;
    }

    // 全力攻撃（aggressive）：敵数・弱点/耐性・確定会心・貫通・リアクション・支援バフ未付与を加味した期待価値最大を選択
    if (lowestAllyRatio <= 0.35 && allyHealSkills.length > 0) {
      return pickAllyHeal();
    }
    if (actor.hp <= actor.maxHp * 0.25 && selfHealSkills.length > 0) {
      return selfHealSkills[0];
    }
    const aggrPool = attackSkills.length > 0 ? attackSkills : [basicAttack];
    const sortedAggr = [...aggrPool].sort(
      (a, b) =>
        this._evaluateAllySkillScore(actor, charModel, b, aliveEnemies, "aggressive") -
        this._evaluateAllySkillScore(actor, charModel, a, aliveEnemies, "aggressive")
    );
    return sortedAggr[0] || basicAttack;
  }

  /**
   * 味方パーティに指定の一時バフが必要（未付与または残1T）かどうかを判定する
   * @param {object|null} actor
   * @param {string} buffId
   * @returns {boolean}
   */
  _needsSupportBuff(actor, buffId) {
    if (!buffId) return false;
    const aliveAllies = (this.allies || []).filter((a) => a.hp > 0);
    if (aliveAllies.length === 0) return false;
    const hasFresh = (u) => (u?.buffs || []).some((b) => b.id === buffId && b.duration >= 2);
    if (actor && !hasFresh(actor)) return true;
    const needCount = aliveAllies.filter((a) => !hasFresh(a)).length;
    return needCount >= Math.ceil(aliveAllies.length / 2);
  }

  /**
   * 単体対象に対するスキルの期待ダメージ＋戦術価値スコアを算出する（乱数なし）
   * @param {object} actor
   * @param {object} target
   * @param {object} effectiveSkill
   * @param {string} strategy
   * @returns {number}
   */
  _estimateSingleTargetDamageScore(actor, target, effectiveSkill, strategy = "aggressive") {
    if (!actor || !target || !effectiveSkill) return 0;
    const isMagic = effectiveSkill.stat_type === "MATK";
    let attackStat = isMagic ? actor.stats.MATK : actor.stats.ATK;
    if (effectiveSkill.hybrid_matk_rate) {
      attackStat += (actor.stats.MATK || 0) * effectiveSkill.hybrid_matk_rate;
    }
    const defToAtkRate =
      (effectiveSkill.def_to_atk_rate || 0) +
      (actor.stats?.uniqueEffects?.defToAtkPct || 0) / 100;
    if (defToAtkRate > 0) {
      attackStat += (actor.stats?.DEF || 0) * defToAtkRate;
    }
    const darkSurgePct = this._getUnitBuffPct(actor, "dark_surge");
    if (darkSurgePct > 0) attackStat *= 1 + darkSurgePct / 100;

    const reaction = this._findReaction(target, effectiveSkill);
    const critChance = Math.min(
      1,
      Math.max(
        0,
        ((actor.stats.critRate || 5) + (effectiveSkill.crit_bonus_pct || 0)) / 100
      )
    );
    const expectedCritMult =
      reaction?.guaranteed_crit || effectiveSkill.guaranteed_crit
        ? actor.stats.critMult || 1.5
        : 1 + critChance * ((actor.stats.critMult || 1.5) - 1);

    let rawDef = isMagic ? target.stats.MDEF : target.stats.DEF;
    const earthFortifyPct = this._getUnitBuffPct(target, "earth_fortify");
    if (earthFortifyPct > 0) rawDef *= 1 + earthFortifyPct / 100;
    const armorBreakMult = (target.statuses || []).some((s) => s.id === "armor_break") ? 0.7 : 1.0;
    const defIgnoreRate = Math.min(
      0.9,
      (effectiveSkill.def_ignore_rate || 0) +
        (reaction?.def_ignore_rate || 0) +
        Math.min(actor.stats?.caps?.defPenPct || 60, actor.stats?.defPenPct || 0) / 100 +
        (effectiveSkill._isNonElementalMastery
          ? NON_ELEMENTAL_WEAPON_CONFIG.pureDefIgnorePct / 100
          : 0)
    );
    const effectiveDef = rawDef * armorBreakMult * (1 - defIgnoreRate);
    const atkDefRatio = effectiveDef > 0 ? attackStat / effectiveDef : 2.0;
    const armorWallMult = atkDefRatio < 1.0 ? Math.max(0.55, 0.55 + 0.45 * atkDefRatio) : 1.0;
    const rowMult = !isMagic && actor.row === "front" ? 1.05 : 1.0;
    const { powerMult: growthMult } = this._getSkillGrowthMults(actor, effectiveSkill);
    const hits = Math.max(1, Number(effectiveSkill.hits) || 1);

    let elementMult = 1.0;
    if (effectiveSkill.element && effectiveSkill.element !== "none") {
      if ((target.weaknesses || []).includes(effectiveSkill.element)) elementMult = 1.3;
      else if ((target.resistances || []).includes(effectiveSkill.element)) elementMult = 0.7;
      elementMult *= 1 + (actor.stats.elementDmgPct?.[effectiveSkill.element] || 0) / 100;
    }

    const aura = getPartyAuraBonuses(this.state);
    const reactionMult = reaction
      ? (reaction.damage_multiplier || 1.0) *
        (1 + ((actor.stats?.reactionDmgPct || 0) + (aura?.partyReactionDmgPct || 0)) / 100)
      : 1.0;
    const defStatusCount = (target.statuses || []).length;
    const perStatusPct =
      (effectiveSkill.status_count_bonus_pct || 0) +
      (actor.stats?.uniqueEffects?.perStatusDmgPct || 0);
    const statusCountMult =
      defStatusCount > 0 && perStatusPct > 0 ? 1 + defStatusCount * (perStatusPct / 100) : 1.0;
    const missingHpRatio = actor.maxHp > 0 ? Math.max(0, 1 - actor.hp / actor.maxHp) : 0;
    const lowHpPct =
      (effectiveSkill.low_hp_bonus_pct || 0) +
      (actor.stats?.uniqueEffects?.lowHpAtkBonusPct || 0);
    const lowHpMult = lowHpPct > 0 ? 1 + missingHpRatio * (lowHpPct / 100) : 1.0;
    const bossMult =
      target.isBoss && (actor.stats?.bossDmgPct || 0) > 0
        ? 1 + actor.stats.bossDmgPct / 100
        : 1.0;
    const enemyWardPct = this._getUnitBuffPct(target, "holy_ward");
    const enemyWardMult = enemyWardPct > 0 ? 1 - enemyWardPct / 100 : 1.0;

    let score =
      attackStat *
      (effectiveSkill.power_rate || 1.0) *
      hits *
      growthMult *
      rowMult *
      armorWallMult *
      (80 / (80 + effectiveDef)) *
      elementMult *
      (effectiveSkill._isResonance ? 1.1 : 1.0) *
      (effectiveSkill._isNonElementalMastery
        ? 1 + NON_ELEMENTAL_WEAPON_CONFIG.pureDamageBonusPct / 100
        : 1.0) *
      reactionMult *
      statusCountMult *
      lowHpMult *
      bossMult *
      expectedCritMult *
      enemyWardMult;

    if (reaction) {
      if (reaction.splash_ratio > 0) {
        const otherCount = (this.enemies || []).filter((e) => e.hp > 0 && e.id !== target.id).length;
        if (otherCount > 0) {
          score *= 1 + reaction.splash_ratio * Math.min(3, otherCount) * 0.45;
        }
      }
      if (reaction.extra_hits_per_debuff > 0) {
        const extraHits = Math.min(
          reaction.max_extra_hits || 3,
          defStatusCount * reaction.extra_hits_per_debuff
        );
        if (extraHits > 0) {
          score *= 1 + (extraHits * (reaction.extra_hit_power_rate || 0.3)) / hits;
        }
      }
      if (target.charging && reaction.cancel_boss_charge) {
        score *= 2.2;
      }
      if (reaction.grant_buff?.id && this._needsSupportBuff(actor, reaction.grant_buff.id)) {
        score *= strategy === "combo" ? 2.0 : 1.65;
      }
    }

    return score;
  }

  /**
   * 味方スキルの全体／単体期待価値スコアを返す
   * @param {object} actor
   * @param {object|null} charModel
   * @param {object} skill
   * @param {Array<object>} aliveEnemies
   * @param {string} strategy
   * @returns {number}
   */
  _evaluateAllySkillScore(actor, charModel, skill, aliveEnemies, strategy = "aggressive") {
    if (!skill || !Array.isArray(aliveEnemies) || aliveEnemies.length === 0) return 0;
    const effectiveSkill = this._resolveAllyAttackSkill(charModel, skill);
    if (effectiveSkill.target === "all") {
      return aliveEnemies.reduce(
        (sum, e) => sum + this._estimateSingleTargetDamageScore(actor, e, effectiveSkill, strategy),
        0
      );
    }
    let best = 0;
    for (const e of aliveEnemies) {
      const sc = this._estimateSingleTargetDamageScore(actor, e, effectiveSkill, strategy);
      if (sc > best) best = sc;
    }
    return best;
  }

  /**
   * SPEC 8-2 に基づくダメージ計算（軽減率方式＋リアクション防御無視＆倍率）
   * @param {object} attacker
   * @param {object} defender
   * @param {object} skill
   * @param {object|null} reaction
   * @returns {{ damage: number, isCrit: boolean, elementMult: number }}
   */
  _calculateDamage(attacker, defender, skill, reaction = null) {
    const isMagic = skill.stat_type === "MATK";
    let attackStat = isMagic ? attacker.stats.MATK : attacker.stats.ATK;
    if (skill.hybrid_matk_rate) {
      attackStat += attacker.stats.MATK * skill.hybrid_matk_rate;
    }
    const defToAtkRate =
      (skill.def_to_atk_rate || 0) +
      (attacker.side === "ally" ? (attacker.stats?.uniqueEffects?.defToAtkPct || 0) / 100 : 0);
    if (defToAtkRate > 0) {
      attackStat += (attacker.stats?.DEF || 0) * defToAtkRate;
    }
    const darkSurgePct = this._getUnitBuffPct(attacker, "dark_surge");
    if (darkSurgePct > 0) {
      attackStat *= 1 + darkSurgePct / 100;
    }

    const lockOnStacks =
      this._hasRaceGimmick(attacker, "automata_lockon") &&
      attacker.lockOnTargetId === defender.id
        ? Math.min(5, attacker.lockOnStacks || 0)
        : 0;
    const critChance =
      ((attacker.stats.critRate || 5) + (skill.crit_bonus_pct || 0) + lockOnStacks * 6) / 100;
    const isCrit =
      Boolean(reaction?.guaranteed_crit || skill.guaranteed_crit) || Math.random() < critChance;
    const critMult = isCrit ? attacker.stats.critMult || 1.5 : 1.0;

    let rawDef = isMagic ? defender.stats.MDEF : defender.stats.DEF;
    const earthFortifyPct = this._getUnitBuffPct(defender, "earth_fortify");
    if (earthFortifyPct > 0) {
      rawDef *= 1 + earthFortifyPct / 100;
    }
    const armorBreakMult = (defender.statuses || []).some((s) => s.id === "armor_break")
      ? 0.7
      : 1.0;
    const critDefPenBonus =
      isCrit && attacker.side === "ally"
        ? (attacker.stats?.uniqueEffects?.critDefPenPct || 0) / 100
        : 0;
    const defIgnoreRate = Math.min(
      0.9,
      (skill.def_ignore_rate || 0) +
        (reaction?.def_ignore_rate || 0) +
        Math.min(attacker.stats?.caps?.defPenPct || 60, attacker.stats?.defPenPct || 0) / 100 +
        critDefPenBonus +
        (skill._isNonElementalMastery ? NON_ELEMENTAL_WEAPON_CONFIG.pureDefIgnorePct / 100 : 0) +
        (attacker.side === "enemy" ? attacker.enemyDefIgnoreRate || 0 : 0)
    );
    const effectiveDef = rawDef * armorBreakMult * (1 - defIgnoreRate);

    const rowMult = !isMagic && attacker.side === "ally" && attacker.row === "front" ? 1.05 : 1.0;
    const { powerMult: skillGrowthMult } = this._getSkillGrowthMults(attacker, skill);
    const atkDefRatio = effectiveDef > 0 ? attackStat / effectiveDef : 2.0;
    const armorWallMult =
      atkDefRatio < 1.0 ? Math.max(0.55, 0.55 + 0.45 * atkDefRatio) : 1.0;

    const baseDamage =
      attackStat *
      (skill.power_rate || 1.0) *
      skillGrowthMult *
      rowMult *
      armorWallMult *
      (80 / (80 + effectiveDef));

    let elementMult = 1.0;
    let affinity = "neutral";
    if (skill.element && skill.element !== "none") {
      if ((defender.weaknesses || []).includes(skill.element)) {
        elementMult = 1.3;
        affinity = "weak";
      } else if ((defender.resistances || []).includes(skill.element)) {
        elementMult = 0.7;
        affinity = "resist";
      }
      const elemBonusPct = attacker.stats.elementDmgPct?.[skill.element] || 0;
      elementMult *= 1 + elemBonusPct / 100;
    }

    const aura = attacker.side === "ally" ? getPartyAuraBonuses(this.state) : null;
    const resonanceMult = skill._isResonance ? 1.1 : 1.0;
    const pureWeaponMult = skill._isNonElementalMastery
      ? 1 + NON_ELEMENTAL_WEAPON_CONFIG.pureDamageBonusPct / 100
      : 1.0;
    const reactionMult = reaction
      ? (reaction.damage_multiplier || 1.0) *
        (1 + ((attacker.stats?.reactionDmgPct || 0) + (aura?.partyReactionDmgPct || 0)) / 100)
      : 1.0;
    const statusTargetBonusPct =
      attacker.side === "ally" && (defender.statuses || []).length > 0
        ? attacker.stats?.uniqueEffects?.statusTargetDmgPct || 0
        : 0;
    const statusTargetMult = 1 + statusTargetBonusPct / 100;
    const defStatusCount = (defender.statuses || []).length;
    const perStatusPct =
      (skill.status_count_bonus_pct || 0) +
      (attacker.side === "ally" ? attacker.stats?.uniqueEffects?.perStatusDmgPct || 0 : 0);
    const statusCountMult =
      defStatusCount > 0 && perStatusPct > 0 ? 1 + defStatusCount * (perStatusPct / 100) : 1.0;
    const missingHpRatio =
      attacker.maxHp > 0 ? Math.max(0, 1 - attacker.hp / attacker.maxHp) : 0;
    const lowHpPct =
      (skill.low_hp_bonus_pct || 0) +
      (attacker.side === "ally" ? attacker.stats?.uniqueEffects?.lowHpAtkBonusPct || 0 : 0);
    const lowHpMult = lowHpPct > 0 ? 1 + missingHpRatio * (lowHpPct / 100) : 1.0;
    const bossMult =
      defender?.isBoss && (attacker.stats?.bossDmgPct || 0) > 0
        ? 1 + attacker.stats.bossDmgPct / 100
        : 1.0;
    const lockOnDmgMult = lockOnStacks > 0 ? 1 + lockOnStacks * 0.08 : 1.0;
    const crescendoPer =
      attacker.side === "ally" ? attacker.stats?.uniqueEffects?.crescendoDmgPct || 0 : 0;
    const crescendoMult =
      attacker.side === "ally" && attacker.crescendoStacks > 0 && crescendoPer > 0
        ? 1 + (attacker.crescendoStacks * crescendoPer) / 100
        : 1.0;
    const allyModel =
      attacker.side === "ally"
        ? (this.state.party || []).find((c) => c.id === attacker.id) || null
        : null;
    let crestResonanceMult = 1.0;
    if (allyModel && skill.crest_resonance) {
      const eqCrest = allyModel.equipment?.crest;
      if (eqCrest) {
        const rarityBonusMap = { common: 15, magic: 22, rare: 30, epic: 40, legendary: 52 };
        const baseCrestDef = getItemById(eqCrest.baseId || eqCrest.id);
        const rarityPct = rarityBonusMap[eqCrest.rarity] || 15;
        const fusionPct = baseCrestDef?.fusion_only ? 15 : 0;
        const enhancePct = Math.min(20, (Number(eqCrest.enhanceLevel) || 0) * 2);
        crestResonanceMult = 1 + (rarityPct + fusionPct + enhancePct) / 100;
      }
    }
    let masteryScaleMult = 1.0;
    if (allyModel && skill.mastery_scale?.masteryId) {
      const mRank = getMasteryRank(this.state, allyModel, skill.mastery_scale.masteryId);
      const mPct = Math.min(
        Number(skill.mastery_scale.maxPct) || 60,
        mRank * (Number(skill.mastery_scale.pctPerRank) || 2)
      );
      if (mPct > 0) {
        masteryScaleMult = 1 + mPct / 100;
      }
    }
    const rand = 0.95 + Math.random() * 0.1;
    const enemyWardPct =
      defender.side === "enemy" ? this._getUnitBuffPct(defender, "holy_ward") : 0;
    const enemyWardMult = enemyWardPct > 0 ? 1 - enemyWardPct / 100 : 1.0;

    const finalDamage = Math.max(
      1,
      Math.round(
        baseDamage *
          elementMult *
          resonanceMult *
          pureWeaponMult *
          reactionMult *
          statusTargetMult *
          statusCountMult *
          lowHpMult *
          bossMult *
          lockOnDmgMult *
          crescendoMult *
          crestResonanceMult *
          masteryScaleMult *
          critMult *
          enemyWardMult *
          rand
      )
    );

    return {
      damage: finalDamage,
      isCrit,
      elementMult,
      affinity,
      isPrismAdapted: Boolean(skill._isPrismAdapted),
      isResonance: Boolean(skill._isResonance),
      isNonElementalBonus: Boolean(skill._isNonElementalMastery)
    };
  }

  /**
   * パーティ人数分配と敵とのレベル差補正を反映し、キャラ＆ジョブへEXPを付与する
   * @param {object} char
   * @param {number} rawExp
   * @param {number} avgEnemyLv
   * @returns {number}
   */
  _grantCharacterBattleExp(char, rawExp, avgEnemyLv, options = {}) {
    const partyCount = Math.max(1, this.state.party?.length || 1);
    const partyExpMult = 1 / (1 + (partyCount - 1) * 0.28);

    const diff = (char.level || 1) - avgEnemyLv;
    let lvDiffMult = 1.0;
    if (diff > 2) {
      lvDiffMult = Math.max(0.2, 1.0 - (diff - 2) * 0.15);
    } else if (diff <= -2) {
      lvDiffMult = Math.min(1.2, 1.0 + Math.abs(diff + 1) * 0.08);
    }

    const charStats = calculateCharacterStats(char);
    const achBonus = getAchievementBonuses(this.state);
    const caravanBonus = getCaravanBonuses(this.state);
    const auraBonus = getPartyAuraBonuses(this.state);
    const blessingExpPct = this._getActiveBlessingEffects().expGainPct || 0;
    const townExpPct = getTownRankBonuses(this.state, this.state.currentRegionId || "arcadia").expGainPct || 0;
    const expGainMult =
      1 +
      Math.min(150, charStats.expGainPct || 0) / 100 +
      blessingExpPct / 100 +
      townExpPct / 100 +
      (achBonus.expGainPct || 0) / 100 +
      (caravanBonus.expGainPct || 0) / 100 +
      (auraBonus.partyExpBonusPct || 0) / 100;
    const spotExpMult = Number(options?.expMult) || 1;
    const finalExp = Math.max(
      1,
      Math.round(rawExp * partyExpMult * lvDiffMult * expGainMult * spotExpMult)
    );
    char.exp += finalExp;

    const job = getJobById(char.jobId);
    while (char.exp >= getRequiredExp(char.level)) {
      char.exp -= getRequiredExp(char.level);
      char.level += 1;
      if (job && job.level_up_growth) {
        for (const [statKey, amount] of Object.entries(job.level_up_growth)) {
          char.levelGrowth[statKey] = (char.levelGrowth[statKey] || 0) + amount;
        }
      }
      appendBattleLog(
        this.state,
        `★ ${char.name} は Lv.${char.level} に上がった！（${job ? job.name : "冒険者"}成長）`,
        "levelup"
      );
      const raceDef = getRaceById(char.raceId);
      for (const rSkill of raceDef?.skills || []) {
        if (rSkill.unlockLevel === char.level) {
          appendBattleLog(
            this.state,
            `🧬【種族スキル解放！】${char.name}（${raceDef.name}）は【${rSkill.name}】を習得した！（Lv.${char.level}）`,
            "special"
          );
        }
      }
    }

    grantJobExp(this.state, char, finalExp, { jobExpMult: Number(options?.jobExpMult) || 1 });
    return finalExp;
  }

  /**
   * 勝利処理：報酬加算・レベルアップ・ジョブ成長・地域貢献度・戦利品判定
   */
  _handleVictory() {
    this.phase = "victory_wait";
    this.pendingActorId = null;
    let gainedExp = 0;
    let gainedGold = 0;
    let lvSum = 0;
    for (const enemy of this.enemies) {
      gainedExp += enemy.exp || 0;
      gainedGold += enemy.gold || 0;
      lvSum += enemy.level || 1;
    }
    const avgEnemyLv = this.enemies.length > 0 ? lvSum / this.enemies.length : 1;

    const currentRegionId = this.state.currentRegionId || "arcadia";
    const babelCtx = this.mode === "babel" ? this.babelContext : null;
    const spot =
      this.mode === "dungeon"
        ? this.dungeonContext?.spot
        : babelCtx
          ? {
              id: "babel_tower",
              name: `バベルの塔 ${babelCtx.floor}F`,
              rarity_bonus_pct: babelCtx.scaling?.rarityBonusPct || 220
            }
          : getSpotById(this.state.currentSpotId);
    const routeBonus = spot?.reward_bonuses || {};
    const townBonus = getTownRankBonuses(this.state, currentRegionId);
    const achBonus = getAchievementBonuses(this.state);
    const caravanBonus = getCaravanBonuses(this.state);
    const blessing = this._getActiveBlessingEffects();
    const partyGoldGainPct = Math.min(
      120,
      this.state.party.reduce((sum, c) => sum + (calculateCharacterStats(c).goldGainPct || 0), 0) +
        getSharedMasteryPassiveTotal(this.state, "gold_gain_pct", 40) +
        (caravanBonus.goldGainPct || 0)
    );
    gainedGold = Math.round(
      gainedGold *
        (1 +
          (partyGoldGainPct +
            (blessing.goldGainPct || 0) +
            townBonus.goldGainPct +
            (achBonus.goldGainPct || 0)) /
            100) *
        (Number(routeBonus.goldMult) || 1)
    );

    this.state.totalKills += this.enemies.length;
    if (!this.state.repeatableQuestKills) {
      this.state.repeatableQuestKills = {};
    }
    this.state.repeatableQuestKills[currentRegionId] =
      (this.state.repeatableQuestKills[currentRegionId] || 0) + this.enemies.length;
    this.state.gold += gainedGold;
    recordStatIncrement(this.state, "totalBattlesWon", 1);
    recordStatIncrement(this.state, "totalGoldEarned", gainedGold);
    for (const e of this.enemies) {
      recordEnemyKill(this.state, e);
    }

    let totalDropBonus =
      (blessing.dropRatePct || 0) +
      townBonus.dropRatePct +
      (achBonus.dropRatePct || 0) +
      (caravanBonus.dropRatePct || 0) +
      (Number(routeBonus.dropRatePct) || 0) +
      getSharedMasteryPassiveTotal(this.state, "drop_rate_pct", 30);
    let totalRareMatBonus =
      (blessing.rareMaterialPct || 0) +
      (caravanBonus.rareMaterialPct || 0) +
      (Number(routeBonus.rareMaterialPct) || 0) +
      getSharedMasteryPassiveTotal(this.state, "rare_material_rate", 40);
    let totalRarityUp =
      (blessing.rarityUpPct || 0) +
      townBonus.rarityUpPct +
      (achBonus.rarityUpPct || 0) +
      (caravanBonus.rarityUpPct || 0) +
      (Number(routeBonus.rarityUpPct) || 0) +
      getSharedMasteryPassiveTotal(this.state, "rarity_up_pct", 80);
    let heroExp = gainedExp;
    for (let i = 0; i < this.state.party.length; i++) {
      const char = this.state.party[i];
      const granted = this._grantCharacterBattleExp(char, gainedExp, avgEnemyLv, {
        expMult: routeBonus.expMult,
        jobExpMult: routeBonus.jobExpMult
      });
      if (i === 0) heroExp = granted;

      const allyRuntime = this.allies.find((a) => a.id === char.id);
      if (allyRuntime) {
        allyRuntime.level = char.level;
        allyRuntime.jobLevel = char.jobLevels?.[char.jobId]?.level || 1;
      }

      for (const spec of getCharacterActivePassiveSpecs(char)) {
        grantSkillExp(this.state, char, spec.skill.id, 1, spec.source);
      }

      if ((Number(routeBonus.masteryExpExtra) || 0) > 0) {
        processActionTags(
          this.state,
          char,
          ["action:melee"],
          Number(routeBonus.masteryExpExtra),
          { silentGainLog: true }
        );
      }

      const derived = calculateCharacterStats(char);
      totalDropBonus += derived.dropRatePct || 0;
      totalRareMatBonus += derived.rareMaterialPct || 0;
      totalRarityUp += derived.rarityUpPct || 0;
    }

    appendBattleLog(
      this.state,
      `勝利！ EXP +${heroExp} / ${gainedGold} G を獲得した！`,
      "win"
    );

    const rareKillCount = this.enemies.filter((e) => e.isRare).length;
    addRegionContrib(this.state, currentRegionId, 1 + rareKillCount * 8);
    const activeSecretDepth = supportsSecretDepth(spot)
      ? this.mode === "dungeon"
        ? this.dungeonContext?.secretDepth || 0
        : getSelectedSecretDepth(this.state, spot.id)
      : 0;
    const depthMults =
      activeSecretDepth > 0 ? getSecretDepthMultipliers(activeSecretDepth) : null;
    if (depthMults) {
      totalDropBonus += depthMults.dropRatePctAdd || 0;
      totalRarityUp += depthMults.rarityBonusAdd || 0;
    }
    if (babelCtx?.scaling) {
      totalDropBonus += babelCtx.scaling.dropRatePctAdd || 0;
    }

    // 高難度試練（バベルの塔／覚醒深度秘境）勝利で共有熟練度『試練踏破学』を成長
    if (this.mode === "babel") {
      processActionTags(
        this.state,
        this.state.party?.[0] || null,
        ["adventure:babel"],
        babelCtx?.isBoss ? 2 : 1,
        { onlyShared: true }
      );
    }
    if (activeSecretDepth > 0) {
      processActionTags(
        this.state,
        this.state.party?.[0] || null,
        ["adventure:secret_depth"],
        activeSecretDepth,
        { onlyShared: true }
      );
    }
    const lootRes = processBattleLoot(this.state, this.enemies, spot, {
      dropRatePct: totalDropBonus,
      rareMaterialPct: totalRareMatBonus,
      rarityUpPct: totalRarityUp,
      secretDepth: activeSecretDepth
    });

    // 自動周回秘境・特別航路の覚醒深度進行＆初達成報酬チェック
    if (this.mode === "field" && supportsSecretDepth(spot)) {
      const depthRes = advanceSecretRealmDepth(this.state, spot.id, activeSecretDepth, {
        isDungeon: false
      });
      if (depthRes.clearedRewardDepth !== null && depthRes.rewardNotes.length > 0) {
        appendBattleLog(
          this.state,
          `🏆【秘境制覇！覚醒深度${depthRes.clearedRewardDepth}】${spot.name} を規定勝利達成！（報酬：${depthRes.rewardNotes.join(" / ")}）`,
          "special"
        );
      }
      if (depthRes.unlockedNewDepth) {
        appendBattleLog(
          this.state,
          `✦【覚醒深度解放！】『${spot.name}』の覚醒深度 ${depthRes.newMaxDepth} が解放された！`,
          "discovery"
        );
      }
    }

    // 連鎖イベントの試練戦闘勝利報酬 or 通常レア敵（はぐれモンスター）報酬
    const trialReward = this.activeTrialReward;
    this.activeTrialReward = null;
    if (trialReward) {
      const regionId = this.state.currentRegionId || "arcadia";
      const region = getRegionById(regionId);
      const trialNotes = this._grantChainOrTrialReward(trialReward, region, spot);
      const trialExp = Math.max(1, trialReward.masteryExp || 5);
      const gainedTrialMasteries =
        Array.isArray(trialReward.masteryTags) && trialReward.masteryTags.length > 0
          ? processPartyActionTags(
              this.state,
              this.state.party || [],
              trialReward.masteryTags,
              trialExp,
              { silentGainLog: true }
            )
          : [];
      const gainSuffix = this._formatMasteryGainSuffix(gainedTrialMasteries, {
        isPartyAll: (this.state.party?.length || 0) >= 2,
        isRareBonus: true
      });
      const rwText = trialNotes.length > 0 ? trialNotes.join(" / ") : "試練の証";
      appendBattleLog(
        this.state,
        `⚔️【試練達成：${trialReward.chainName}】${rwText} を獲得した！${gainSuffix}`,
        "special"
      );
    } else {
      const rareEnemies = this.enemies.filter((e) => e.isRare);
      if (rareEnemies.length > 0) {
        const regionId = this.state.currentRegionId || "arcadia";
        for (const rEnemy of rareEnemies) {
          const bonusDrop = rollEquipmentDrop(regionId, rEnemy.level || 1, {
            rarityBonusPct: totalRarityUp + 150,
            guaranteeMinRarity: "rare"
          });
          if (bonusDrop) {
            this.state.inventory.equipment.push(bonusDrop);
            recordItemDiscovered(this.state, bonusDrop.baseId);
            this.state.unreadLootCount = (this.state.unreadLootCount || 0) + 1;
            const rLabel = RARITY_META[bonusDrop.rarity]?.label || bonusDrop.rarity;
            appendBattleLog(
              this.state,
              `✨【レア敵報酬】${rLabel}『${bonusDrop.name}』を獲得した！`,
              "loot"
            );
          }
          const stoneChance =
            rEnemy.templateId === "rare_astral_spirit" || rEnemy.templateId === "rare_crystal_wolf"
              ? 0.55
              : 0.35;
          if (Math.random() < stoneChance) {
            this.state.inventory.materials.mat_protect_stone =
              (this.state.inventory.materials.mat_protect_stone || 0) + 1;
            appendBattleLog(
              this.state,
              `🛡【レア敵報酬】希少アイテム【星護の保護石】を手に入れた！`,
              "loot"
            );
          }
          if (rEnemy.templateId === "rare_mirage_phoenix") {
            const phoenixGained = processPartyActionTags(
              this.state,
              this.state.party || [],
              ["adventure:appraise", "adventure:gather"],
              4,
              { silentGainLog: true }
            );
            const gainSuffix = this._formatMasteryGainSuffix(phoenixGained, {
              isPartyAll: (this.state.party?.length || 0) >= 2,
              isRareBonus: true
            });
            appendBattleLog(
              this.state,
              `🐦‍🔥【レア敵報酬】はぐれ陽炎の雛鳥の温もりが一行に閃きを与えた！${gainSuffix}`,
              "special"
            );
          }
        }
      }
    }

    // 勝利ごとに探索祝福バフの残り戦数を1消費（新規付与があった試練達成後でも、今回付与分は次戦からカウントする）
    if (!trialReward?.blessingId) {
      this._consumeExploreBlessingBattle();
    }

    // 戦闘勝利回数連動の控え遠征を進捗させる（フィールド・ダンジョン両対応）
    advanceExpeditionsOnBattleWin(this.state);

    if (this.mode === "field") {
      saveState(this.state);
      return;
    }

    if (this.mode === "babel") {
      this.running = false;
      this._clearTimer();
      saveState(this.state);
      if (this.babelContext?.onComplete) {
        const cb = this.babelContext.onComplete;
        this.babelContext = null;
        cb({
          outcome: "victory",
          alliesState: this.allies,
          gainedGold,
          droppedCount: lootRes?.droppedCount || 0,
          dropRatePct: totalDropBonus,
          rarityUpPct: totalRarityUp
        });
      }
      return;
    }

    // ダンジョン戦勝利時はループを止めて DungeonEngine へ結果を引き渡す
    this.running = false;
    this._clearTimer();
    saveState(this.state);
    if (this.dungeonContext?.onComplete) {
      const cb = this.dungeonContext.onComplete;
      this.dungeonContext = null;
      cb({
        outcome: "victory",
        alliesState: this.allies,
        gainedGold,
        droppedCount: lootRes?.droppedCount || 0
      });
    }
  }

  /**
   * フィールド自動周回中の隠しスポット発見判定
   * @param {object|undefined} spot
   */
  _checkDiscoveryDrops(spot) {
    if (!spot || !Array.isArray(spot.discovery_drops)) return;
    const regionRank = this.state.regionContrib?.[this.state.currentRegionId || "arcadia"]?.rank || 1;
    for (const drop of spot.discovery_drops) {
      if ((this.state.unlockedSpots || []).includes(drop.target_spot_id)) {
        continue;
      }
      if (drop.required_town_rank && regionRank < drop.required_town_rank) {
        continue;
      }
      const bonusMasteryId = drop.bonus_mastery;
      const maxRank = bonusMasteryId
        ? Math.max(0, ...this.state.party.map((c) => getMasteryRank(this.state, c, bonusMasteryId)))
        : 0;
      const expLoreSpotBonus =
        (getPartyMasteryPassiveTotal(this.state, "hidden_spot_rate", 15) +
          (getCaravanBonuses(this.state).hiddenSpotRatePct || 0)) /
        100;
      const lensBonus = isRelicActive(this.state, "relic_discovery_lens") ? 0.025 : 0;
      const crownMult = isRelicActive(this.state, "key_eternal_crown") ? 2 : 1;
      const chance = drop.is_secret_realm
        ? Math.min(
            crownMult > 1 ? 0.07 : 0.035,
            ((drop.base_chance || 0.005) + maxRank * 0.0005 + expLoreSpotBonus * 0.25 + lensBonus * 0.3) *
              crownMult
          )
        : Math.min(
            0.25,
            (drop.base_chance || 0.015) + maxRank * 0.002 + expLoreSpotBonus + lensBonus
          );
      if (Math.random() < chance) {
        this.unlockHiddenSpot(drop.target_spot_id, drop.message);
        break;
      }
    }
  }

  /**
   * 敗北処理（負けて強くなる設計：倒した敵の部分報酬・敗戦経験・熟練度保持でペナルティなし再出撃）
   */
  _handleDefeat() {
    this.phase = "defeat_wait";
    this.pendingActorId = null;
    this.activeTrialReward = null;

    const defeated = this.enemies.filter((e) => e.hp <= 0);
    recordStatIncrement(this.state, "totalDefeats", 1);
    const avgEnemyLv =
      this.enemies.length > 0
        ? this.enemies.reduce((s, e) => s + (e.level || 1), 0) / this.enemies.length
        : 1;

    let partialGold = 0;
    let heroGrantedExp = 0;

    if (defeated.length > 0) {
      const partialExp = Math.max(
        1,
        Math.round(defeated.reduce((s, e) => s + (e.exp || 0), 0) * 0.5)
      );
      const partyGoldGainPct = Math.min(
        100,
        this.state.party.reduce((sum, c) => sum + (calculateCharacterStats(c).goldGainPct || 0), 0)
      );
      partialGold = Math.round(
        defeated.reduce((s, e) => s + (e.gold || 0), 0) * 0.5 * (1 + partyGoldGainPct / 100)
      );
      this.state.totalKills += defeated.length;
      this.state.gold += partialGold;
      recordStatIncrement(this.state, "totalGoldEarned", partialGold);
      for (const e of defeated) {
        recordEnemyKill(this.state, e);
      }

      for (let i = 0; i < this.state.party.length; i++) {
        const char = this.state.party[i];
        const defeatBonusMult = 1 + (calculateCharacterStats(char).defeatExpPct || 0) / 100;
        const granted = this._grantCharacterBattleExp(
          char,
          Math.round(partialExp * defeatBonusMult),
          avgEnemyLv
        );
        if (i === 0) heroGrantedExp = granted;
      }
    } else if (this.mode === "field") {
      const consolationExp = Math.max(4, Math.round(avgEnemyLv * 3));
      for (let i = 0; i < this.state.party.length; i++) {
        const char = this.state.party[i];
        const defeatBonusMult = 1 + (calculateCharacterStats(char).defeatExpPct || 0) / 100;
        const granted = this._grantCharacterBattleExp(
          char,
          Math.round(consolationExp * defeatBonusMult),
          avgEnemyLv
        );
        if (i === 0) heroGrantedExp = granted;
      }
    }

    processPartyActionTags(this.state, this.state.party || [], ["action:defeat"], 1);

    if (this.mode === "dungeon") {
      this.running = false;
      this._clearTimer();
      const extraText =
        defeated.length > 0
          ? `撃破分 EXP +${heroGrantedExp} / ${partialGold} G を持ち帰り安全に帰還します`
          : `装備・獲得品はそのままで安全に帰還します`;
      appendBattleLog(
        this.state,
        `探索パーティは力尽きた……（${extraText}）`,
        "lose"
      );
      saveState(this.state);
      if (this.dungeonContext?.onComplete) {
        const cb = this.dungeonContext.onComplete;
        this.dungeonContext = null;
        cb({
          outcome: "defeat",
          alliesState: this.allies,
          gainedGold: partialGold,
          droppedCount: 0
        });
      }
      return;
    }

    if (this.mode === "babel") {
      this.running = false;
      this._clearTimer();
      const extraText =
        defeated.length > 0
          ? `撃破分 EXP +${heroGrantedExp} / ${partialGold} G を持ち帰り撤退します`
          : `装備・獲得品はそのままで安全に撤退します`;
      appendBattleLog(
        this.state,
        `🗼 バベルの塔で力尽きた……（${extraText}）`,
        "lose"
      );
      saveState(this.state);
      if (this.babelContext?.onComplete) {
        const cb = this.babelContext.onComplete;
        this.babelContext = null;
        cb({
          outcome: "defeat",
          alliesState: this.allies,
          gainedGold: partialGold,
          droppedCount: 0
        });
      }
      return;
    }

    const fieldExtra =
      heroGrantedExp > 0
        ? `EXP +${heroGrantedExp}${partialGold > 0 ? ` / ${partialGold} G` : ""}・`
        : "";
    appendBattleLog(
      this.state,
      `パーティは力尽きた……（装備ロストなし／${fieldExtra}熟練度を糧に再挑戦します！）`,
      "lose"
    );
    saveState(this.state);
  }

  /**
   * スポットのenemy_poolから重み付きで敵を抽選する
   * @param {object|undefined} spot
   * @returns {object}
   */
  _pickEnemyFromSpot(spot) {
    const pool = spot?.enemy_pool || [];
    if (pool.length === 0) {
      return getEnemyById("green_slime");
    }
    const totalWeight = pool.reduce((sum, entry) => sum + (entry.weight || 1), 0);
    let roll = Math.random() * totalWeight;
    for (const entry of pool) {
      roll -= entry.weight || 1;
      if (roll <= 0) {
        return getEnemyById(entry.enemy_id) || getEnemyById("green_slime");
      }
    }
    return getEnemyById(pool[0].enemy_id) || getEnemyById("green_slime");
  }

  /**
   * 基準間隔・SPD連動可変・倍速を加味して次の待ち時間（ms）を算出する
   * @param {boolean} [isTransition=false] 勝敗後の次戦遷移ウェイトか
   * @returns {number}
   */
  _computeNextDelayMs(isTransition = false) {
    const rawBaseMs = this.state.settings?.baseTickMs || 2000;
    const reductionMs = getActiveTickReductionMs(this.state);
    const effectiveBaseMs = Math.max(400, rawBaseMs - reductionMs);
    const spdDynamic =
      isSpdDynamicUnlocked(this.state) && Boolean(this.state.settings?.spdDynamicInterval);

    const activeAllies = this.allies.filter((a) => a.hp > 0);
    const sampleAllies = activeAllies.length > 0 ? activeAllies : this.allies;
    let avgSpd = 14;
    if (sampleAllies.length > 0) {
      avgSpd =
        sampleAllies.reduce((sum, a) => sum + (a.stats?.SPD || 12), 0) /
        sampleAllies.length;
    } else if (this.state.party?.length > 0) {
      avgSpd =
        this.state.party.reduce((sum, c) => sum + calculateCharacterStats(c).SPD, 0) /
        this.state.party.length;
    }

    let spdFactor = 1.0;
    if (spdDynamic) {
      const speedGain = Math.log10(1 + Math.max(0, avgSpd - 15) / 25) * 0.52;
      spdFactor = Math.max(0.45, 1 / (1 + speedGain));
    }

    const transitionMult = isTransition ? 1.15 : 1.0;
    const delayMs = Math.max(
      75,
      Math.round((effectiveBaseMs * spdFactor * transitionMult) / (this.speed || 1))
    );

    this.lastSpdFactor = Number(spdFactor.toFixed(2));
    this.lastTickReductionMs = reductionMs;
    this.lastTickDelayMs = delayMs;
    return delayMs;
  }

  /**
   * 現在の戦闘スナップショットを返す
   * @returns {object}
   */
  getSnapshot() {
    this._computeNextDelayMs(this.phase === "victory_wait" || this.phase === "defeat_wait");
    return {
      mode: this.mode,
      phase: this.phase,
      running: this.running,
      speed: this.speed,
      unlockedSpeeds: getUnlockedSpeeds(this.state),
      controlMode: this.controlMode,
      pendingActorId: this.pendingActorId,
      selectedTargetId: this.selectedTargetId,
      waitingCommand: this.phase === "waiting_command",
      exploring: this.phase === "exploring",
      exploreStep: this.exploreStep,
      exploreTotalSteps: this.exploreTotalSteps,
      exploreSpecial: Boolean(
        this.activeChain || this.pendingStray || this.lastExploreWasSpecial
      ),
      exploreSpecialTitle: this.lastExploreSpecialTitle,
      activeChainTitle: this.activeChain ? this.activeChain.event.name : null,
      exploreBlessing:
        this.state?.exploreBlessing && this.state.exploreBlessing.remainingBattles > 0
          ? { ...this.state.exploreBlessing }
          : null,
      lastExploreText: this.lastExploreText,
      potionsRemaining: this.dungeonContext?.potionsRef?.count ?? 0,
      dungeonSpot: this.dungeonContext?.spot || null,
      dungeonSecretDepth: this.dungeonContext?.secretDepth || 0,
      babelFloor: this.mode === "babel" ? this.babelContext?.floor || 1 : 0,
      isBabelBoss: Boolean(this.mode === "babel" && this.babelContext?.isBoss),
      babelTitle: this.mode === "babel" ? this.babelContext?.title || "" : "",
      dungeonAutoActive:
        this.mode === "dungeon" &&
        !this.dungeonContext?.isBoss &&
        isRelicActive(this.state, "relic_dungeon_tactician"),
      isDungeonBoss: Boolean(this.mode === "dungeon" && this.dungeonContext?.isBoss),
      lastDiscovery: this.lastDiscovery,
      currentDelayMs: this.lastTickDelayMs,
      tickReductionMs: this.lastTickReductionMs,
      spdFactor: this.lastSpdFactor,
      debugMode: Boolean(this.state.settings?.debugMode),
      turn: this.turn,
      allies: this.allies,
      enemies: this.enemies,
      region: (() => {
        const sp = getSpotById(this.state.currentSpotId);
        return sp?.is_caravan_route ? CARAVAN_ROUTE_REGION : getRegionById(this.state.currentRegionId);
      })(),
      spot: getSpotById(this.state.currentSpotId),
      secretDepth: (() => {
        const sp = getSpotById(this.state.currentSpotId);
        return supportsSecretDepth(sp) ? getSelectedSecretDepth(this.state, sp.id) : 0;
      })(),
      secretDepthState: (() => {
        const sp = getSpotById(this.state.currentSpotId);
        return supportsSecretDepth(sp) ? getSecretRealmDepthState(this.state, sp.id) : null;
      })()
    };
  }

  _scheduleNextTick(isTransition = false) {
    this._clearTimer();
    if (!this.running) return;
    const delayMs = this._computeNextDelayMs(isTransition);
    this.timerId = window.setTimeout(() => this._tick(), delayMs);
  }

  _clearTimer() {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  _emit() {
    if (typeof this.onUpdate === "function") {
      this.onUpdate(this.getSnapshot());
    }
  }
}
