/**
 * アプリケーションエントリーポイント
 * セーブデータの読み込み、下部5タブ切替、設定・デバッグモーダル、バトル＆ダンジョンエンジンの連携を担当
 */

import { REGIONS, getRegionById } from "../data/regions.js";
import { RELICS, getRelicById } from "../data/relics.js";
import { getJobById } from "../data/jobs.js";
import { CRESTS, MATERIALS, RARITY_META } from "../data/items.js";
import { getMasteryById } from "../data/masteries.js";
import {
  loadState,
  resetState,
  saveState,
  getRequiredExp,
  findMemberById,
  getCompletedExpeditionCount,
  getEquippedTitleText,
  setSelectedSecretDepth,
  isMemberOnExpedition,
  appendBattleLog
} from "./state.js";
import { BattleEngine } from "./engine/battleEngine.js";
import { DungeonEngine } from "./engine/dungeonEngine.js";
import { BabelEngine } from "./engine/babelEngine.js";
import {
  changeCharacterJob,
  setJobSkillSlot,
  setInheritedSkillSlot,
  investMasterBoost,
  resetMasterBoosts,
  getRequiredMasteryExp,
  checkAndUnlockMasteries
} from "./engine/growthEngine.js";
import {
  equipItem,
  unequipSlot,
  autoEquipBest,
  toggleEquipSlotPin,
  toggleEquipmentLock,
  dismantleEquipment,
  dismantleByMaxRarity,
  sellEquipment,
  sellByMaxRarity,
  rollEquipmentDrop,
  createEquipmentInstance
} from "./engine/lootEngine.js";
import { claimQuestReward, claimRepeatableQuestReward } from "./engine/questEngine.js";
import {
  enhanceEquipment,
  rollReforgePreview,
  applyReforgePreview,
  imprintAffixShard,
  craftRecipe,
  executeCrestGacha,
  executeCrestFusion,
  sellMaterialAtMarket,
  buyTownShopItem,
  investTownGold,
  donateMaterialToTown
} from "./engine/townEngine.js";
import {
  scoutOriginalCompanion,
  moveMemberToReserve,
  moveMemberToActiveParty,
  dismissReserveCompanion,
  startExpedition,
  claimExpeditionReward,
  cancelExpedition,
  renameCharacter,
  saveCharacterPreset,
  renameCharacterPreset,
  applyCharacterPreset,
  completeEnhanceEpisode
} from "./engine/companionEngine.js";
import {
  claimAchievementReward,
  claimAllAchievements,
  setEquippedTitle,
  getClaimableAchievementCount
} from "./engine/achievementEngine.js";
import {
  upgradeCaravanRank,
  upgradeCaravanFacility,
  toggleCaravanActiveSlot
} from "./engine/caravanEngine.js";
import { createExploreView } from "./ui/exploreView.js";
import { renderPartyView, renderEpisodeModal } from "./ui/partyView.js";
import { renderJobView } from "./ui/jobView.js";
import { renderTownView, renderWorldMapView, setTownSubTab } from "./ui/townView.js";
import { renderSettingsModal } from "./ui/settingsView.js";
import { renderEncyclopediaModal } from "./ui/encyclopediaView.js";

let state = loadState();
let activeTab = "explore";
let settingsOpen = false;
let encyclopediaOpen = false;
let activeEpisodeCharId = null;

const topLocationEl = document.getElementById("top-location");
const topHeroLvEl = document.getElementById("top-hero-lv");
const topGoldEl = document.getElementById("top-gold");
const openSettingsBtnEl = document.getElementById("btn-open-settings");
const openEncyclopediaBtnEl = document.getElementById("btn-open-encyclopedia");
const settingsModalEl = document.getElementById("settings-modal");
const encyclopediaModalEl = document.getElementById("encyclopedia-modal");
const episodeModalEl = document.getElementById("episode-modal");
const lootBadgeEl = document.getElementById("nav-loot-badge");
const townBadgeEl = document.getElementById("nav-town-badge");

const tabPanels = {
  explore: document.getElementById("tab-explore"),
  party: document.getElementById("tab-party"),
  job: document.getElementById("tab-job"),
  town: document.getElementById("tab-town"),
  map: document.getElementById("tab-map")
};

const navButtons = Array.from(document.querySelectorAll(".nav-btn"));

let battleEngine = null;
let dungeonEngine = null;
let babelEngine = null;

const exploreView = createExploreView(tabPanels.explore, {
  onOpenCaravan: () => {
    setTownSubTab("caravan");
    switchTab("town");
  },
  onToggleRun: () => {
    if (battleEngine) battleEngine.toggleRunning();
  },
  onChangeSpeed: (speed) => {
    if (battleEngine) battleEngine.setSpeed(speed);
  },
  onChangeStrategy: (charId, strategy) => {
    if (battleEngine) battleEngine.setCharacterStrategy(charId, strategy);
  },
  onToggleControlMode: () => {
    if (!battleEngine) return;
    const nextMode = battleEngine.controlMode === "auto" ? "manual" : "auto";
    battleEngine.setControlMode(nextMode);
  },
  onManualSkill: (skillId) => {
    if (battleEngine) battleEngine.submitManualCommand(skillId);
  },
  onSelectTarget: (enemyId) => {
    if (battleEngine) battleEngine.selectTarget(enemyId);
  },
  onDismissDiscovery: () => {
    if (battleEngine) battleEngine.clearDiscoveryBanner();
  },
  onGotoMap: () => {
    switchTab("map");
  },
  onSelectDungeonNode: (index) => {
    if (dungeonEngine) dungeonEngine.selectNode(index);
  },
  onUseDungeonPotion: () => {
    if (dungeonEngine) dungeonEngine.useFieldPotion();
  },
  onRetreatDungeon: () => {
    if (dungeonEngine) dungeonEngine.retreatToField();
  },
  onRetreatToRegion: (regionId, spotId) => {
    if (dungeonEngine) dungeonEngine.retreatToField(regionId, spotId);
  },
  onSetSecretDepth: (spotId, depth) => {
    setSelectedSecretDepth(state, spotId, depth);
    if (battleEngine && battleEngine.mode === "field" && state.currentSpotId === spotId) {
      battleEngine.startNewBattle();
    }
    renderCurrentTab(battleEngine.getSnapshot());
  },
  onBabelNextFloor: () => {
    if (babelEngine) babelEngine.proceedNextFloor();
  },
  onBabelToggleAuto: () => {
    if (babelEngine) babelEngine.toggleAutoAdvance();
  },
  onBabelRetry: () => {
    if (babelEngine) babelEngine.retryFromCheckpoint();
  },
  onRetreatBabel: () => {
    if (babelEngine) babelEngine.retreatToField();
  }
});

const partyHandlers = {
  onEquip: (charId, itemUid) => {
    const res = equipItem(state, charId, itemUid);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onUnequip: (charId, slotId) => {
    const res = unequipSlot(state, charId, slotId);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
  },
  onAutoEquip: (charId) => {
    const res = autoEquipBest(state, charId);
    if (res.changedCount > 0 && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onToggleRow: (charId) => {
    const found = findMemberById(state, charId);
    if (!found || isMemberOnExpedition(state, charId)) return;
    found.char.row = found.char.row === "front" ? "back" : "front";
    saveState(state);
    if (found.location === "party" && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
  },
  onMoveToReserve: (charId) => {
    const res = moveMemberToReserve(state, charId);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onMoveToActive: (charId, swapWithCharId) => {
    const res = moveMemberToActiveParty(state, charId, swapWithCharId);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onDismissCompanion: (charId) => {
    const res = dismissReserveCompanion(state, charId);
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onGotoTownTavern: () => {
    setTownSubTab("tavern");
    switchTab("town");
  },
  onSellItem: (itemUid) => {
    const gold = sellEquipment(state, itemUid);
    updateTopBar();
    renderCurrentTab(battleEngine.getSnapshot());
    return gold;
  },
  onToggleEquipLock: (itemUid) => {
    const res = toggleEquipmentLock(state, itemUid);
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onToggleSlotPin: (charId, slotId) => {
    const res = toggleEquipSlotPin(state, charId, slotId);
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onBulkSellByRarity: (maxRarity) => {
    const res = sellByMaxRarity(state, maxRarity);
    updateTopBar();
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onDismantleItem: (itemUid) => {
    const res = dismantleEquipment(state, itemUid);
    updateTopBar();
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onBulkDismantleByRarity: (maxRarity) => {
    const res = dismantleByMaxRarity(state, maxRarity);
    updateTopBar();
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onChangeAutoSell: (maxRarity) => {
    state.settings.autoSellMaxRarity = maxRarity;
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
  },
  onChangeAutoLootMode: (mode) => {
    state.settings.autoLootMode = mode === "dismantle_affixed" ? "dismantle_affixed" : "sell";
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
  },
  onToggleEquipDetail: () => {
    state.settings.showEquipDetailBreakdown = !state.settings.showEquipDetailBreakdown;
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
  },
  onScoutCompanion: (options) => {
    const res = scoutOriginalCompanion(state, options);
    if (res.ok && res.placement === "party" && battleEngine) {
      battleEngine.syncParty();
    }
    updateTopBar();
    return res;
  },
  onStartExpedition: (options) => {
    const res = startExpedition(state, options);
    updateTopBar();
    return res;
  },
  onClaimExpedition: (expId) => {
    const res = claimExpeditionReward(state, expId);
    updateTopBar();
    return res;
  },
  onCancelExpedition: (expId) => {
    const res = cancelExpedition(state, expId);
    updateTopBar();
    return res;
  },
  onRenameChar: (charId, newName) => {
    const res = renameCharacter(state, charId, newName);
    if (res.ok && battleEngine) battleEngine.syncParty();
    updateTopBar();
    return res;
  },
  onSavePreset: (charId, slotIndex) => {
    return saveCharacterPreset(state, charId, slotIndex);
  },
  onRenamePreset: (charId, slotIndex, newName) => {
    return renameCharacterPreset(state, charId, slotIndex, newName);
  },
  onApplyPreset: (charId, slotIndex) => {
    const res = applyCharacterPreset(state, charId, slotIndex);
    if (res.ok && battleEngine) battleEngine.syncParty();
    updateTopBar();
    return res;
  },
  onOpenEpisode: (charId) => {
    openEpisodeModal(charId);
  }
};

const jobHandlers = {
  onChangeJob: (charId, newJobId) => {
    const found = findMemberById(state, charId);
    if (!found) return { ok: false, message: "キャラクターが見つかりません。" };
    if (isMemberOnExpedition(state, charId)) {
      return { ok: false, message: "遠征中のメンバーは転職できません。" };
    }
    const res = changeCharacterJob(state, found.char, newJobId);
    if (res.ok && found.location === "party" && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onSetJobSkillSlot: (charId, slotIndex, skillId) => {
    const found = findMemberById(state, charId);
    if (!found) return { ok: false, message: "キャラクターが見つかりません。" };
    if (isMemberOnExpedition(state, charId)) {
      return { ok: false, message: "遠征中のメンバーはスキル変更できません。" };
    }
    const res = setJobSkillSlot(state, found.char, slotIndex, skillId);
    if (res.ok && found.location === "party" && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onSetInheritedSkillSlot: (charId, slotIndex, skillId) => {
    const found = findMemberById(state, charId);
    if (!found) return { ok: false, message: "キャラクターが見つかりません。" };
    if (isMemberOnExpedition(state, charId)) {
      return { ok: false, message: "遠征中のメンバーはスキル変更できません。" };
    }
    const res = setInheritedSkillSlot(state, found.char, slotIndex, skillId);
    if (res.ok && found.location === "party" && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onInvestMasterBoost: (charId, boostId, delta) => {
    const found = findMemberById(state, charId);
    if (!found) return { ok: false, message: "キャラクターが見つかりません。" };
    if (isMemberOnExpedition(state, charId)) {
      return { ok: false, message: "遠征中のメンバーはBP振り分けできません。" };
    }
    const res = investMasterBoost(state, found.char, boostId, delta);
    if (res.ok && found.location === "party" && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onResetMasterBoosts: (charId) => {
    const found = findMemberById(state, charId);
    if (!found) return { ok: false, message: "キャラクターが見つかりません。" };
    if (isMemberOnExpedition(state, charId)) {
      return { ok: false, message: "遠征中のメンバーはBP振り直しできません。" };
    }
    const res = resetMasterBoosts(state, found.char);
    if (res.ok && found.location === "party" && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  }
};

const townHandlers = {
  onClaimQuest: (questId) => {
    const res = claimQuestReward(state, questId);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    updateTopBar();
    return res;
  },
  onClaimRepeatableQuest: (questId) => {
    const res = claimRepeatableQuestReward(state, questId);
    renderCurrentTab(battleEngine.getSnapshot());
    updateTopBar();
    return res;
  },
  onInvestTownGold: (tierId) => {
    const res = investTownGold(state, state.currentRegionId || "arcadia", tierId);
    renderCurrentTab(battleEngine.getSnapshot());
    updateTopBar();
    return res;
  },
  onDonateMaterialToTown: (materialId, qty) => {
    const res = donateMaterialToTown(state, state.currentRegionId || "arcadia", materialId, qty);
    renderCurrentTab(battleEngine.getSnapshot());
    updateTopBar();
    return res;
  },
  onEnhance: (uid, steps, options = {}) => {
    const res = enhanceEquipment(
      state,
      uid,
      steps,
      state.currentRegionId || "arcadia",
      options
    );
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onImprintShard: (uid, affixId) => {
    const res = imprintAffixShard(state, uid, affixId);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onReforgeRoll: (uid, mode) => {
    const res = rollReforgePreview(state, uid, mode, state.currentRegionId || "arcadia");
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onReforgeApply: (preview) => {
    const res = applyReforgePreview(state, preview);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
    }
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onCraft: (recipeId) => {
    const res = craftRecipe(state, recipeId);
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onCrestGacha: (crestUids, catalystMaterialId) => {
    const res = executeCrestGacha(state, crestUids, catalystMaterialId);
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onCrestFusion: (recipeId) => {
    const res = executeCrestFusion(state, recipeId);
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onSellMaterial: (materialId, quantity) => {
    const res = sellMaterialAtMarket(state, materialId, quantity, state.currentRegionId || "arcadia");
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onBuyShopItem: (shopItemId) => {
    const res = buyTownShopItem(state, shopItemId, state.currentRegionId || "arcadia");
    renderCurrentTab(battleEngine.getSnapshot());
    return res;
  },
  onToggleEquipDetail: () => {
    state.settings.showEquipDetailBreakdown = !state.settings.showEquipDetailBreakdown;
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
  },
  onScoutCompanion: (options) => {
    const res = scoutOriginalCompanion(state, options);
    if (res.ok && res.placement === "party" && battleEngine) {
      battleEngine.syncParty();
    }
    updateTopBar();
    return res;
  },
  onStartExpedition: (options) => {
    const res = startExpedition(state, options);
    updateTopBar();
    return res;
  },
  onClaimExpedition: (expId) => {
    const res = claimExpeditionReward(state, expId);
    updateTopBar();
    return res;
  },
  onCancelExpedition: (expId) => {
    const res = cancelExpedition(state, expId);
    updateTopBar();
    return res;
  },
  onRenameChar: (charId, newName) => {
    const res = renameCharacter(state, charId, newName);
    if (res.ok && battleEngine) battleEngine.syncParty();
    updateTopBar();
    return res;
  },
  onSavePreset: (charId, slotIndex) => {
    return saveCharacterPreset(state, charId, slotIndex);
  },
  onRenamePreset: (charId, slotIndex, newName) => {
    return renameCharacterPreset(state, charId, slotIndex, newName);
  },
  onApplyPreset: (charId, slotIndex) => {
    const res = applyCharacterPreset(state, charId, slotIndex);
    if (res.ok && battleEngine) battleEngine.syncParty();
    updateTopBar();
    return res;
  },
  onOpenEpisode: (charId) => {
    openEpisodeModal(charId);
  },
  onUpgradeCaravanRank: () => {
    const res = upgradeCaravanRank(state);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
    }
    updateTopBar();
    return res;
  },
  onUpgradeCaravanFacility: (facilityId) => {
    const res = upgradeCaravanFacility(state, facilityId);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
      battleEngine.applySettings();
    }
    updateTopBar();
    return res;
  },
  onToggleCaravanSlot: (facilityId) => {
    const res = toggleCaravanActiveSlot(state, facilityId);
    if (res.ok && battleEngine) {
      battleEngine.syncParty();
      battleEngine.applySettings();
    }
    updateTopBar();
    return res;
  }
};

const mapHandlers = {
  onMoveSpot: (regionId, spotId) => {
    if (babelEngine && babelEngine.active) {
      babelEngine.retreatToField(regionId, spotId);
    } else if (dungeonEngine && dungeonEngine.active) {
      dungeonEngine.retreatToField(regionId, spotId);
    } else if (battleEngine) {
      battleEngine.changeSpot(regionId, spotId);
    }
    switchTab("explore");
  },
  onEnterDungeon: (regionId, spotId) => {
    if (babelEngine && babelEngine.active) {
      babelEngine.active = false;
      babelEngine.phase = "idle";
      babelEngine._clearAdvanceTimer?.();
      battleEngine.exitBabelMode();
    }
    if (dungeonEngine) {
      dungeonEngine.enterDungeon(regionId, spotId);
    }
    switchTab("explore");
  },
  onEnterBabel: (startFloor) => {
    if (dungeonEngine && dungeonEngine.active) {
      dungeonEngine.active = false;
      dungeonEngine.phase = "idle";
      battleEngine.exitDungeonMode();
    }
    if (babelEngine) {
      babelEngine.enterTower(startFloor);
    }
    switchTab("explore");
  },
  onOpenEncyclopedia: () => {
    openEncyclopedia();
  },
  onSetSecretDepth: (spotId, depth) => {
    setSelectedSecretDepth(state, spotId, depth);
    if (battleEngine && battleEngine.mode === "field" && state.currentSpotId === spotId) {
      battleEngine.startNewBattle();
    }
    renderCurrentTab(battleEngine.getSnapshot());
  }
};

const settingsHandlers = {
  onClose: () => {
    closeSettings();
  },
  onChangeBaseTickMs: (ms) => {
    state.settings.baseTickMs = ms;
    if (battleEngine) battleEngine.applySettings();
    refreshSettingsModal();
  },
  onToggleSpdDynamic: () => {
    state.settings.spdDynamicInterval = !state.settings.spdDynamicInterval;
    if (battleEngine) battleEngine.applySettings();
    refreshSettingsModal();
  },
  onToggleRelic: (relicId) => {
    const relic = getRelicById(relicId);
    if (!state.settings.relicToggles) {
      state.settings.relicToggles = {};
    }
    let nextActive = false;
    if (relicId === "key_spd_accelerator") {
      state.settings.spdDynamicInterval = !state.settings.spdDynamicInterval;
      nextActive = Boolean(state.settings.spdDynamicInterval);
    } else {
      const curActive = state.settings.relicToggles[relicId] !== false;
      nextActive = !curActive;
      state.settings.relicToggles[relicId] = nextActive;
    }
    if (battleEngine) battleEngine.applySettings();
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `秘宝『${relic ? relic.name : relicId}』を ${nextActive ? "ON" : "OFF"} にしました。`;
  },
  onToggleDebugMode: () => {
    state.settings.debugMode = !state.settings.debugMode;
    if (battleEngine) battleEngine.applySettings();
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
  },
  onChangeAutoSell: (maxRarity) => {
    state.settings.autoSellMaxRarity = maxRarity;
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
  },
  onChangeAutoLootMode: (mode) => {
    state.settings.autoLootMode = mode === "dismantle_affixed" ? "dismantle_affixed" : "sell";
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
  },
  onToggleMasteryLog: () => {
    state.settings.showMasteryGainLog = state.settings.showMasteryGainLog === false;
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
  },
  onResetSave: () => {
    const ok = window.confirm("セーブデータを初期化して最初からやり直しますか？");
    if (!ok) return;
    state = resetState();
    battleEngine.reset(state);
    if (dungeonEngine) dungeonEngine.reset(state);
    if (babelEngine) babelEngine.reset(state);
    closeSettings();
    renderCurrentTab(battleEngine.getSnapshot());
  },
  onDebugAddExp: (amount) => {
    for (const char of state.party) {
      char.exp += amount;
      const job = getJobById(char.jobId);
      while (char.exp >= getRequiredExp(char.level)) {
        char.exp -= getRequiredExp(char.level);
        char.level += 1;
        if (job && job.level_up_growth) {
          for (const [k, v] of Object.entries(job.level_up_growth)) {
            char.levelGrowth[k] = (char.levelGrowth[k] || 0) + v;
          }
        }
      }
    }
    appendBattleLog(state, `[DEBUG] パーティ全員に +${amount} EXP を付与した。`, "system");
    saveState(state);
    if (battleEngine) battleEngine.syncParty();
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `パーティ全員に +${amount} EXP を付与しました。`;
  },
  onDebugAddGold: (amount) => {
    state.gold += amount;
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `所持金 +${amount} G を付与しました。`;
  },
  onDebugAddKills: (amount) => {
    state.totalKills += amount;
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `討伐数を +${amount} 加算しました（現在 ${state.totalKills}体）。`;
  },
  onDebugDropEquip: () => {
    const heroLv = state.party[0]?.level || 5;
    const item = rollEquipmentDrop(state.currentRegionId || "arcadia", heroLv, {
      rarityBonusPct: 150,
      guaranteeMinRarity: "rare"
    });
    if (!item) return "装備生成に失敗しました。";
    state.inventory.equipment.push(item);
    state.unreadLootCount = (state.unreadLootCount || 0) + 1;
    const label = RARITY_META[item.rarity]?.label || item.rarity;
    appendBattleLog(state, `[DEBUG] ${label}『${item.name}』を生成した。`, "loot");
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `${label}『${item.name}』を生成しました。`;
  },
  onDebugDropCrest: () => {
    if (CRESTS.length === 0) return "クレストデータがありません。";
    const pick = CRESTS[Math.floor(Math.random() * CRESTS.length)];
    const crest = createEquipmentInstance(pick.id, { rarity: pick.rarity });
    state.inventory.equipment.push(crest);
    state.unreadLootCount = (state.unreadLootCount || 0) + 1;
    appendBattleLog(state, `[DEBUG] クレスト『${crest.name}』を生成した。`, "loot");
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `クレスト『${crest.name}』を生成しました。`;
  },
  onDebugAddMaterials: () => {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    for (const mat of MATERIALS) {
      state.inventory.materials[mat.id] = (state.inventory.materials[mat.id] || 0) + 10;
    }
    appendBattleLog(state, `[DEBUG] 全${MATERIALS.length}種類の素材を各 +10個 付与した。`, "system");
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `全${MATERIALS.length}種類の素材（保護石含む）を各 +10個 付与しました。`;
  },
  onDebugAddShards: () => {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!state.inventory.affixShards) {
      state.inventory.affixShards = {};
    }
    const sampleAffixes = [
      "prefix_vampire",
      "prefix_piercing",
      "prefix_resonance",
      "suffix_archmage",
      "suffix_golden",
      "suffix_giant_slayer"
    ];
    for (const afId of sampleAffixes) {
      state.inventory.affixShards[afId] = (state.inventory.affixShards[afId] || 0) + 3;
    }
    state.inventory.materials.mat_protect_stone =
      (state.inventory.materials.mat_protect_stone || 0) + 3;
    appendBattleLog(state, "[DEBUG] アフィックス欠片6種×3＆星護の保護石×3を付与した。", "system");
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return "アフィックス欠片6種（各3個）と星護の保護石×3を付与しました。";
  },
  onDebugAddMasteryExp: (amount) => {
    for (const char of state.party) {
      for (const [mId, entry] of Object.entries(char.masteries || {})) {
        const mDef = getMasteryById(mId);
        if (!mDef) continue;
        entry.exp += amount;
        while (entry.exp >= getRequiredMasteryExp(entry.rank, mDef)) {
          entry.exp -= getRequiredMasteryExp(entry.rank, mDef);
          entry.rank += 1;
        }
      }
      checkAndUnlockMasteries(state, char);
    }
    saveState(state);
    if (battleEngine) battleEngine.syncParty();
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `解放済み熟練度に +${amount} EXP を付与しました。`;
  },
  onDebugDiscoverDungeon: () => {
    if (!battleEngine) return "エンジン未起動";
    const curRegion = REGIONS.find((r) => r.id === state.currentRegionId) || REGIONS[0];
    const unlockedSet = new Set(state.unlockedSpots || []);
    const candidates = (curRegion?.spots || []).filter(
      (s) => !s.unlocked_by_default && !unlockedSet.has(s.id)
    );
    const nextSpot =
      candidates.find((s) => !s.is_secret_realm) ||
      candidates[0] ||
      null;
    if (!nextSpot) {
      return `『${curRegion?.name || "現在地域"}』の隠し・秘境スポットはすべて発見済みです。`;
    }
    const unlocked = battleEngine.unlockHiddenSpot(
      nextSpot.id,
      nextSpot.is_secret_realm
        ? `✨ デバッグ発見：秘境『${nextSpot.name}』が解放された！`
        : `『${nextSpot.name}』への秘密の道を発見した！`
    );
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return unlocked
      ? `『${nextSpot.name}』を発見しました！マップから突入・移動できます。`
      : `『${nextSpot.name}』はすでに発見済みです。`;
  },
  onDebugUnlockAllRegions: () => {
    const regionSet = new Set(state.unlockedRegions || []);
    const spotSet = new Set(state.unlockedSpots || []);
    for (const region of REGIONS) {
      regionSet.add(region.id);
      for (const spot of region.spots || []) {
        spotSet.add(spot.id);
      }
    }
    state.unlockedRegions = Array.from(regionSet);
    state.unlockedSpots = Array.from(spotSet);
    appendBattleLog(state, "[DEBUG] 全エリア・全ダンジョンを解放した！", "system");
    saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `全${REGIONS.length}エリア（隠しダンジョン含む）を解放しました！マップから移動できます。`;
  },
  onDebugUnlockAllRelics: () => {
    if (!state.inventory) {
      state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
    }
    if (!Array.isArray(state.inventory.keyItems)) {
      state.inventory.keyItems = [];
    }
    let addedCount = 0;
    for (const relic of RELICS) {
      if (!state.inventory.keyItems.some((k) => k.id === relic.id)) {
        state.inventory.keyItems.push({ id: relic.id, name: relic.name });
        addedCount += 1;
      }
    }
    appendBattleLog(state, `[DEBUG] 全古代秘宝（${RELICS.length}種）を解放した！`, "system");
    if (battleEngine) battleEngine.applySettings();
    else saveState(state);
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return `全${RELICS.length}種の古代秘宝を解放しました（新規追加 ${addedCount}種）。ON/OFFを切り替えて試せます！`;
  },
  onDebugTriggerChain: () => {
    if (battleEngine) {
      battleEngine.triggerDebugSpecialExplore("chain");
    }
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return "特別連鎖イベントを誘発しました！探索タブのログをご確認ください。";
  },
  onDebugTriggerStray: () => {
    if (battleEngine) {
      battleEngine.triggerDebugSpecialExplore("stray");
    }
    renderCurrentTab(battleEngine.getSnapshot());
    refreshSettingsModal();
    return "はぐれモンスター遭遇を誘発しました！探索タブのログをご確認ください。";
  }
};

function openSettings() {
  settingsOpen = true;
  settingsModalEl.hidden = false;
  refreshSettingsModal();
}

function closeSettings() {
  settingsOpen = false;
  settingsModalEl.hidden = true;
}

function refreshSettingsModal() {
  if (!settingsOpen || !battleEngine) return;
  renderSettingsModal(settingsModalEl, state, battleEngine.getSnapshot(), settingsHandlers);
}

function openEncyclopedia() {
  encyclopediaOpen = true;
  if (encyclopediaModalEl) {
    encyclopediaModalEl.hidden = false;
    refreshEncyclopediaModal();
  }
}

function closeEncyclopedia() {
  encyclopediaOpen = false;
  if (encyclopediaModalEl) {
    encyclopediaModalEl.hidden = true;
  }
}

function refreshEncyclopediaModal() {
  if (!encyclopediaOpen || !encyclopediaModalEl) return;
  renderEncyclopediaModal(encyclopediaModalEl, state, {
    onClose: closeEncyclopedia,
    onClaimAchievement: (achId) => {
      const res = claimAchievementReward(state, achId);
      updateTopBar();
      return res;
    },
    onClaimAllAchievements: () => {
      const res = claimAllAchievements(state);
      updateTopBar();
      return res;
    },
    onSelectTitle: (achId) => {
      const res = setEquippedTitle(state, achId);
      updateTopBar();
      return res;
    },
    onJumpToSpot: (regionId, spotId, spotType) => {
      closeEncyclopedia();
      if (spotType === "field") {
        mapHandlers.onMoveSpot(regionId, spotId);
      } else {
        mapHandlers.onEnterDungeon(regionId, spotId);
      }
    }
  });
}

function openEpisodeModal(charId) {
  activeEpisodeCharId = charId;
  if (!episodeModalEl) return;
  episodeModalEl.hidden = false;
  renderEpisodeModal(episodeModalEl, state, charId, {
    onClose: closeEpisodeModal,
    onComplete: (targetCharId) => {
      const res = completeEnhanceEpisode(state, targetCharId);
      if (res.ok && battleEngine) {
        battleEngine.syncParty();
      }
      updateTopBar();
      renderCurrentTab(battleEngine.getSnapshot());
      if (res.ok) {
        renderEpisodeModal(episodeModalEl, state, targetCharId, {
          onClose: closeEpisodeModal,
          onComplete: () => {}
        });
      }
    }
  });
}

function closeEpisodeModal() {
  activeEpisodeCharId = null;
  if (episodeModalEl) {
    episodeModalEl.hidden = true;
  }
}

/**
 * 上部ステータスバーと未読ドロップバッジを最新化する
 */
function updateTopBar() {
  const region = getRegionById(state.currentRegionId);
  const hero = state.party[0];
  const titleText = getEquippedTitleText(state);
  const regionName = region ? region.name : "アルカディア王国";
  topLocationEl.textContent = titleText ? `${regionName} ｜《${titleText}》` : regionName;
  topHeroLvEl.textContent = hero ? `Lv.${hero.level} (${state.party.length}人)` : "Lv.1";
  topGoldEl.textContent = `${state.gold.toLocaleString()} G`;

  if (openEncyclopediaBtnEl) {
    const claimableAch = getClaimableAchievementCount(state);
    openEncyclopediaBtnEl.textContent = claimableAch > 0 ? `🏆 図鑑(${claimableAch})` : "📖 図鑑";
    openEncyclopediaBtnEl.classList.toggle("btn-ach-notify", claimableAch > 0);
  }

  if (lootBadgeEl) {
    const unread = state.unreadLootCount || 0;
    if (unread > 0 && activeTab !== "party") {
      lootBadgeEl.textContent = unread > 99 ? "99+" : String(unread);
      lootBadgeEl.hidden = false;
    } else {
      lootBadgeEl.hidden = true;
    }
  }

  if (townBadgeEl) {
    const completedExp = getCompletedExpeditionCount(state);
    if (completedExp > 0) {
      townBadgeEl.textContent = completedExp > 9 ? "9+" : String(completedExp);
      townBadgeEl.hidden = false;
    } else {
      townBadgeEl.hidden = true;
    }
  }
}

/**
 * 現在選択中のタブ内容を描画・更新する
 * @param {object} snapshot
 */
function renderCurrentTab(snapshot) {
  updateTopBar();
  const dgSnap = dungeonEngine ? dungeonEngine.getSnapshot() : null;
  const bbSnap = babelEngine ? babelEngine.getSnapshot() : null;
  if (activeTab === "explore") {
    exploreView.update(state, snapshot, dgSnap, bbSnap);
  } else if (activeTab === "party") {
    renderPartyView(tabPanels.party, state, partyHandlers);
  } else if (activeTab === "job") {
    renderJobView(tabPanels.job, state, jobHandlers);
  } else if (activeTab === "town") {
    renderTownView(tabPanels.town, state, townHandlers);
  } else if (activeTab === "map") {
    renderWorldMapView(tabPanels.map, state, mapHandlers);
  }
}

/**
 * タブを切り替える
 * @param {string} tabId
 */
function switchTab(tabId) {
  if (!tabPanels[tabId]) return;
  activeTab = tabId;

  if (tabId === "party" && state.unreadLootCount > 0) {
    state.unreadLootCount = 0;
    saveState(state);
  }

  for (const [id, panel] of Object.entries(tabPanels)) {
    panel.classList.toggle("active", id === tabId);
  }
  for (const btn of navButtons) {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  }

  if (battleEngine) {
    renderCurrentTab(battleEngine.getSnapshot());
  }
}

for (const btn of navButtons) {
  btn.addEventListener("click", () => {
    switchTab(btn.dataset.tab);
  });
}

openSettingsBtnEl.addEventListener("click", () => {
  openSettings();
});

if (openEncyclopediaBtnEl) {
  openEncyclopediaBtnEl.addEventListener("click", () => {
    openEncyclopedia();
  });
}

settingsModalEl.addEventListener("click", (event) => {
  if (event.target === settingsModalEl) {
    closeSettings();
  }
});

if (encyclopediaModalEl) {
  encyclopediaModalEl.addEventListener("click", (event) => {
    if (event.target === encyclopediaModalEl) {
      closeEncyclopedia();
    }
  });
}

window.addEventListener("beforeunload", () => {
  saveState(state);
});

battleEngine = new BattleEngine(state, (snapshot) => {
  if (activeTab === "party" && state.unreadLootCount > 0) {
    state.unreadLootCount = 0;
  }
  updateTopBar();
  if (activeTab === "explore") {
    const dgSnap = dungeonEngine ? dungeonEngine.getSnapshot() : null;
    const bbSnap = babelEngine ? babelEngine.getSnapshot() : null;
    exploreView.update(state, snapshot, dgSnap, bbSnap);
  }
});

dungeonEngine = new DungeonEngine(state, battleEngine, () => {
  if (activeTab === "explore") {
    renderCurrentTab(battleEngine.getSnapshot());
  } else {
    updateTopBar();
  }
});

babelEngine = new BabelEngine(state, battleEngine, () => {
  if (activeTab === "explore") {
    renderCurrentTab(battleEngine.getSnapshot());
  } else {
    updateTopBar();
  }
});

if (state.settings.autoBattleRunning) {
  battleEngine.start();
} else {
  battleEngine.startExploring();
}
renderCurrentTab(battleEngine.getSnapshot());
