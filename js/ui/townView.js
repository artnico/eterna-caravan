/**
 * 街・ギルドタブ ＆ ワールドマップタブのUIビュー
 */

import {
  REGIONS,
  GUILD_QUESTS,
  REPEATABLE_GUILD_QUESTS,
  BOARD_RUMORS,
  supportsSecretDepth,
  SECRET_DEPTH_CONFIG,
  getSecretDepthMultipliers,
  getRegionById,
  getSpotById,
  getCompanionById
} from "../../data/regions.js";
import {
  getBabelCheckpoints,
  getNextBabelMilestone
} from "../../data/babel.js";
import { getJobById } from "../../data/jobs.js";
import { RACES, getRaceById, pickRandomRace } from "../../data/races.js";
import { getMasteryById } from "../../data/masteries.js";
import {
  PARTY_LIMITS,
  SCOUT_JOB_STARTERS,
  SCOUT_TRAIT_PASSIVES,
  EXPEDITION_COURSES,
  getScoutOriginProfile,
  getExpeditionCourseById,
  getInnatePassiveById,
  pickRandomScoutTrait
} from "../../data/companions.js";
import { ENEMIES, getEnemyById } from "../../data/enemies.js";
import {
  BASE_ITEMS,
  EQUIP_SLOTS,
  RARITY_META,
  NON_ELEMENTAL_WEAPON_CONFIG,
  formatModifierLabelValue,
  formatEquipmentName,
  getItemById,
  getMaterialById,
  getAffixById
} from "../../data/items.js";
import {
  TOWN_RANK_CONFIG,
  TOWN_INVEST_GOLD_TIERS,
  TOWN_DONATE_OVERFLOW_CONFIG,
  ENHANCE_CONFIG,
  SHARD_IMPRINT_CONFIG,
  CREST_FUSION_RECIPES,
  getCraftRecipesByRegion,
  getCaravanCraftRecipes,
  getTownShopByRegion
} from "../../data/town.js";
import {
  getRequiredContribExp,
  getTownRankBonuses,
  getQuestProgress,
  getRepeatableQuestProgress
} from "../engine/questEngine.js";
import {
  findEquipmentRef,
  getPartySmithingBonuses,
  getMultiEnhancePlan,
  getReforgeCost,
  getShardImprintInfo,
  getCraftRecipeStatus,
  getCatalystMaterialInfo,
  previewCrestGachaRates,
  getCrestFusionRecipeStatus,
  getTradeCycle,
  getTradeCycleSize,
  getMaterialMarketInfo,
  getTownShopStatus,
  getMaterialDonateContrib
} from "../engine/townEngine.js";
import {
  CARAVAN_RANKS,
  CARAVAN_FACILITIES,
  CARAVAN_FACILITY_NORMAL_MAX_LEVEL,
  CARAVAN_FACILITY_MAX_LEVEL,
  CARAVAN_ROUTE_REGION,
  CARAVAN_SPECIAL_SPOTS,
  getCaravanRankDef,
  getCaravanFacilityById,
  getFacilityUpgradeCost
} from "../../data/caravan.js";
import {
  getCaravanFacilityLevel,
  getCaravanFacilityLevelSum,
  getCaravanRankStatus,
  isCaravanSpotUnlocked
} from "../engine/caravanEngine.js";
import {
  getAllMembers,
  getCaravanBonuses,
  getCompletedExpeditionCount,
  getSecretRealmDepthState,
  isBabelTowerUnlocked,
  getBabelTowerState,
  isMemberOnExpedition,
  isRelicActive,
  isTavernUnlocked
} from "../state.js";
import {
  getAvailableExpeditionSpots,
  getExpeditionMasteryBonuses,
  getIdleReserveMembers,
  pickRandomScoutName
} from "../engine/companionEngine.js";
import { renderEquipStatsBlock, formatEquipElementBadge } from "./partyView.js";

let rumorOffset = 0;
let lastTownFeedback = "";
let activeTownSubTab = "guild"; // guild | forge | craft | market | tavern | caravan
let activeCraftMode = "local"; // local | gacha | fusion
let selectedGachaCrestUids = [];
let selectedCatalystMatId = null;
let lastAlchemyResult = null;
let forgeSourceFilter = "equipped"; // equipped | inventory
let selectedForgeUid = null;
let pendingReforge = null; // { before: object, preview: object }
let useProtectStoneState = false;
let doneQuestsExpanded = false;
const mapExpandedState = new Map();

// 酒場・遠征フォーム状態
let scoutNameDraft = "";
let scoutJobDraft = "warrior";
let scoutRaceDraft = "random";
let scoutTraitDraft = "random";
let expRegionDraft = null;
let expSpotDraft = null;
let expCourseDraft = "short";
let expSelectedMemberIds = new Set();
let lastExpeditionReport = null;

/**
 * 外部タブ（パーティ画面の帰還バナーなど）から街サブタブを指定して開く
 * @param {"guild"|"forge"|"craft"|"market"|"tavern"} tabId
 */
export function setTownSubTab(tabId) {
  if (["guild", "forge", "craft", "market", "tavern"].includes(tabId)) {
    activeTownSubTab = tabId;
    lastTownFeedback = "";
  }
}

/**
 * アフィックスの効果プレビュー文字列を返す
 * @param {object|undefined} affix
 * @returns {string}
 */
function formatAffixEffectPreview(affix) {
  if (!affix) return "";
  const parts = [];
  for (const [k, v] of Object.entries(affix.flat_stats || {})) {
    parts.push(`${k}+${Array.isArray(v) ? `${v[0]}〜${v[1]}` : v}`);
  }
  for (const [k, v] of Object.entries(affix.modifiers || {})) {
    parts.push(formatModifierLabelValue(k, Array.isArray(v) ? `${v[0]}〜${v[1]}` : v));
  }
  return parts.join(" / ");
}

/**
 * 装備の基礎ステータス要約文字列を返す
 * @param {Record<string, number>} stats
 * @returns {string}
 */
function formatStatsLine(stats) {
  const parts = [];
  for (const [k, v] of Object.entries(stats || {})) {
    if (v) parts.push(`${k}+${v}`);
  }
  return parts.join(" / ") || "なし";
}

/**
 * 装備のモディファイア要約文字列を返す
 * @param {Record<string, number>} modifiers
 * @returns {string}
 */
function formatModsLine(modifiers) {
  const parts = [];
  for (const [k, v] of Object.entries(modifiers || {})) {
    if (v) parts.push(formatModifierLabelValue(k, v));
  }
  return parts.join(" / ");
}

/**
 * 鍛冶・工房対象の装備一覧を収集する
 * @param {object} state
 * @returns {{ equipped: Array, inventory: Array }}
 */
function collectForgeTargets(state) {
  const equipped = [];
  const activeIds = new Set((state.party || []).map((c) => c.id));
  for (const char of getAllMembers(state)) {
    if (isMemberOnExpedition(state, char.id)) continue;
    const reserveTag = activeIds.has(char.id) ? "" : "[控え]";
    for (const slot of EQUIP_SLOTS) {
      const item = char.equipment?.[slot.id];
      if (!item) continue;
      equipped.push({
        item,
        label: `${reserveTag}${char.name}・${slot.label.replace("メイン武器", "武器").replace("サブ武器 / 盾", "盾・副").replace("クレスト（紋章）", "クレスト")}`
      });
    }
  }
  const inventory = (state.inventory?.equipment || [])
    .slice()
    .sort((a, b) => {
      const rDiff = (RARITY_META[b.rarity]?.order || 0) - (RARITY_META[a.rarity]?.order || 0);
      return rDiff !== 0 ? rDiff : (b.enhanceLevel || 0) - (a.enhanceLevel || 0);
    })
    .map((item) => ({
      item,
      label: item.sub_category || "所持品"
    }));
  return { equipped, inventory };
}

/**
 * ギルドサブタブHTMLを生成する
 * @param {object} state
 * @param {object} region
 * @returns {string}
 */
function renderGuildSubTab(state, region) {
  const regionQuests = GUILD_QUESTS.filter((q) => q.regionId === region.id);
  const decoratedQuests = regionQuests.map((q) => ({ q, prog: getQuestProgress(state, q) }));
  decoratedQuests.sort((a, b) => {
    const order = (p) => (p.claimable ? 0 : !p.locked && !p.completed ? 1 : p.locked ? 2 : 3);
    const diff = order(a.prog) - order(b.prog);
    return diff !== 0 ? diff : (a.q.requiredTownRank || 1) - (b.q.requiredTownRank || 1);
  });

  const questsHtml =
    decoratedQuests.length > 0
      ? decoratedQuests
          .map(({ q, prog }) => {
            const pct = Math.min(100, Math.floor((prog.current / prog.target) * 100));
            const companion = q.rewards?.companionId
              ? getCompanionById(q.rewards.companionId)
              : null;

            let rewardText = `報酬：${q.rewards?.gold || 0} G / 貢献度+${q.rewards?.contribExp || 0}`;
            if (companion) {
              rewardText += ` / 仲間【${companion.name}】加入`;
            }
            if (q.rewards?.shardCount > 0) {
              rewardText += ` / 💠銘の欠片×${q.rewards.shardCount}`;
            }
            if (q.rewards?.protectStone > 0) {
              rewardText += ` / 🛡星護の保護石×${q.rewards.protectStone}`;
            }

            let actionHtml = "";
            if (prog.completed) {
              actionHtml = `<span class="badge badge-subtle">達成済</span>`;
            } else if (prog.locked) {
              actionHtml = `<span class="badge badge-paused">🔒 街Lv.${prog.requiredTownRank}</span>`;
            } else if (prog.claimable) {
              actionHtml = `<button type="button" class="btn btn-small btn-primary btn-claim-quest" data-quest-id="${q.id}">
                ${companion ? `報告して${companion.name}を迎える` : "報告して報酬受取"}
              </button>`;
            } else {
              actionHtml = `<span class="badge badge-subtle">進行中</span>`;
            }

            const npcLineHtml = q.npcName
              ? `<div class="hint-text" style="margin:2px 0 4px;">🗣 <strong>${q.npcName}</strong>${
                  q.npcTitle ? `（${q.npcTitle}）` : ""
                }</div>`
              : "";
            const npcQuoteHtml =
              q.npcQuote && !prog.completed
                ? `<div class="hint-text" style="margin:2px 0 4px;font-style:italic;">「${q.npcQuote}」</div>`
                : "";

            return `
              <div class="quest-card ${prog.completed ? "quest-done" : ""}">
                <div class="section-header-row">
                  <strong>${q.title}</strong>
                  ${actionHtml}
                </div>
                ${npcLineHtml}
                ${npcQuoteHtml}
                <p class="skill-desc">${q.description}</p>
                ${
                  prog.locked
                    ? `<div class="hint-text" style="margin-top:4px;">街ランクを Lv.${prog.requiredTownRank} まで上げると受注できます。</div>`
                    : `<div class="bar-wrap bar-compact" style="margin-top:6px;">
                        <div class="bar-label"><span>進捗</span><span>${prog.current} / ${prog.target}</span></div>
                        <div class="bar-track bar-track-sm"><div class="bar-fill bar-ct" style="width:${pct}%"></div></div>
                      </div>`
                }
                <div class="mastery-bonus">${rewardText}</div>
              </div>
            `;
          })
          .join("")
      : `<p class="hint-text">現在この街で受注できるギルド依頼はありません。</p>`;

  const allNpcDone = decoratedQuests.length > 0 && decoratedQuests.every((d) => d.prog.completed);
  const contribMult = isRelicActive(state, "key_eternal_crown") ? 1.5 : 1;
  const maxTownRank = TOWN_RANK_CONFIG.maxRank || 10;
  const curTownRank = state.regionContrib?.[region.id]?.rank || 1;
  const isTownMax = curTownRank >= maxTownRank;

  const repeatableQuests = REPEATABLE_GUILD_QUESTS.filter((q) => q.regionId === region.id);
  const repeatableHtml = repeatableQuests
    .map((q) => {
      const prog = getRepeatableQuestProgress(state, q);
      const pct = Math.min(100, Math.floor((Math.min(prog.current, prog.target) / prog.target) * 100));
      const estContrib = Math.round((q.rewards?.contribExp || 0) * contribMult);
      const shardChance = q.rewards?.shardChance ?? 1.0;
      const shardText =
        q.rewards?.shardCount > 0
          ? shardChance < 1
            ? ` / 💠銘の欠片×${q.rewards.shardCount}(${Math.round(shardChance * 100)}%)`
            : ` / 💠銘の欠片×${q.rewards.shardCount}`
          : "";
      const actionHtml = prog.cooldownLocked
        ? `<span class="badge badge-paused">今サイクル済(あと${prog.battlesToNext}戦)</span>`
        : prog.claimable
          ? `<button type="button" class="btn btn-small btn-primary btn-claim-repeatable" data-rep-id="${q.id}">報告する${
              prog.claimableCount > 1 ? `(${prog.claimableCount})` : ""
            }</button>`
          : `<span class="badge badge-subtle">進行中</span>`;
      const progressNote = prog.cooldownLocked
        ? `（次サイクルまであと${prog.battlesToNext}戦）`
        : prog.claimableCount > 1
          ? `（×${prog.claimableCount}回報告可）`
          : "";
      return `
        <div class="quest-card">
          <div class="section-header-row">
            <strong>${q.title}</strong>
            ${actionHtml}
          </div>
          <p class="skill-desc">${q.description}</p>
          <div class="bar-wrap bar-compact" style="margin-top:6px;">
            <div class="bar-label">
              <span>進捗${progressNote}</span>
              <span>${prog.current} / ${prog.target}</span>
            </div>
            <div class="bar-track bar-track-sm"><div class="bar-fill bar-jexp" style="width:${pct}%"></div></div>
          </div>
          <div class="mastery-bonus">報酬：${(q.rewards?.gold || 0).toLocaleString()} G / 貢献度+${estContrib}${shardText}</div>
        </div>
      `;
    })
    .join("");

  const investGoldBtnsHtml = TOWN_INVEST_GOLD_TIERS.map((tier) => {
    const canAfford = (state.gold || 0) >= tier.goldCost;
    return `
      <button type="button" class="btn btn-small btn-invest-gold" data-tier-id="${tier.id}" ${
        canAfford ? "" : "disabled"
      }>
        <strong>${tier.label}</strong>
        <span class="hint-text" style="display:block;margin:1px 0 0;">${tier.goldCost.toLocaleString()} G</span>
        <span class="invest-contrib-label">貢献度 +${tier.contribGain}</span>
      </button>
    `;
  }).join("");

  const donateEntries = Object.entries(state.inventory?.materials || {})
    .filter(([matId, qty]) => {
      if (qty <= 0) return false;
      const mat = getMaterialById(matId);
      return Boolean(mat && !mat.is_protect_item && getMaterialDonateContrib(mat, region.id) > 0);
    })
    .map(([matId, qty]) => {
      const mat = getMaterialById(matId);
      const isLocal = mat.origin_region === region.id;
      const unitContrib = getMaterialDonateContrib(mat, region.id);
      return { matId, qty, mat, isLocal, unitContrib };
    })
    .sort((a, b) => {
      if (a.isLocal !== b.isLocal) return Number(b.isLocal) - Number(a.isLocal);
      return b.unitContrib - a.unitContrib;
    });

  const donateRowsHtml =
    donateEntries.length > 0
      ? donateEntries
          .map(({ matId, qty, mat, isLocal, unitContrib }) => {
            const isDungeonExclusive = Boolean(mat.is_dungeon_exclusive);
            const btnParts = [
              `<button type="button" class="btn btn-mini btn-donate-mat" data-mat-id="${matId}" data-qty="1">1個</button>`
            ];
            if (!isDungeonExclusive) {
              if (qty >= 5) {
                btnParts.push(
                  `<button type="button" class="btn btn-mini btn-donate-mat" data-mat-id="${matId}" data-qty="5">5個</button>`
                );
              }
              if (qty >= 10) {
                btnParts.push(
                  `<button type="button" class="btn btn-mini btn-donate-mat" data-mat-id="${matId}" data-qty="10">10個</button>`
                );
              }
              if (qty >= 50) {
                btnParts.push(
                  `<button type="button" class="btn btn-mini btn-donate-mat" data-mat-id="${matId}" data-qty="50">50個</button>`
                );
              }
              if (qty >= 2) {
                btnParts.push(
                  `<button type="button" class="btn btn-mini btn-primary btn-donate-mat" data-mat-id="${matId}" data-qty="${qty}">全(${qty})</button>`
                );
              }
            }
            return `
              <div class="donate-mat-row">
                <div class="market-info">
                  <div class="market-title-line">
                    <strong>${mat.name}</strong>
                    <span class="badge badge-subtle">×${qty.toLocaleString()}</span>
                    ${isLocal ? `<span class="badge badge-master">地元×1.5</span>` : ""}
                    ${isDungeonExclusive ? `<span class="badge badge-unique">秘宝素材</span>` : ""}
                  </div>
                  <div class="hint-text" style="margin:2px 0 0;">1個あたり貢献度 <strong>+${unitContrib}</strong>${
                    isDungeonExclusive ? "（誤操作防止のため1個寄付のみ）" : ""
                  }</div>
                </div>
                <div class="btn-group">${btnParts.join("")}</div>
              </div>
            `;
          })
          .join("")
      : `<p class="hint-text">寄付できる素材を所持していません（星護の保護石は対象外）。</p>`;

  const regionContribState = state.regionContrib?.[region.id] || {};
  const overflowStep = TOWN_DONATE_OVERFLOW_CONFIG.stepContrib || 1000;
  const overflowShards = TOWN_DONATE_OVERFLOW_CONFIG.shardsPerMilestone || 3;
  const protectEvery = TOWN_DONATE_OVERFLOW_CONFIG.protectStoneEvery || 3;
  const overflowExp = Math.max(0, Math.floor(Number(regionContribState.overflowExp) || 0));
  const overflowMilestones = Math.max(
    0,
    Math.floor(Number(regionContribState.overflowMilestones) || 0)
  );
  const overflowPct = Math.min(100, Math.floor((overflowExp / overflowStep) * 100));
  const nextProtectIn = protectEvery - (overflowMilestones % protectEvery);

  const investSectionHtml = isTownMax
    ? `
      <div class="town-overflow-panel">
        <div class="hint-text" style="margin:0 0 4px;">🎉 最大ランク（Lv.${maxTownRank}）到達済み（ゴールド投資は終了）。引き続き<strong>素材寄付</strong>で超過マイルストーン報酬を獲得できます。</div>
        <div class="bar-wrap bar-compact" style="margin-top:4px;">
          <div class="bar-label">
            <span>超過寄付マイルストーン（累計 ${overflowMilestones} 回）</span>
            <span>${overflowExp.toLocaleString()} / ${overflowStep.toLocaleString()} pt</span>
          </div>
          <div class="bar-track bar-track-sm"><div class="bar-fill bar-jexp" style="width:${overflowPct}%"></div></div>
        </div>
        <div class="hint-text" style="margin:4px 0 0;">
          報酬：${overflowStep.toLocaleString()} ptごとに 💠ランダム銘の欠片×${overflowShards}（${protectEvery}回ごとに 🛡星護の保護石×1 追加 ／ 次回保護石まであと <strong>${nextProtectIn}回</strong>）
        </div>
      </div>
      <h3 class="sub-heading" style="margin-top:8px;">素材寄付（無限マイルストーン・地元産×1.5・保護石除く）</h3>
      <div class="donate-mat-list">${donateRowsHtml}</div>
    `
    : `
      <div class="invest-gold-grid">${investGoldBtnsHtml}</div>
      <h3 class="sub-heading" style="margin-top:10px;">素材寄付（地元産は×1.5・保護石除く）</h3>
      <div class="donate-mat-list">${donateRowsHtml}</div>
    `;

  const visibleRumors = [];
  for (let i = 0; i < Math.min(4, BOARD_RUMORS.length); i++) {
    visibleRumors.push(BOARD_RUMORS[(rumorOffset + i) % BOARD_RUMORS.length]);
  }
  const rumorListHtml = visibleRumors
    .map((text) => `<li class="rumor-item">${text}</li>`)
    .join("");

  const npcQuestCardHtml = allNpcDone
    ? `
      <section class="card">
        <button
          type="button"
          class="collapsible-header-btn"
          id="btn-toggle-done-quests"
          aria-expanded="${doneQuestsExpanded}"
        >
          <h2>📜 冒険者ギルド依頼（全${decoratedQuests.length}件 達成済）</h2>
          <span class="collapsible-caret">${doneQuestsExpanded ? "▴ 閉じる" : "▾ 履歴"}</span>
        </button>
        <div class="collapsible-body" ${doneQuestsExpanded ? "" : "hidden"}>
          <div class="mastery-list" style="margin-top:8px;">${questsHtml}</div>
        </div>
      </section>
    `
    : `
      <section class="card">
        <div class="section-header-row">
          <h2>冒険者ギルド依頼</h2>
          <span class="hint-text">街ランク上昇・仲間加入</span>
        </div>
        <div class="mastery-list">${questsHtml}</div>
      </section>
    `;

  return `
    ${npcQuestCardHtml}

    <section class="card">
      <div class="section-header-row">
        <h2>🔁 常設・繰り返し貢献依頼</h2>
        <span class="hint-text">何度でも報告可・欠片も獲得</span>
      </div>
      <div class="mastery-list">${repeatableHtml}</div>
    </section>

    <section class="card">
      <div class="section-header-row">
        <h2>🏛️ 街への発展投資</h2>
        <span class="hint-text">秘宝倍率対象外</span>
      </div>
      ${investSectionHtml}
    </section>

    <section class="card">
      <div class="section-header-row">
        <h2>旅人掲示板（擬似MMOログ）</h2>
        <button type="button" class="btn btn-small" id="btn-refresh-rumors">噂を更新</button>
      </div>
      <ul class="rumor-list">${rumorListHtml}</ul>
    </section>
  `;
}

/**
 * 鍛冶・魔導工房サブタブHTMLを生成する
 * @param {object} state
 * @param {object} region
 * @returns {string}
 */
function renderForgeSubTab(state, region) {
  const { equipped, inventory } = collectForgeTargets(state);
  const list = forgeSourceFilter === "equipped" ? equipped : inventory;

  let activeRef = selectedForgeUid ? findEquipmentRef(state, selectedForgeUid) : null;
  if (!activeRef || !list.some((entry) => entry.item.uid === activeRef.item.uid)) {
    const first = list[0]?.item || null;
    selectedForgeUid = first ? first.uid : null;
    activeRef = selectedForgeUid ? findEquipmentRef(state, selectedForgeUid) : null;
    if (pendingReforge && pendingReforge.preview?.uid !== selectedForgeUid) {
      pendingReforge = null;
    }
  }

  const listHtml =
    list.length > 0
      ? list
          .map(({ item, label }) => {
            const rMeta = RARITY_META[item.rarity] || RARITY_META.common;
            const selected = item.uid === selectedForgeUid;
            return `
              <button
                type="button"
                class="forge-target-btn ${selected ? "active" : ""}"
                data-forge-uid="${item.uid}"
              >
                <div class="forge-target-top">
                  <span class="equip-item-name rarity-${item.rarity}">[${rMeta.label}] ${formatEquipmentName(item)}</span>
                  <div class="equip-item-badges">
                    ${formatEquipElementBadge(item)}
                    ${item.isUniqueDrop ? `<span class="badge badge-unique">★固有</span>` : ""}
                    <span class="badge badge-subtle">${label}</span>
                  </div>
                </div>
                <div class="hint-text" style="margin:2px 0 0;">${formatStatsLine(item.stats)}</div>
              </button>
            `;
          })
          .join("")
      : `<p class="hint-text">${
          forgeSourceFilter === "equipped" ? "装備中のアイテムがありません。" : "所持品に装備がありません。"
        }</p>`;

  let detailHtml = "";
  if (activeRef) {
    const item = activeRef.item;
    const rMeta = RARITY_META[item.rarity] || RARITY_META.common;
    const modsLine = formatModsLine(item.modifiers);
    const plan1 = getMultiEnhancePlan(state, item.uid, 1, region.id);
    const plan5 = getMultiEnhancePlan(state, item.uid, 5, region.id);

    const formatPlanCost = (plan) => {
      if (!plan.possible) return plan.reason;
      const parts = [`${plan.totalGold.toLocaleString()} G`];
      for (const [mId, cnt] of Object.entries(plan.materialsNeeded || {})) {
        const mat = getMaterialById(mId);
        parts.push(`${mat ? mat.name : mId}×${cnt}`);
      }
      return parts.join(" + ");
    };

    const curLv = item.enhanceLevel || 0;
    const isOvertuneStage = curLv >= ENHANCE_CONFIG.safeMaxLevel;
    const nonElemEnhanceHintHtml = plan1.isNonElementalWeapon
      ? `<div class="hint-text" style="margin:3px 0 4px;color:var(--accent-blue);">⚒ 無属性武器ボーナス：鍛冶伸び+${Math.round((NON_ELEMENTAL_WEAPON_CONFIG.enhanceGrowthMult - 1) * 100)}%（無属性攻撃ダメ+${NON_ELEMENTAL_WEAPON_CONFIG.pureDamageBonusPct}%・貫通+${NON_ELEMENTAL_WEAPON_CONFIG.pureDefIgnorePct}%）</div>`
      : "";
    const previewDiffHtml = Object.entries(plan1.nextStats || {})
      .map(([k, nextVal]) => {
        const curVal = item.stats?.[k] || 0;
        return `<span class="chip">${k}: ${curVal} → <strong>${nextVal}</strong></span>`;
      })
      .join("");

    let enhanceSectionHtml = "";
    if (!isOvertuneStage) {
      enhanceSectionHtml = `
        <div class="forge-subblock">
          <div class="section-header-row">
            <strong>通常強化（+1〜+10：成功率100%・破損なし）</strong>
            <span class="hint-text">+5以降素材要</span>
          </div>
          ${nonElemEnhanceHintHtml}
          <div class="breakdown-chips" style="margin:5px 0;">${previewDiffHtml}</div>
          <div class="forge-btn-row">
            <button type="button" class="btn btn-small btn-primary btn-enhance" data-steps="1" ${plan1.canAfford ? "" : "disabled"}>
              +1 強化 (${formatPlanCost(plan1)})
            </button>
            <button type="button" class="btn btn-small btn-recommend btn-enhance" data-steps="5" ${plan5.canAfford ? "" : "disabled"}>
              +${plan5.actualSteps} 一括 (${formatPlanCost(plan5)})
            </button>
          </div>
          ${plan1.possible && !plan1.canAfford ? `<div class="hint-text" style="color:var(--accent-red);margin-top:4px;">${plan1.reason}</div>` : ""}
        </div>
      `;
    } else {
      const hasProtect = (plan1.protectOwned || 0) >= 1;
      if (!hasProtect) useProtectStoneState = false;
      const shardReturnCount = plan1.targetLevel >= 15 ? 2 : 1;
      const affixReturnHint =
        item.prefixId || item.suffixId
          ? `破損時は付いていた銘の欠片を各${shardReturnCount}個入手（強化不可のクレスト等は素材還元）`
          : "破損時は滞在国素材を還元";

      enhanceSectionHtml = `
        <div class="overtune-box">
          <div class="section-header-row">
            <strong>⚡ オーバーチューン（+11以降・上限なし）</strong>
            <span class="badge badge-danger">破損率 ${plan1.breakRatePct}%</span>
          </div>
          ${nonElemEnhanceHintHtml}
          <p class="hint-text" style="margin:3px 0 5px;">${affixReturnHint}</p>
          <div class="breakdown-chips" style="margin:5px 0;">${previewDiffHtml}</div>
          <label class="protect-toggle ${hasProtect ? "" : "disabled"}">
            <input type="checkbox" id="chk-protect-stone" ${useProtectStoneState && hasProtect ? "checked" : ""} ${hasProtect ? "" : "disabled"} />
            <span>🛡 星護の保護石を使用（所持:${plan1.protectOwned || 0}個 / 失敗時のみ1個消費）</span>
          </label>
          <button
            type="button"
            class="btn btn-small ${useProtectStoneState && hasProtect ? "btn-primary" : "btn-danger"} btn-overtune"
            style="width:100%;margin-top:6px;"
            data-break-rate="${plan1.breakRatePct}"
            ${plan1.canAfford ? "" : "disabled"}
          >
            ⚡ +${plan1.targetLevel} へオーバーチューン (${formatPlanCost(plan1)})
          </button>
          ${!plan1.canAfford ? `<div class="hint-text" style="color:var(--accent-red);margin-top:4px;">${plan1.reason}</div>` : ""}
        </div>
      `;
    }

    const hasPendingForThis =
      pendingReforge && pendingReforge.preview?.uid === item.uid;

    let reforgeSectionHtml = "";
    if (hasPendingForThis) {
      const before = pendingReforge.before;
      const after = pendingReforge.preview;
      const beforeMeta = RARITY_META[before.rarity] || RARITY_META.common;
      const afterMeta = RARITY_META[after.rarity] || RARITY_META.common;
      reforgeSectionHtml = `
        <div class="reforge-compare">
          <div class="breakdown-subhead">リフォージ結果の確認（採用すると上書きされます）</div>
          <div class="compare-box">
            <div class="compare-label">変更前（現在）</div>
            <div class="equip-item-name rarity-${before.rarity}">[${beforeMeta.label}] ${formatEquipmentName(before)} ${formatEquipElementBadge(before)}</div>
            ${renderEquipStatsBlock(before, true, { interactive: false, align: "left" })}
          </div>
          <div class="compare-box compare-after">
            <div class="compare-label">変更後（候補）</div>
            <div class="equip-item-name rarity-${after.rarity}">[${afterMeta.label}] ${formatEquipmentName(after)} ${formatEquipElementBadge(after)}</div>
            ${renderEquipStatsBlock(after, true, { interactive: false, align: "left" })}
          </div>
          <div class="btn-group" style="margin-top:8px;">
            <button type="button" class="btn btn-small btn-primary" id="btn-apply-reforge">✅ この結果を採用</button>
            <button type="button" class="btn btn-small" id="btn-discard-reforge">↩ 元のまま残す</button>
          </div>
        </div>
      `;
    } else {
      const fullCost = getReforgeCost(item, "full", region.id, state);
      const polishCost = getReforgeCost(item, "polish", region.id, state);
      const primaryMat = getMaterialById(polishCost.materialId);
      const matName = primaryMat ? primaryMat.name : polishCost.materialId;
      const ownedMat = state.inventory?.materials?.[polishCost.materialId] || 0;
      const canFull =
        fullCost.allowed && (state.gold || 0) >= fullCost.gold && ownedMat >= fullCost.materialCount;
      const canPolish =
        polishCost.allowed &&
        (state.gold || 0) >= polishCost.gold &&
        ownedMat >= polishCost.materialCount;

      reforgeSectionHtml = `
        <div class="forge-subblock">
          <div class="section-header-row">
            <strong>リフォージ（強化値+${curLv}は100%維持）</strong>
            <span class="hint-text">${matName} 所持:${ownedMat}</span>
          </div>
          <p class="hint-text" style="margin:3px 0 6px;">装備破壊・失敗ペナルティなし。結果を見て「採用／破棄」を選べます。</p>
          <div class="reforge-btn-grid">
            ${
              fullCost.allowed
                ? `
              <button type="button" class="btn btn-small btn-reforge" data-reforge-mode="full" ${canFull ? "" : "disabled"}>
                <div><strong>🎲 全OP再抽選</strong></div>
                <div class="hint-text" style="margin:0;">${fullCost.gold} G + ${matName}×${fullCost.materialCount}${item.rarity === "common" ? "（マジック昇格）" : ""}</div>
              </button>
            `
                : `<div class="hint-text" style="margin:0;">※ クレストは銘がないため数値再研磨のみ対応</div>`
            }
            <button type="button" class="btn btn-small btn-reforge" data-reforge-mode="polish" ${canPolish ? "" : "disabled"}>
              <div><strong>💎 数値再研磨</strong></div>
              <div class="hint-text" style="margin:0;">${polishCost.gold} G + ${matName}×${polishCost.materialCount}（銘・OP維持）</div>
            </button>
          </div>
        </div>
      `;
    }

    let shardImprintSectionHtml = "";
    if (!hasPendingForThis && item.slot !== "crest") {
      const shardEntries = Object.entries(state.inventory?.affixShards || {}).filter(
        ([, cnt]) => cnt > 0
      );
      const shardRowsHtml =
        shardEntries.length > 0
          ? shardEntries
              .map(([afId]) => {
                const info = getShardImprintInfo(state, item.uid, afId);
                if (!info.allowed) return "";
                const typeLabel = info.affix.type === "prefix" ? "接頭" : "接尾";
                const penaltyText =
                  info.currentLevel > info.nextLevel
                    ? `強化+${info.currentLevel}→+${info.nextLevel}`
                    : "強化+0維持";
                return `
                  <div class="shard-row">
                    <div class="shard-info">
                      <div>
                        <strong>💠 ${info.affix.name}の欠片</strong>
                        <span class="badge badge-subtle">${typeLabel} ${info.ownedShards}/${info.requiredShards}</span>
                      </div>
                      <div class="hint-text" style="margin:2px 0 0;">${formatAffixEffectPreview(info.affix)}</div>
                      <div class="hint-text" style="margin:1px 0 0;">費用:${info.goldCost}G ・ ${penaltyText}</div>
                    </div>
                    <button
                      type="button"
                      class="btn btn-mini btn-primary btn-imprint-shard"
                      data-affix-id="${afId}"
                      ${info.canImprint ? "" : "disabled"}
                    >
                      刻印
                    </button>
                  </div>
                `;
              })
              .join("")
          : `<p class="hint-text" style="margin:4px 0 0;">+11以降のオーバーチューンで装備が破損すると、付いていた接頭辞・接尾辞の欠片を入手できます。</p>`;

      shardImprintSectionHtml = `
        <div class="forge-subblock">
          <div class="section-header-row">
            <strong>💠 欠片刻印（同種欠片${SHARD_IMPRINT_CONFIG.requiredShards}個で銘を移植）</strong>
            <span class="hint-text">強化-${SHARD_IMPRINT_CONFIG.enhanceLevelPenalty}</span>
          </div>
          <div class="shard-list">${shardRowsHtml}</div>
        </div>
      `;
    }

    const globalDetailed = Boolean(state.settings?.showEquipDetailBreakdown);
    const equipStatsBlockHtml = renderEquipStatsBlock(item, globalDetailed, {
      interactive: false,
      align: "left"
    });

    detailHtml = `
      <section class="card">
        <div class="section-header-row forge-detail-head">
          <span class="equip-item-name rarity-${item.rarity}">[${rMeta.label}] ${formatEquipmentName(item)}</span>
          <span class="btn-group forge-detail-badges">
            <button type="button" class="btn btn-mini btn-toggle-equip-detail ${globalDetailed ? "btn-primary" : ""}">
              ${globalDetailed ? "📋 内訳: 詳細" : "📋 内訳: 簡易"}
            </button>
            ${formatEquipElementBadge(item)}
            ${item.isUniqueDrop ? `<span class="badge badge-unique">★固有</span>` : ""}
            <span class="badge ${isOvertuneStage ? "badge-boom" : "badge-subtle"}">Lv.+${curLv}</span>
          </span>
        </div>
        <div style="margin-top:4px;">${equipStatsBlockHtml}</div>
        ${!globalDetailed && item.unique_effect?.description ? `<div class="equip-unique-desc">✦ ${item.unique_effect.description}</div>` : ""}

        ${enhanceSectionHtml}
        ${reforgeSectionHtml}
        ${shardImprintSectionHtml}
      </section>
    `;
  }

  const smithBonus = getPartySmithingBonuses(state);
  const smithBonusBanner =
    smithBonus.rank > 0 || smithBonus.discountPct > 0 || smithBonus.breakCutPct > 0
      ? `<p class="hint-text" style="margin:2px 0 6px;">🔨 鍛冶学 Rank ${smithBonus.rank} 補正（強化・再鍛費用 -${smithBonus.discountPct}% / OT破損率 -${smithBonus.breakCutPct}%）</p>`
      : "";

  return `
    <section class="card">
      <div class="section-header-row">
        <h2>鍛冶・魔導工房</h2>
        <div class="btn-group">
          <button type="button" class="btn btn-mini ${forgeSourceFilter === "equipped" ? "btn-primary" : ""}" data-forge-filter="equipped">装着中 (${equipped.length})</button>
          <button type="button" class="btn btn-mini ${forgeSourceFilter === "inventory" ? "btn-primary" : ""}" data-forge-filter="inventory">所持品 (${inventory.length})</button>
        </div>
      </div>
      ${smithBonusBanner}
      <div class="forge-target-list">${listHtml}</div>
    </section>
    ${detailHtml}
  `;
}

/**
 * ご当地クラフトサブタブHTMLを生成する
 * @param {object} state
 * @param {object} region
 * @returns {string}
 */
function renderAlchemyResultCard() {
  if (!lastAlchemyResult?.item) return "";
  const it = lastAlchemyResult.item;
  const rMeta = RARITY_META[it.rarity] || RARITY_META.legendary;
  return `
    <div class="alchemy-result-card">
      <div class="section-header-row">
        <div>
          <strong class="rarity-${it.rarity}">[${rMeta.label}] ${formatEquipmentName(it)}</strong>
          <span class="badge badge-alchemy">⚗️錬成</span>
          ${lastAlchemyResult.isFusion ? `<span class="badge badge-master">✨融合限定</span>` : ""}
        </div>
        <button type="button" class="btn btn-mini" id="btn-clear-alchemy-result">閉じる</button>
      </div>
      ${renderEquipStatsBlock(it, true)}
    </div>
  `;
}

function formatCrestPreviewLine(baseDef) {
  if (!baseDef) return "";
  const modKeys = Object.keys(baseDef.modifiers || {})
    .map((k) => {
      const val = baseDef.modifiers[k];
      const unit = k === "mp_regen_flat" ? "" : k === "assist_extra_hits" ? "回" : "%";
      return Array.isArray(val)
        ? `${formatModifierLabelValue(k, val[0]).replace(/\+\d+(%|回)?/, "")} +${val[0]}〜${val[1]}${unit}`
        : formatModifierLabelValue(k, val);
    })
    .join(" / ");
  return `${formatStatsLine(baseDef.base_stats)}${modKeys ? ` ｜ ${modKeys}` : ""}`;
}

function renderCrestGachaPanel(state) {
  const ownedCrests = (state.inventory?.equipment || []).filter(
    (it) => it.slot === "crest" && !it.locked
  );
  const validUidSet = new Set(ownedCrests.map((it) => it.uid));
  selectedGachaCrestUids = selectedGachaCrestUids.filter((uid) => validUidSet.has(uid));

  const tierOrder = { dungeon: 0, specialty: 1, normal: 2 };
  const catalystCandidates = Object.entries(state.inventory?.materials || {})
    .filter(([, count]) => count > 0)
    .map(([matId, owned]) => ({ info: getCatalystMaterialInfo(matId), owned }))
    .filter((x) => Boolean(x.info))
    .sort((a, b) => {
      const td = (tierOrder[a.info.tierKey] ?? 9) - (tierOrder[b.info.tierKey] ?? 9);
      if (td !== 0) return td;
      return b.owned - a.owned;
    });

  if (
    !selectedCatalystMatId ||
    !catalystCandidates.some((c) => c.info.materialId === selectedCatalystMatId)
  ) {
    selectedCatalystMatId = catalystCandidates[0]?.info.materialId || null;
  }

  const preview = previewCrestGachaRates(state, selectedGachaCrestUids, selectedCatalystMatId);

  const crestGridHtml =
    ownedCrests.length > 0
      ? ownedCrests
          .map((it) => {
            const isSel = selectedGachaCrestUids.includes(it.uid);
            const rMeta = RARITY_META[it.rarity] || RARITY_META.rare;
            return `
              <button type="button" class="alchemy-crest-card ${isSel ? "selected" : ""}" data-gacha-crest-uid="${it.uid}">
                <strong class="rarity-${it.rarity}">${isSel ? "✓ " : ""}${it.name}</strong>
                <span class="hint-text" style="margin:0;">${rMeta.label}${it.isAlchemized ? " ・⚗️錬成" : ""}</span>
              </button>
            `;
          })
          .join("")
      : `<p class="hint-text">未装備・未保護の紋章がありません。探索やドロップで集めてください。</p>`;

  const catalystOptionsHtml =
    catalystCandidates.length > 0
      ? catalystCandidates
          .map(({ info, owned }) => {
            const sel = info.materialId === selectedCatalystMatId ? "selected" : "";
            const bonusParts = [];
            if (info.fusionBonusPct > 0) bonusParts.push(`融合+${info.fusionBonusPct}%`);
            if (info.guaranteeDoubleOp) bonusParts.push("OP2枠確定");
            else if (info.doubleOpBonusPct > 0) bonusParts.push(`2枠+${info.doubleOpBonusPct}%`);
            if (info.regionName) bonusParts.push(`${info.regionName}↑`);
            const bonusStr = bonusParts.length > 0 ? ` / ${bonusParts.join("・")}` : "";
            return `<option value="${info.materialId}" ${sel}>${info.name}（所持${owned} / 必要${info.requiredCount}・${info.tierLabel}${bonusStr}）</option>`;
          })
          .join("")
      : `<option value="">使用できる触媒素材がありません</option>`;

  return `
    ${renderAlchemyResultCard()}
    <section class="card">
      <div class="section-header-row">
        <h2>🎲 魔導クレスト練成炉（融合ガチャ）</h2>
        <button type="button" class="btn btn-mini" id="btn-clear-gacha-crests" ${selectedGachaCrestUids.length > 0 ? "" : "disabled"}>選択解除</button>
      </div>
      <p class="hint-text" style="margin:2px 0 6px;">未装備・未保護の紋章 <strong>2〜3個</strong> と触媒素材で新紋章を練成。合成産は<strong>ランダムOP 1〜2枠</strong>が付与されます！</p>

      <div class="alchemy-rate-strip">
        <span class="chip ${preview.rates.fusionPct > 0 ? "chip-ok" : ""}">✨融合限定 ${preview.rates.fusionPct}%</span>
        <span class="chip">橙 ${preview.rates.legendaryPct}%</span>
        <span class="chip">紫 ${preview.rates.epicPct}%</span>
        ${preview.rates.rarePct > 0 ? `<span class="chip">黄 ${preview.rates.rarePct}%</span>` : ""}
        <span class="chip">OP2枠 ${preview.doubleOpPct}%</span>
        ${preview.biasRegionName ? `<span class="chip">${preview.biasRegionName}系 ×2.5</span>` : ""}
      </div>
      ${
        preview.masteryBonus &&
        (preview.masteryBonus.goldDiscountPct > 0 ||
          preview.masteryBonus.fusionBonusPct > 0 ||
          preview.masteryBonus.doubleOpBonusPct > 0)
          ? `<div class="hint-text" style="margin:4px 0 0;">🌐 共有熟練度補正：${[
              preview.masteryBonus.goldDiscountPct > 0
                ? `費用-${preview.masteryBonus.goldDiscountPct}%`
                : "",
              preview.masteryBonus.fusionBonusPct > 0
                ? `融合限定+${preview.masteryBonus.fusionBonusPct}%`
                : "",
              preview.masteryBonus.doubleOpBonusPct > 0
                ? `OP2枠+${preview.masteryBonus.doubleOpBonusPct}%`
                : ""
            ]
              .filter(Boolean)
              .join(" / ")}${
              preview.masteryBonus.alchemyRank > 0
                ? `（紋章練成学 R.${preview.masteryBonus.alchemyRank}）`
                : ""
            }</div>`
          : ""
      }

      <div style="margin:8px 0;">
        <label class="hint-text" for="select-gacha-catalyst" style="display:block;margin-bottom:3px;">触媒素材（通常10個 / 特産8個 / 迷宮素材2個）：</label>
        <select id="select-gacha-catalyst" class="select-input" style="width:100%;">
          ${catalystOptionsHtml}
        </select>
      </div>

      <div class="section-header-row" style="margin-top:8px;">
        <span class="hint-text" style="margin:0;">素材紋章を選択（${selectedGachaCrestUids.length} / 3）</span>
        <button type="button" class="btn btn-small btn-primary" id="btn-run-crest-gacha" ${preview.canRun ? "" : "disabled"}>⚗️ 練成する（${preview.goldCost.toLocaleString()} G${preview.baseGoldCost > preview.goldCost ? `・割引` : ""}）</button>
      </div>
      ${
        !preview.canRun && preview.missing.length > 0
          ? `<div class="hint-text" style="color:#ffaa99;margin:4px 0 0;">※ ${preview.missing.join(" / ")}</div>`
          : ""
      }
      <div class="alchemy-crest-grid">${crestGridHtml}</div>
    </section>
  `;
}

function renderCrestFusionPanel(state) {
  const cardsHtml = CREST_FUSION_RECIPES.map((recipe) => {
    const status = getCrestFusionRecipeStatus(state, recipe);
    const outDef = getItemById(recipe.outputCrestId);
    const previewText = formatCrestPreviewLine(outDef);
    const crestTags = status.crestChecks
      .map(
        (cc) =>
          `<span class="chip ${cc.ok ? "chip-ok" : "chip-ng"}">✦${cc.name}${cc.ok ? " ✓" : ""}</span>`
      )
      .join("");
    const matTags = (recipe.materials || [])
      .map((mReq) => {
        const mat = getMaterialById(mReq.materialId);
        const owned = state.inventory?.materials?.[mReq.materialId] || 0;
        const enough = owned >= mReq.count;
        return `<span class="chip ${enough ? "chip-ok" : "chip-ng"}">${mat ? mat.name : mReq.materialId} ${owned}/${mReq.count}</span>`;
      })
      .join("");

    return `
      <div class="craft-card">
        <div class="section-header-row">
          <div>
            <strong class="rarity-legendary">${recipe.name}</strong>
            <span class="badge badge-alchemy">OP2枠確定</span>
          </div>
          <button type="button" class="btn btn-small btn-primary btn-run-crest-fusion" data-fusion-id="${recipe.id}" ${status.canFuse ? "" : "disabled"}>✨ 融合</button>
        </div>
        <p class="skill-desc">${recipe.description}</p>
        ${previewText ? `<div class="equip-item-stats" style="margin-top:3px;">基礎性能：${previewText}</div>` : ""}
        ${outDef?.unique_effect?.description ? `<div class="hint-text" style="margin:2px 0 0;">✦ ${outDef.unique_effect.description}</div>` : ""}
        <div class="breakdown-chips" style="margin-top:5px;">
          ${crestTags}
          <span class="chip ${(state.gold || 0) >= (status.effectiveGoldCost ?? recipe.goldCost) ? "chip-ok" : "chip-ng"}">${(status.effectiveGoldCost ?? recipe.goldCost).toLocaleString()} G${status.goldDiscountPct > 0 ? ` (-${status.goldDiscountPct}%)` : ""}</span>
          ${matTags}
        </div>
      </div>
    `;
  }).join("");

  return `
    ${renderAlchemyResultCard()}
    <section class="card">
      <div class="section-header-row">
        <h2>✨ 魔導クレスト練成炉（確定融合）</h2>
        <span class="hint-text">全${CREST_FUSION_RECIPES.length}種</span>
      </div>
      <p class="hint-text" style="margin:2px 0 8px;">指定された未装備・未保護の紋章2種と大量の素材を融合し、<strong>融合限定レジェンダリー紋章（錬成OP2枠確定）</strong>を確定生成します。</p>
      <div class="mastery-list">${cardsHtml}</div>
    </section>
  `;
}

function renderCraftSubTab(state, region) {
  const modeTabsHtml = [
    { id: "local", label: "⚒️ ご当地" },
    { id: "caravan_craft", label: "⛵ 航路製作" },
    { id: "gacha", label: "🎲 紋章ガチャ" },
    { id: "fusion", label: "✨ 紋章融合" }
  ]
    .map(
      (m) =>
        `<button type="button" class="subtab-btn btn-craft-mode ${
          activeCraftMode === m.id ? "active" : ""
        }" data-craft-mode="${m.id}">${m.label}</button>`
    )
    .join("");

  const headerTabs = `<div class="alchemy-mode-tabs">${modeTabsHtml}</div>`;

  if (activeCraftMode === "gacha") {
    return `${headerTabs}${renderCrestGachaPanel(state)}`;
  }
  if (activeCraftMode === "fusion") {
    return `${headerTabs}${renderCrestFusionPanel(state)}`;
  }

  const recipes =
    activeCraftMode === "caravan_craft"
      ? getCaravanCraftRecipes()
      : getCraftRecipesByRegion(region.id);
  const cardsHtml =
    recipes.length > 0
      ? recipes
          .map((recipe) => {
            const status = getCraftRecipeStatus(state, recipe);
            const baseDef = recipe.baseItemId ? getItemById(recipe.baseItemId) : null;
            const rMeta = recipe.rarity ? RARITY_META[recipe.rarity] : null;
            const matTags = (recipe.materials || [])
              .map((mReq) => {
                const mat = getMaterialById(mReq.materialId);
                const owned = state.inventory?.materials?.[mReq.materialId] || 0;
                const enough = owned >= mReq.count;
                return `<span class="chip ${enough ? "chip-ok" : "chip-ng"}">${mat ? mat.name : mReq.materialId} ${owned}/${mReq.count}</span>`;
              })
              .join("");

            let previewText = "";
            if (baseDef) {
              const modKeys = Object.keys(baseDef.modifiers || {})
                .map((k) => {
                  const val = baseDef.modifiers[k];
                  const unit = k === "mp_regen_flat" ? "" : k === "assist_extra_hits" ? "回" : "%";
                  return Array.isArray(val)
                    ? `${formatModifierLabelValue(k, val[0]).replace(/\+\d+(%|回)?/, "")} +${val[0]}〜${val[1]}${unit}`
                    : formatModifierLabelValue(k, val);
                })
                .join(" / ");
              previewText = `${formatStatsLine(baseDef.base_stats)}${modKeys ? ` ｜ ${modKeys}` : ""}`;
            }

            let actionHtml = `<button type="button" class="btn btn-small btn-primary btn-craft-recipe" data-recipe-id="${recipe.id}" ${status.canCraft ? "" : "disabled"}>⚒️ 作成</button>`;
            if (status.alreadyOwned) {
              actionHtml = `<span class="badge badge-subtle">獲得済</span>`;
            } else if (!status.rankMet) {
              actionHtml = `<span class="badge badge-paused">街Lv.${recipe.requiredTownRank}</span>`;
            }

            return `
              <div class="craft-card">
                <div class="section-header-row">
                  <div>
                    <strong>${recipe.name}</strong>
                    ${
                      rMeta
                        ? `<span class="badge badge-subtle rarity-${recipe.rarity}">${rMeta.label}確定</span>`
                        : `<span class="badge">${recipe.outputType === "keyItem" ? "秘宝" : "希少品"}</span>`
                    }
                  </div>
                  ${actionHtml}
                </div>
                <p class="skill-desc">${recipe.description}</p>
                ${previewText ? `<div class="equip-item-stats" style="margin-top:3px;">性能目安：${previewText}</div>` : ""}
                <div class="breakdown-chips" style="margin-top:5px;">
                  <span class="chip ${(state.gold || 0) >= recipe.goldCost ? "chip-ok" : "chip-ng"}">${recipe.goldCost.toLocaleString()} G</span>
                  ${matTags}
                </div>
              </div>
            `;
          })
          .join("")
      : `<p class="hint-text">この街にはご当地レシピがありません。</p>`;

  return `
    ${headerTabs}
    <section class="card">
      <div class="section-header-row">
        <h2>${region.town_name}のご当地クラフト</h2>
        <span class="hint-text">街ランクでレシピ解放</span>
      </div>
      <div class="mastery-list">${cardsHtml}</div>
    </section>
  `;
}

/**
 * 交易所・ご当地ショップサブタブHTMLを生成する
 * @param {object} state
 * @param {object} region
 * @returns {string}
 */
function renderMarketSubTab(state, region) {
  const cycle = getTradeCycle(state);
  const cycleSize = getTradeCycleSize(state);
  const battlesToNext = cycleSize - ((state.battleCount || 0) % cycleSize);
  const materialsMap = state.inventory?.materials || {};
  const ownedEntries = Object.entries(materialsMap).filter(
    ([matId, cnt]) => cnt > 0 && !getMaterialById(matId)?.is_protect_item
  );

  const sellRowsHtml =
    ownedEntries.length > 0
      ? ownedEntries
          .map(([matId, qty]) => {
            const m = getMaterialMarketInfo(state, matId, region.id);
            if (!m) return "";
            const origin = getRegionById(m.material.origin_region);
            const totalGold = m.unitPrice * qty;
            return `
              <div class="market-row">
                <div class="market-info">
                  <div class="market-title-line">
                    <strong>${m.material.name}</strong>
                    <span class="badge badge-subtle">×${qty}</span>
                    ${m.isBoom ? `<span class="badge badge-boom">🔥高騰中</span>` : ""}
                    ${m.dist > 0 ? `<span class="badge">遠方×${m.distMult.toFixed(1)}</span>` : `<span class="badge badge-subtle">地元</span>`}
                  </div>
                  <div class="hint-text" style="margin:2px 0 0;">
                    産地:${origin ? origin.name : "-"} ｜ 買取 <strong>${m.unitPrice.toLocaleString()} G</strong>/個（計×${m.totalMult}）
                    ${m.isLocalOrigin && m.material.is_specialty ? ` ・💡${m.bestRegionName}で高値!` : ""}
                  </div>
                </div>
                <div class="btn-group">
                  <button type="button" class="btn btn-mini btn-sell-mat" data-mat-id="${matId}" data-qty="1">1個売</button>
                  ${
                    qty > 1
                      ? `<button type="button" class="btn btn-mini btn-primary btn-sell-mat" data-mat-id="${matId}" data-qty="${qty}">全売(+${totalGold.toLocaleString()}G)</button>`
                      : ""
                  }
                </div>
              </div>
            `;
          })
          .join("")
      : `<p class="hint-text">売却できる素材を所持していません。探索やショップ仕入れで手に入れよう！</p>`;

  const shopItems = getTownShopByRegion(region.id);
  const shopHtml = shopItems
    .map((item) => {
      const status = getTownShopStatus(state, item, region.id);
      const stockText =
        status.remaining !== null ? ` ｜ 残在庫:${status.remaining}` : "";
      return `
        <div class="craft-card">
          <div class="section-header-row">
            <strong>${item.name}</strong>
            <button
              type="button"
              class="btn btn-small btn-primary btn-buy-shop"
              data-shop-id="${item.id}"
              ${status.canBuy ? "" : "disabled"}
            >
              ${item.price.toLocaleString()} G 購入
            </button>
          </div>
          <p class="skill-desc">${item.description}</p>
          <div class="hint-text" style="margin-top:3px;">
            条件:街Lv.${item.requiredTownRank}${stockText}${status.reason ? `（${status.reason}）` : ""}
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <section class="card info-strip">
      <div><strong>交易相場サイクル #${cycle + 1}</strong>（あと ${battlesToNext}戦で相場＆仕入在庫更新）</div>
      <div class="hint-text">各地の特産品は遠く離れた国で売ると最大2.0倍＋交易術・街ランク補正で高騰します！</div>
    </section>

    <section class="card">
      <div class="section-header-row">
        <h2>特産品・素材の売却</h2>
        <span class="hint-text">所持:${ownedEntries.length}種</span>
      </div>
      <div class="market-list">${sellRowsHtml}</div>
    </section>

    <section class="card">
      <div class="section-header-row">
        <h2>${region.town_name} ご当地ショップ</h2>
        <span class="hint-text">特産仕入・秘宝袋</span>
      </div>
      <div class="mastery-list">${shopHtml}</div>
    </section>
  `;
}

/**
 * 街・ギルド画面を描画する
 * @param {HTMLElement} container
 * @param {object} state
 * @param {object} [handlers]
 */
export function renderTownView(container, state, handlers = {}) {
  const region = getRegionById(state.currentRegionId) || REGIONS[0];
  const maxTownRank = TOWN_RANK_CONFIG.maxRank || 10;
  const contrib = state.regionContrib?.[region.id] || { rank: 1, exp: 0 };
  const reqContrib = getRequiredContribExp(contrib.rank);
  const contribPct =
    contrib.rank >= maxTownRank ? 100 : Math.min(100, Math.floor((contrib.exp / reqContrib) * 100));
  const townBonus = getTownRankBonuses(state, region.id);
  const secretReqRank = region.id === "aeterna" ? 8 : 7;
  const nextMilestoneRank = Object.keys(TOWN_RANK_CONFIG.milestoneHints || {})
    .map(Number)
    .sort((a, b) => a - b)
    .find((lv) => lv > contrib.rank);
  const townBonusHtml =
    contrib.rank >= TOWN_RANK_CONFIG.bonusStartRank
      ? `<div class="hint-text" style="margin:4px 0 6px;">🏛 発展ボーナス：獲得G+${townBonus.goldGainPct}% / EXP+${townBonus.expGainPct}% / ドロップ+${townBonus.dropRatePct}% / レア度+${townBonus.rarityUpPct}% / 工房割引-${townBonus.smithDiscountPct}%${
          contrib.rank >= secretReqRank ? " ／ ✨秘境発見条件クリア" : ` ／ 秘境はLv.${secretReqRank}`
        }</div>`
      : `<div class="hint-text" style="margin:4px 0 6px;">🏛 機能解放フェーズ（Lv.6〜微量共通ボーナス／Lv.${secretReqRank}で秘境発見解放）${
          nextMilestoneRank
            ? `<br>次Lv.${nextMilestoneRank}：${TOWN_RANK_CONFIG.milestoneHints[nextMilestoneRank]}`
            : ""
        }</div>`;

  const completedExpCount = getCompletedExpeditionCount(state);
  const tavernUnlocked = isTavernUnlocked(state);
  const subTabs = [
    { id: "guild", label: "📜 ギルド" },
    { id: "forge", label: "🔨 鍛冶" },
    { id: "craft", label: "⚒️ 製作" },
    { id: "market", label: "⚖️ 交易" },
    {
      id: "tavern",
      label: !tavernUnlocked
        ? "🔒 酒場"
        : completedExpCount > 0
          ? `🍻 酒場(${completedExpCount})`
          : "🍻 酒場"
    },
    { id: "caravan", label: "🚐 キャラバン" }
  ];

  const subTabsHtml = subTabs
    .map(
      (t) =>
        `<button type="button" class="town-subtab-btn ${
          activeTownSubTab === t.id ? "active" : ""
        }" data-town-tab="${t.id}">${t.label}</button>`
    )
    .join("");

  let subBodyHtml = "";
  if (activeTownSubTab === "forge") {
    subBodyHtml = renderForgeSubTab(state, region);
  } else if (activeTownSubTab === "craft") {
    subBodyHtml = renderCraftSubTab(state, region);
  } else if (activeTownSubTab === "market") {
    subBodyHtml = renderMarketSubTab(state, region);
  } else if (activeTownSubTab === "tavern") {
    subBodyHtml = renderTavernSubTab(state, region);
  } else if (activeTownSubTab === "caravan") {
    subBodyHtml = renderCaravanSubTab(state);
  } else {
    subBodyHtml = renderGuildSubTab(state, region);
  }

  container.innerHTML = `
    <div class="stack-layout">
      ${lastTownFeedback ? `<div class="feedback-banner">${lastTownFeedback}</div>` : ""}

      <section class="card">
        <div class="section-header-row">
          <div>
            <div class="spot-region-label">${region.name}</div>
            <h2>${region.town_name}</h2>
          </div>
          <span class="badge">街ランク Lv.${contrib.rank} / ${maxTownRank}</span>
        </div>
        <p class="spot-desc">${region.description}</p>
        <div class="bar-wrap bar-compact">
          <div class="bar-label">
            <span>地域貢献度${isRelicActive(state, "key_eternal_crown") ? ` <span class="badge badge-master" style="margin-left:4px;">👑 貢献度×1.5</span>` : ""}</span>
            <span>${contrib.rank >= maxTownRank ? "MAX" : `${contrib.exp} / ${reqContrib}`}</span>
          </div>
          <div class="bar-track bar-track-sm"><div class="bar-fill bar-exp" style="width:${contribPct}%"></div></div>
        </div>
        ${townBonusHtml}
        <div class="town-subtabs">${subTabsHtml}</div>
      </section>

      ${subBodyHtml}
    </div>
  `;

  // サブタブ切替
  for (const btn of container.querySelectorAll(".town-subtab-btn")) {
    btn.addEventListener("click", () => {
      activeTownSubTab = btn.dataset.townTab;
      if (activeTownSubTab !== "forge") {
        pendingReforge = null;
      }
      lastTownFeedback = "";
      renderTownView(container, state, handlers);
    });
  }

  // キャラバン進化・設備強化・稼働スロット切替
  const caravanRankBtn = container.querySelector("#btn-upgrade-caravan-rank");
  if (caravanRankBtn) {
    caravanRankBtn.addEventListener("click", () => {
      if (handlers.onUpgradeCaravanRank) {
        const res = handlers.onUpgradeCaravanRank();
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-upgrade-facility")) {
    btn.addEventListener("click", () => {
      if (handlers.onUpgradeCaravanFacility) {
        const res = handlers.onUpgradeCaravanFacility(btn.dataset.facilityId);
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-toggle-caravan-slot")) {
    btn.addEventListener("click", () => {
      if (handlers.onToggleCaravanSlot) {
        const res = handlers.onToggleCaravanSlot(btn.dataset.facilityId);
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }

  // ギルド依頼＆常設依頼＆発展投資＆噂
  const toggleDoneBtn = container.querySelector("#btn-toggle-done-quests");
  if (toggleDoneBtn) {
    toggleDoneBtn.addEventListener("click", () => {
      doneQuestsExpanded = !doneQuestsExpanded;
      renderTownView(container, state, handlers);
    });
  }
  for (const btn of container.querySelectorAll(".btn-claim-quest")) {
    btn.addEventListener("click", () => {
      if (handlers.onClaimQuest) {
        const res = handlers.onClaimQuest(btn.dataset.questId);
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-claim-repeatable")) {
    btn.addEventListener("click", () => {
      if (handlers.onClaimRepeatableQuest) {
        const res = handlers.onClaimRepeatableQuest(btn.dataset.repId);
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-invest-gold")) {
    btn.addEventListener("click", () => {
      if (handlers.onInvestTownGold) {
        const res = handlers.onInvestTownGold(btn.dataset.tierId);
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-donate-mat")) {
    btn.addEventListener("click", () => {
      if (handlers.onDonateMaterialToTown) {
        const res = handlers.onDonateMaterialToTown(btn.dataset.matId, Number(btn.dataset.qty));
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  const refreshBtn = container.querySelector("#btn-refresh-rumors");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      rumorOffset = (rumorOffset + 1) % BOARD_RUMORS.length;
      renderTownView(container, state, handlers);
    });
  }

  // 鍛冶・工房イベント
  for (const btn of container.querySelectorAll(".btn-toggle-equip-detail")) {
    btn.addEventListener("click", () => {
      if (handlers.onToggleEquipDetail) {
        handlers.onToggleEquipDetail();
      }
    });
  }
  for (const btn of container.querySelectorAll("[data-forge-filter]")) {
    btn.addEventListener("click", () => {
      forgeSourceFilter = btn.dataset.forgeFilter;
      pendingReforge = null;
      renderTownView(container, state, handlers);
    });
  }
  for (const btn of container.querySelectorAll(".forge-target-btn")) {
    btn.addEventListener("click", () => {
      selectedForgeUid = btn.dataset.forgeUid;
      pendingReforge = null;
      renderTownView(container, state, handlers);
    });
  }
  for (const btn of container.querySelectorAll(".btn-enhance")) {
    btn.addEventListener("click", () => {
      if (handlers.onEnhance && selectedForgeUid) {
        const res = handlers.onEnhance(selectedForgeUid, Number(btn.dataset.steps), {});
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  const protectChk = container.querySelector("#chk-protect-stone");
  if (protectChk) {
    protectChk.addEventListener("change", (e) => {
      useProtectStoneState = e.target.checked;
      renderTownView(container, state, handlers);
    });
  }
  for (const btn of container.querySelectorAll(".btn-overtune")) {
    btn.addEventListener("click", () => {
      if (!handlers.onEnhance || !selectedForgeUid) return;
      const ref = findEquipmentRef(state, selectedForgeUid);
      const protectOwned =
        state.inventory?.materials?.[ENHANCE_CONFIG.protectMaterialId] || 0;
      const useProtect = useProtectStoneState && protectOwned >= 1;
      if (!useProtect) {
        const itemName = ref ? formatEquipmentName(ref.item) : "選択中の装備";
        const ok = window.confirm(
          `破損率 ${btn.dataset.breakRate}% で『${itemName}』が破損する可能性があります（破損時はアフィックス欠片へ変化）。\n保護石なしでオーバーチューンを実行しますか？`
        );
        if (!ok) return;
      }
      const res = handlers.onEnhance(selectedForgeUid, 1, { useProtectStone: useProtect });
      if (res?.broken) {
        selectedForgeUid = null;
        pendingReforge = null;
      }
      lastTownFeedback = res?.message || "";
      renderTownView(container, state, handlers);
    });
  }
  for (const btn of container.querySelectorAll(".btn-imprint-shard")) {
    btn.addEventListener("click", () => {
      if (handlers.onImprintShard && selectedForgeUid) {
        const res = handlers.onImprintShard(selectedForgeUid, btn.dataset.affixId);
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-reforge")) {
    btn.addEventListener("click", () => {
      if (handlers.onReforgeRoll && selectedForgeUid) {
        const ref = findEquipmentRef(state, selectedForgeUid);
        const beforeSnap = ref ? JSON.parse(JSON.stringify(ref.item)) : null;
        const res = handlers.onReforgeRoll(selectedForgeUid, btn.dataset.reforgeMode);
        if (res?.ok && res.preview && beforeSnap) {
          pendingReforge = { before: beforeSnap, preview: res.preview };
        }
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  const applyReforgeBtn = container.querySelector("#btn-apply-reforge");
  if (applyReforgeBtn) {
    applyReforgeBtn.addEventListener("click", () => {
      if (handlers.onReforgeApply && pendingReforge?.preview) {
        const res = handlers.onReforgeApply(pendingReforge.preview);
        pendingReforge = null;
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  const discardReforgeBtn = container.querySelector("#btn-discard-reforge");
  if (discardReforgeBtn) {
    discardReforgeBtn.addEventListener("click", () => {
      pendingReforge = null;
      lastTownFeedback = "リフォージ候補を破棄し、元の装備を維持しました。";
      renderTownView(container, state, handlers);
    });
  }

  // ご当地クラフト＆魔導クレスト練成炉
  for (const btn of container.querySelectorAll(".btn-craft-mode")) {
    btn.addEventListener("click", () => {
      activeCraftMode = btn.dataset.craftMode;
      lastTownFeedback = "";
      renderTownView(container, state, handlers);
    });
  }
  const clearAlchemyBtn = container.querySelector("#btn-clear-alchemy-result");
  if (clearAlchemyBtn) {
    clearAlchemyBtn.addEventListener("click", () => {
      lastAlchemyResult = null;
      renderTownView(container, state, handlers);
    });
  }
  for (const btn of container.querySelectorAll(".alchemy-crest-card")) {
    btn.addEventListener("click", () => {
      const uid = btn.dataset.gachaCrestUid;
      if (!uid) return;
      if (selectedGachaCrestUids.includes(uid)) {
        selectedGachaCrestUids = selectedGachaCrestUids.filter((u) => u !== uid);
      } else if (selectedGachaCrestUids.length < 3) {
        selectedGachaCrestUids.push(uid);
      }
      renderTownView(container, state, handlers);
    });
  }
  const clearGachaCrestsBtn = container.querySelector("#btn-clear-gacha-crests");
  if (clearGachaCrestsBtn) {
    clearGachaCrestsBtn.addEventListener("click", () => {
      selectedGachaCrestUids = [];
      renderTownView(container, state, handlers);
    });
  }
  const catalystSelect = container.querySelector("#select-gacha-catalyst");
  if (catalystSelect) {
    catalystSelect.addEventListener("change", () => {
      selectedCatalystMatId = catalystSelect.value || null;
      renderTownView(container, state, handlers);
    });
  }
  const runGachaBtn = container.querySelector("#btn-run-crest-gacha");
  if (runGachaBtn) {
    runGachaBtn.addEventListener("click", () => {
      if (handlers.onCrestGacha) {
        const res = handlers.onCrestGacha(selectedGachaCrestUids, selectedCatalystMatId);
        lastTownFeedback = res?.message || "";
        if (res?.ok && res.item) {
          selectedGachaCrestUids = [];
          lastAlchemyResult = { item: res.item, isFusion: Boolean(res.isFusion) };
        }
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-run-crest-fusion")) {
    btn.addEventListener("click", () => {
      if (handlers.onCrestFusion) {
        const res = handlers.onCrestFusion(btn.dataset.fusionId);
        lastTownFeedback = res?.message || "";
        if (res?.ok && res.item) {
          lastAlchemyResult = { item: res.item, isFusion: true };
        }
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-craft-recipe")) {
    btn.addEventListener("click", () => {
      if (handlers.onCraft) {
        const res = handlers.onCraft(btn.dataset.recipeId);
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }

  // 交易所・ショップ
  for (const btn of container.querySelectorAll(".btn-sell-mat")) {
    btn.addEventListener("click", () => {
      if (handlers.onSellMaterial) {
        const res = handlers.onSellMaterial(btn.dataset.matId, Number(btn.dataset.qty));
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-buy-shop")) {
    btn.addEventListener("click", () => {
      if (handlers.onBuyShopItem) {
        const res = handlers.onBuyShopItem(btn.dataset.shopId);
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }

  // 酒場・遠征イベント
  const scoutNameInput = container.querySelector("#input-scout-name");
  if (scoutNameInput) {
    scoutNameInput.addEventListener("input", (e) => {
      scoutNameDraft = e.target.value;
    });
  }
  const randomNameBtn = container.querySelector("#btn-scout-random-name");
  if (randomNameBtn) {
    randomNameBtn.addEventListener("click", () => {
      scoutNameDraft = pickRandomScoutName(region.id, state);
      renderTownView(container, state, handlers);
    });
  }
  const scoutJobSel = container.querySelector("#select-scout-job");
  if (scoutJobSel) {
    scoutJobSel.addEventListener("change", (e) => {
      scoutJobDraft = e.target.value;
    });
  }
  const scoutRaceSel = container.querySelector("#select-scout-race");
  if (scoutRaceSel) {
    scoutRaceSel.addEventListener("change", (e) => {
      scoutRaceDraft = e.target.value;
      renderTownView(container, state, handlers);
    });
  }
  const randomRaceBtn = container.querySelector("#btn-scout-random-race");
  if (randomRaceBtn) {
    randomRaceBtn.addEventListener("click", () => {
      scoutRaceDraft = pickRandomRace().id;
      renderTownView(container, state, handlers);
    });
  }
  const scoutTraitSel = container.querySelector("#select-scout-trait");
  if (scoutTraitSel) {
    scoutTraitSel.addEventListener("change", (e) => {
      scoutTraitDraft = e.target.value;
      renderTownView(container, state, handlers);
    });
  }
  const randomTraitBtn = container.querySelector("#btn-scout-random-trait");
  if (randomTraitBtn) {
    randomTraitBtn.addEventListener("click", () => {
      scoutTraitDraft = pickRandomScoutTrait().id;
      renderTownView(container, state, handlers);
    });
  }
  const scoutBtn = container.querySelector("#btn-scout-companion");
  if (scoutBtn) {
    scoutBtn.addEventListener("click", () => {
      if (handlers.onScoutCompanion) {
        const res = handlers.onScoutCompanion({
          regionId: region.id,
          name: scoutNameDraft,
          jobId: scoutJobDraft,
          raceId: scoutRaceDraft,
          traitId: scoutTraitDraft
        });
        lastTownFeedback = res?.message || "";
        if (res?.ok) {
          scoutNameDraft = "";
          scoutRaceDraft = "random";
          scoutTraitDraft = "random";
        }
        renderTownView(container, state, handlers);
      }
    });
  }

  const expRegionSel = container.querySelector("#select-exp-region");
  if (expRegionSel) {
    expRegionSel.addEventListener("change", (e) => {
      expRegionDraft = e.target.value;
      const avail = getAvailableExpeditionSpots(state, expRegionDraft);
      expSpotDraft = avail[0]?.id || null;
      renderTownView(container, state, handlers);
    });
  }
  const expSpotSel = container.querySelector("#select-exp-spot");
  if (expSpotSel) {
    expSpotSel.addEventListener("change", (e) => {
      expSpotDraft = e.target.value;
      renderTownView(container, state, handlers);
    });
  }
  for (const btn of container.querySelectorAll(".exp-course-btn")) {
    btn.addEventListener("click", () => {
      expCourseDraft = btn.dataset.courseId;
      renderTownView(container, state, handlers);
    });
  }
  for (const chk of container.querySelectorAll(".exp-member-checkbox")) {
    chk.addEventListener("change", (e) => {
      const mId = e.target.value;
      if (e.target.checked) {
        if (expSelectedMemberIds.size >= PARTY_LIMITS.maxMembersPerExpedition) {
          e.target.checked = false;
          return;
        }
        expSelectedMemberIds.add(mId);
      } else {
        expSelectedMemberIds.delete(mId);
      }
      renderTownView(container, state, handlers);
    });
  }
  const startExpBtn = container.querySelector("#btn-start-expedition");
  if (startExpBtn) {
    startExpBtn.addEventListener("click", () => {
      if (handlers.onStartExpedition) {
        const res = handlers.onStartExpedition({
          regionId: expRegionDraft || region.id,
          spotId: expSpotDraft,
          courseId: expCourseDraft,
          memberIds: Array.from(expSelectedMemberIds)
        });
        lastTownFeedback = res?.message || "";
        if (res?.ok) {
          expSelectedMemberIds.clear();
          lastExpeditionReport = null;
        }
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-claim-expedition")) {
    btn.addEventListener("click", () => {
      if (handlers.onClaimExpedition) {
        const res = handlers.onClaimExpedition(btn.dataset.expId);
        lastTownFeedback = res?.message || "";
        if (res?.ok && res.report) {
          lastExpeditionReport = res.report;
        }
        renderTownView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-cancel-expedition")) {
    btn.addEventListener("click", () => {
      const ok = window.confirm("この遠征隊を途中帰還させますか？（ペナルティはありません）");
      if (!ok) return;
      if (handlers.onCancelExpedition) {
        const res = handlers.onCancelExpedition(btn.dataset.expId);
        lastTownFeedback = res?.message || "";
        renderTownView(container, state, handlers);
      }
    });
  }
  const closeReportBtn = container.querySelector("#btn-close-exp-report");
  if (closeReportBtn) {
    closeReportBtn.addEventListener("click", () => {
      lastExpeditionReport = null;
      renderTownView(container, state, handlers);
    });
  }
}

/**
 * 酒場・遠征ギルドサブタブHTMLを生成する
 * @param {object} state
 * @param {object} region
 * @returns {string}
 */
/**
 * 街サブタブ「🚐 キャラバン」：馬車進化・稼働スロット・全7設備の強化＆切替
 * @param {object} state
 * @returns {string}
 */
function renderCaravanSubTab(state) {
  const status = getCaravanRankStatus(state);
  const rankDef = status.currentRankDef;
  const activeSlots = Array.isArray(state?.caravan?.activeSlots) ? state.caravan.activeSlots : [];
  const totalFacLv = getCaravanFacilityLevelSum(state);
  const bonus = getCaravanBonuses(state);

  const slotPills = [];
  for (let i = 0; i < rankDef.activeSlots; i++) {
    const id = activeSlots[i];
    const fac = id ? getCaravanFacilityById(id) : null;
    if (fac) {
      const lv = getCaravanFacilityLevel(state, fac.id);
      slotPills.push(`<span class="caravan-slot-pill">${fac.icon} ${fac.shortName} Lv.${lv}</span>`);
    } else {
      slotPills.push(`<span class="caravan-slot-pill empty">＋ 空きスロット</span>`);
    }
  }

  const bonusLabelDefs = [
    ["expGainPct", "EXP", "%"],
    ["postBattleHealPct", "連戦回復", "%"],
    ["jobExpPct", "ジョブEXP", "%"],
    ["skillExpBonusPct", "スキルEXP", "%"],
    ["masteryExpBonusPct", "熟練度EXP", "%"],
    ["goldGainPct", "獲得G", "%"],
    ["dropRatePct", "ドロップ", "%"],
    ["rarityUpPct", "レア度", "%"],
    ["smithDiscountPct", "工房割引", "%", "-"],
    ["overtuneBreakCutPct", "OT破損軽減", "%"],
    ["crestDoubleOpPct", "練成OP2枠", "%"],
    ["rareMaterialPct", "レア素材", "%"],
    ["hiddenSpotRatePct", "隠し発見", "%"],
    ["chainContinuePct", "連鎖継続", "%"],
    ["expeditionTimeCutPct", "遠征短縮", "%", "-"],
    ["expeditionRewardPct", "遠征報酬", "%"],
    ["dungeonPotionBonus", "迷宮薬", ""],
    ["tickReductionMs", "間隔", "ms", "-"],
    ["initCtPct", "開幕CT", ""],
    ["statusResistPct", "異常耐性", "%"],
    ["dmgCutPct", "被ダメ軽減", "%"],
    ["healPowerPct", "回復力", "%"],
    ["defeatExpPct", "敗戦EXP", "%"]
  ];
  const bonusChipsHtml = bonusLabelDefs
    .filter(([k]) => (bonus[k] || 0) > 0)
    .map(
      ([k, label, unit, sign = "+"]) =>
        `<span class="chip">${label} ${sign}${bonus[k]}${unit}</span>`
    )
    .join("");

  let nextRankHtml = `<div class="hint-text" style="margin-top:8px;">✨ 最高ランク『${rankDef.name}』に到達済みです！全設備の限界突破（最大Lv.${CARAVAN_FACILITY_MAX_LEVEL}）制覇を目指しましょう。</div>`;
  if (!status.isMaxRank && status.nextRankDef) {
    const condHtml = status.conditions
      .map((c) => {
        const curText = c.type === "gold" ? `${c.current.toLocaleString()}G` : c.current;
        const tgtText = c.type === "gold" ? `${c.target.toLocaleString()}G` : c.target;
        return `<span class="caravan-cost-chip ${c.met ? "met" : "lack"}">${
          c.met ? "✓" : "・"
        } ${c.label} ${curText}/${tgtText}</span>`;
      })
      .join("");
    nextRankHtml = `
      <div class="caravan-cost-row" style="margin-top:8px;">
        <div style="flex:1; min-width:180px;">
          <div class="hint-text" style="margin:0 0 4px;">
            次ランク：<strong>${status.nextRankDef.icon} ${status.nextRankDef.name}</strong>（Rank ${status.nextRankDef.rank}）
          </div>
          <div class="hint-text" style="margin:0 0 5px;">${status.nextRankDef.unlockSummary}</div>
          <div class="caravan-cost-chips">${condHtml}</div>
        </div>
        <button type="button" class="btn btn-small btn-primary" id="btn-upgrade-caravan-rank" ${
          status.canUpgrade ? "" : "disabled"
        }>馬車を進化する</button>
      </div>
    `;
  }

  const facilityCardsHtml = CARAVAN_FACILITIES.map((fac) => {
    const lv = getCaravanFacilityLevel(state, fac.id);
    const isActive = activeSlots.includes(fac.id);
    const isMaxTotal = lv >= CARAVAN_FACILITY_MAX_LEVEL;
    const isLimitBroken = lv > CARAVAN_FACILITY_NORMAL_MAX_LEVEL;
    const isRankCapped = !isMaxTotal && lv >= rankDef.maxFacilityLevel;

    let costRowHtml = "";
    if (isMaxTotal) {
      costRowHtml = `<div class="caravan-cost-row"><span class="badge badge-master">MAX Lv.${CARAVAN_FACILITY_MAX_LEVEL}</span></div>`;
    } else if (isRankCapped) {
      costRowHtml = `<div class="caravan-cost-row"><span class="hint-text">馬車ランク上限（Lv.${rankDef.maxFacilityLevel}）に到達。馬車を進化させると更に強化できます。</span></div>`;
    } else {
      const nextLv = lv + 1;
      const cost = getFacilityUpgradeCost(fac.id, nextLv);
      const haveGold = Number(state.gold) || 0;
      const goldOk = haveGold >= cost.gold;
      const matChips = cost.materials.map((m) => {
        const mDef = getMaterialById(m.id);
        const have = Number(state.inventory?.materials?.[m.id]) || 0;
        const ok = have >= m.count;
        return {
          ok,
          html: `<span class="caravan-cost-chip ${ok ? "met" : "lack"}">${
            mDef ? mDef.name : m.id
          } ${have.toLocaleString()}/${m.count.toLocaleString()}</span>`
        };
      });
      const canBuy = goldOk && matChips.every((c) => c.ok);
      const btnLabel =
        lv === 0
          ? "建設 Lv.1"
          : nextLv > CARAVAN_FACILITY_NORMAL_MAX_LEVEL
            ? `✨限界突破 Lv.${nextLv}`
            : `強化 Lv.${nextLv}`;
      costRowHtml = `
        <div class="caravan-cost-row">
          <div class="caravan-cost-chips">
            <span class="caravan-cost-chip ${goldOk ? "met" : "lack"}">${cost.gold.toLocaleString()} G</span>
            ${matChips.map((c) => c.html).join("")}
          </div>
          <button type="button" class="btn btn-small btn-primary btn-upgrade-facility" data-facility-id="${fac.id}" ${
            canBuy ? "" : "disabled"
          }>${btnLabel}</button>
        </div>
      `;
    }

    const slotBtnHtml =
      lv > 0
        ? `<button type="button" class="btn btn-mini ${
            isActive ? "btn-primary" : ""
          } btn-toggle-caravan-slot" data-facility-id="${fac.id}">${
            isActive ? "稼働中✓" : "稼働セット"
          }</button>`
        : `<span class="badge badge-subtle">未建設</span>`;

    const lvBadgeClass = isLimitBroken
      ? "badge-master"
      : lv > 0
        ? "badge-job-lv"
        : "badge-subtle";

    return `
      <div class="caravan-facility-card ${isActive ? "active" : ""}">
        <div class="caravan-facility-top">
          <div>
            <strong>${fac.icon} ${fac.name}</strong>
            <span class="badge ${lvBadgeClass}">Lv.${lv} / ${rankDef.maxFacilityLevel}</span>
          </div>
          ${slotBtnHtml}
        </div>
        <div class="caravan-facility-effects">
          <div>${fac.description}</div>
          <div>永続：<strong>${fac.passiveSummary}</strong></div>
          <div>稼働：<strong>${fac.activeSummary}</strong></div>
        </div>
        ${costRowHtml}
      </div>
    `;
  }).join("");

  return `
    <section class="card">
      <div class="caravan-rank-hero">
        <div class="caravan-rank-icon">${rankDef.icon}</div>
        <div style="flex:1; min-width:0;">
          <div class="section-header-row" style="margin-bottom:2px;">
            <h3 style="margin:0;">${rankDef.name}</h3>
            <span class="badge badge-master">旅団 Rank ${rankDef.rank} / ${CARAVAN_RANKS.length}</span>
          </div>
          <div class="hint-text" style="margin:0;">${rankDef.description}</div>
          <div class="hint-text" style="margin:2px 0 0;">設備合計 Lv.${totalFacLv} ／ 上限 Lv.${rankDef.maxFacilityLevel} ／ 稼働 ${activeSlots.length}/${rankDef.activeSlots}枠</div>
        </div>
      </div>
      <div class="caravan-slot-bar">${slotPills.join("")}</div>
      ${
        bonusChipsHtml
          ? `<div class="caravan-bonus-summary">${bonusChipsHtml}</div>`
          : `<div class="hint-text" style="margin-top:6px;">設備を強化・稼働すると旅団全体へボーナスが乗ります。</div>`
      }
      ${nextRankHtml}
    </section>

    <section class="card">
      <div class="section-header-row">
        <h3>🚐 キャラバン設備（全7種）</h3>
        <span class="hint-text">永続＋稼働スロット切替型</span>
      </div>
      <div class="caravan-facility-list">${facilityCardsHtml}</div>
    </section>
  `;
}

function renderTavernSubTab(state, region) {
  if (!isTavernUnlocked(state)) {
    const unlockedCount = (state.unlockedRegions || []).length;
    return `
      <section class="card">
        <div class="section-header-row">
          <h2>🔒 酒場・遠征ギルド（未解放）</h2>
          <span class="badge badge-subtle">ザハール到達で解放</span>
        </div>
        <p class="spot-desc" style="margin:6px 0;">
          オリジナル仲間の勧誘と、控えメンバーの遠征（ディスパッチ）は<strong>『砂塵の皇国ザハール』</strong>へ到達すると解放されます。
        </p>
        <div class="hint-text" style="margin:4px 0 8px;">
          旅の拡大ステップ：アルカディア（1人旅）→ ベルーガ（2人旅）→ ギアヘイム（3人旅）→ <strong>ザハール（4人旅＆酒場・遠征解放）</strong>
          （現在到達済み：${unlockedCount}か国）
        </div>
        <div class="chip-wrap">
          <span class="chip">🍻 オリジナル仲間スカウト（全6か国出身）</span>
          <span class="chip">✦ 素質パッシブ選択（全10種）</span>
          <span class="chip">🧭 控え遠征（15 / 30 / 60戦）</span>
        </div>
      </section>
    `;
  }

  const expeditions = state.expeditions || [];
  const idleReserves = getIdleReserveMembers(state);
  const idleIds = new Set(idleReserves.map((m) => m.id));
  for (const id of Array.from(expSelectedMemberIds)) {
    if (!idleIds.has(id)) expSelectedMemberIds.delete(id);
  }

  const unlockedRegionIds = state.unlockedRegions || ["arcadia"];
  if (!expRegionDraft || !unlockedRegionIds.includes(expRegionDraft)) {
    expRegionDraft = unlockedRegionIds.includes(region.id) ? region.id : unlockedRegionIds[0];
  }
  const availSpots = getAvailableExpeditionSpots(state, expRegionDraft);
  if (!expSpotDraft || !availSpots.some((s) => s.id === expSpotDraft)) {
    expSpotDraft = availSpots[0]?.id || null;
  }

  const reportHtml = lastExpeditionReport
    ? `
      <section class="card expedition-report-card">
        <div class="section-header-row">
          <h3>🎁 遠征帰還レポート：${lastExpeditionReport.spotName}</h3>
          <button type="button" class="btn btn-mini" id="btn-close-exp-report">閉じる</button>
        </div>
        <div class="hint-text" style="margin:2px 0 6px;">${lastExpeditionReport.courseName}（${lastExpeditionReport.memberNames.join("・")}）</div>
        <div class="breakdown-list">
          <div class="breakdown-row"><span>ゴールド</span><strong>+${lastExpeditionReport.gainedGold.toLocaleString()} G${lastExpeditionReport.autoSoldGold > 0 ? `（自動売却 +${lastExpeditionReport.autoSoldGold}G）` : ""}</strong></div>
          ${lastExpeditionReport.gainedContrib > 0 ? `<div class="breakdown-row"><span>地域貢献度（${lastExpeditionReport.regionName}）</span><strong>+${lastExpeditionReport.gainedContrib}</strong></div>` : ""}
          <div class="breakdown-row"><span>獲得素材</span><strong>${lastExpeditionReport.materials.join(" / ") || "なし"}</strong></div>
          ${lastExpeditionReport.equips.length > 0 ? `<div class="breakdown-row"><span>発掘装備</span><strong>${lastExpeditionReport.equips.join(" / ")}</strong></div>` : ""}
          ${lastExpeditionReport.bonusItems.length > 0 ? `<div class="breakdown-row"><span>希少副産物</span><strong>${lastExpeditionReport.bonusItems.join(" / ")}</strong></div>` : ""}
          <div class="breakdown-row"><span>成長（各自）</span><strong>EXP +${lastExpeditionReport.expPerMember} / ジョブEXP +${lastExpeditionReport.jobExpPerMember}</strong></div>
        </div>
        <div class="chip-wrap" style="margin-top:6px;">
          ${lastExpeditionReport.memberGrowth
            .map((mg) => {
              const lv = mg.levelUps > 0 ? ` Lv+${mg.levelUps}` : "";
              const mUp = mg.masteriesUp.length > 0 ? ` 熟練[${mg.masteriesUp.join("/")}]↑` : "";
              return `<span class="chip">${mg.name}${lv}${mUp}</span>`;
            })
            .join("")}
        </div>
      </section>
    `
    : "";

  const activeExpHtml =
    expeditions.length > 0
      ? expeditions
          .map((exp) => {
            const spot = getSpotById(exp.spotId);
            const course = getExpeditionCourseById(exp.courseId);
            const expRegion = getRegionById(exp.regionId);
            const names = exp.memberIds
              .map((id) => getAllMembers(state).find((m) => m.id === id)?.name || id)
              .join("・");
            const pct = Math.min(
              100,
              Math.floor(((exp.progressBattles || 0) / Math.max(1, exp.requiredBattles || 1)) * 100)
            );
            return `
              <div class="expedition-card ${exp.completed ? "expedition-completed" : ""}">
                <div class="section-header-row">
                  <strong>${exp.completed ? "🎁" : "🧭"} ${spot ? spot.name : exp.spotId}</strong>
                  <span class="badge ${exp.completed ? "" : "badge-subtle"}">${course.name}</span>
                </div>
                <div class="hint-text" style="margin:2px 0;">${expRegion ? expRegion.name : ""} ／ 隊員：${names}</div>
                <div class="bar-wrap bar-compact" style="margin:5px 0;">
                  <div class="bar-label">
                    <span>${exp.completed ? "帰還完了！" : "進行（メイン戦闘勝利連動）"}</span>
                    <span>${exp.progressBattles} / ${exp.requiredBattles} 戦</span>
                  </div>
                  <div class="bar-track bar-track-sm"><div class="bar-fill ${exp.completed ? "bar-hp" : "bar-ct"}" style="width:${pct}%"></div></div>
                </div>
                <div class="btn-group" style="justify-content:flex-end;">
                  ${
                    exp.completed
                      ? `<button type="button" class="btn btn-small btn-primary btn-claim-expedition" data-exp-id="${exp.id}">🎁 報酬を受け取る</button>`
                      : `<button type="button" class="btn btn-mini btn-cancel-expedition" data-exp-id="${exp.id}">途中帰還</button>`
                  }
                </div>
              </div>
            `;
          })
          .join("")
      : `<p class="hint-text">現在派遣中の遠征隊はありません。</p>`;

  const canLaunchMore = expeditions.length < PARTY_LIMITS.maxExpeditionTeams;
  const expBonuses = getExpeditionMasteryBonuses(state);
  const selectedCourse = getExpeditionCourseById(expCourseDraft);
  const selectedCourseReqBattles = expBonuses.calcRequiredBattles(selectedCourse.requiredBattles);
  const regionOptions = unlockedRegionIds
    .map((rId) => {
      const r = getRegionById(rId);
      return `<option value="${rId}" ${rId === expRegionDraft ? "selected" : ""}>${r ? r.name : rId}</option>`;
    })
    .join("");
  const spotOptions = availSpots
    .map(
      (s) =>
        `<option value="${s.id}" ${s.id === expSpotDraft ? "selected" : ""}>${s.name}（推奨Lv.${s.recommended_lv || 1}）</option>`
    )
    .join("");
  const courseBtns = EXPEDITION_COURSES.map((c) => {
    const req = expBonuses.calcRequiredBattles(c.requiredBattles);
    return `
      <button type="button" class="exp-course-btn ${c.id === expCourseDraft ? "active" : ""}" data-course-id="${c.id}">
        <strong>${c.name}</strong>
        <span class="hint-text">${req}戦${req < c.requiredBattles ? ` <small>(元${c.requiredBattles})</small>` : ""}</span>
      </button>
    `;
  }).join("");

  const memberChecklistHtml =
    idleReserves.length > 0
      ? `
        <div class="expedition-member-grid">
          ${idleReserves
            .map((char) => {
              const j = getJobById(char.jobId);
              const jLv = char.jobLevels?.[char.jobId]?.level || 1;
              const checked = expSelectedMemberIds.has(char.id);
              const maxReached = !checked && expSelectedMemberIds.size >= PARTY_LIMITS.maxMembersPerExpedition;
              return `
                <label class="exp-member-tile ${checked ? "selected" : ""} ${maxReached ? "disabled" : ""}">
                  <input type="checkbox" class="exp-member-checkbox" value="${char.id}" ${checked ? "checked" : ""} ${maxReached ? "disabled" : ""} />
                  <span>
                    <strong>${char.name}</strong> <span class="char-lv-inline">Lv.${char.level}</span>
                    <span class="hint-text" style="display:block;margin:0;">${j ? j.name : ""} <span class="job-lv-inline">JLv.${jLv}</span></span>
                  </span>
                </label>
              `;
            })
            .join("")}
        </div>
      `
      : `<p class="hint-text">待機中の控えメンバーがいません。下の「酒場」で仲間を勧誘するか、「パーティ」タブでメンバーを控えへ回してください。</p>`;

  const selectedSpotObj = availSpots.find((s) => s.id === expSpotDraft);
  const canSubmitExp =
    canLaunchMore &&
    Boolean(selectedSpotObj) &&
    expSelectedMemberIds.size > 0 &&
    expSelectedMemberIds.size <= PARTY_LIMITS.maxMembersPerExpedition;

  const dispatchFormHtml = canLaunchMore
    ? `
      <div class="expedition-form">
        <div class="tavern-form-row">
          <label class="filter-label"><span>派遣先の国</span>
            <select id="select-exp-region" class="strategy-select">${regionOptions}</select>
          </label>
          <label class="filter-label"><span>狩場</span>
            <select id="select-exp-spot" class="strategy-select">${spotOptions}</select>
          </label>
        </div>
        <div class="exp-course-grid">${courseBtns}</div>
        <div class="hint-text" style="margin:2px 0 6px;">${selectedCourse.description}（報酬倍率×${selectedCourse.rewardMult} / 貢献度+${selectedCourse.contribGain}〜 / 装備発掘${Math.round(selectedCourse.equipChance * 100)}%${selectedCourse.protectStoneChance > 0 ? ` / 保護石${Math.round(selectedCourse.protectStoneChance * 100)}%` : ""}）</div>
        ${
          expBonuses.timeCutPct > 0 || expBonuses.rewardBonusPct > 0
            ? `<div class="mastery-shared-banner" style="margin:4px 0 6px;">🌐 共有熟練度補正：${[
                expBonuses.timeCutPct > 0 ? `必要戦数 -${expBonuses.timeCutPct}%（踏破学）` : "",
                expBonuses.rewardBonusPct > 0 ? `遠征G/素材 +${expBonuses.rewardBonusPct}%（交易術）` : ""
              ]
                .filter(Boolean)
                .join(" / ")}</div>`
            : ""
        }
        <div class="reserve-section-label">隊員を選択（${expSelectedMemberIds.size} / ${PARTY_LIMITS.maxMembersPerExpedition}人）</div>
        ${memberChecklistHtml}
        <button type="button" class="btn btn-primary" id="btn-start-expedition" style="width:100%;margin-top:8px;" ${canSubmitExp ? "" : "disabled"}>
          🧭 遠征へ出発する（${selectedCourseReqBattles}戦）
        </button>
      </div>
    `
    : `<p class="hint-text">遠征隊は最大 ${PARTY_LIMITS.maxExpeditionTeams} 隊まで同時に派遣できます。帰還を待ってから次を出発させてください。</p>`;

  // 酒場スカウトセクション
  const originProfile = getScoutOriginProfile(region.id);
  const totalMembers = getAllMembers(state).length;
  const maxTotalMembers = PARTY_LIMITS.maxActiveParty + PARTY_LIMITS.maxReserveParty;
  const heroLv = state.party?.[0]?.level || 1;
  const expectedJoinLv = Math.max(1, Math.ceil(heroLv * 0.75));
  const masteryChips = Object.entries(originProfile.masteries || {})
    .map(([mId, rank]) => {
      const m = getMasteryById(mId);
      return `<span class="chip">${m ? m.name : mId} R.${rank}</span>`;
    })
    .join("");
  const jobOptions = Object.keys(SCOUT_JOB_STARTERS)
    .map((jId) => {
      const j = getJobById(jId);
      return `<option value="${jId}" ${jId === scoutJobDraft ? "selected" : ""}>${j ? j.name : jId}（${j ? j.role : ""}）</option>`;
    })
    .join("");
  const raceOptions = [
    `<option value="random" ${scoutRaceDraft === "random" ? "selected" : ""}>🎲 種族おまかせ（全${RACES.length}種ランダム）</option>`,
    ...RACES.map(
      (r) =>
        `<option value="${r.id}" ${r.id === scoutRaceDraft ? "selected" : ""}>${r.icon} ${r.name}（${r.summary}）</option>`
    )
  ].join("");
  const previewRace =
    scoutRaceDraft && scoutRaceDraft !== "random" ? getRaceById(scoutRaceDraft) : null;
  const racePreviewHtml = previewRace
    ? `<div class="race-skills-card" style="margin-top:0;">
        <div class="hint-text" style="margin:0 0 3px;"><strong>${previewRace.icon} ${previewRace.name}</strong>：${previewRace.summary}</div>
        <div class="race-skills-list">
          ${(previewRace.skills || [])
            .map(
              (rs) =>
                `<div class="race-skill-row"><span class="race-skill-lv">Lv.${rs.unlockLevel}</span><span class="race-skill-body"><strong>${rs.name}</strong>：${rs.description}</span></div>`
            )
            .join("")}
        </div>
      </div>`
    : `<div class="hint-text" style="margin:0;">※ 勧誘時に全${RACES.length}種族（人間・エルフ・ドワーフ・機人・獣人・竜人・星民）からランダム決定されます。</div>`;
  const traitOptions = [
    `<option value="random" ${scoutTraitDraft === "random" ? "selected" : ""}>🎲 ランダム（おまかせ）</option>`,
    ...SCOUT_TRAIT_PASSIVES.map(
      (t) =>
        `<option value="${t.id}" ${t.id === scoutTraitDraft ? "selected" : ""}>${t.name}（${t.description}）</option>`
    )
  ].join("");
  const previewTrait =
    scoutTraitDraft && scoutTraitDraft !== "random" ? getInnatePassiveById(scoutTraitDraft) : null;
  const traitPreviewHtml = previewTrait
    ? `<div class="innate-passive-banner" style="margin-top:0;">✦ 素質パッシブ【${previewTrait.name}】：${previewTrait.description}</div>`
    : `<div class="hint-text" style="margin:0;">※ 勧誘時に全10種の素質パッシブからランダムで1つ付与されます（🎲ボタンで事前に引くことも可能）。</div>`;
  const canScout = totalMembers < maxTotalMembers && (state.gold || 0) >= originProfile.hireCost;
  const escapedDraft = scoutNameDraft.replace(/"/g, "&quot;");

  return `
    ${reportHtml}
    <section class="card">
      <div class="section-header-row">
        <h2>🧭 遠征ギルド（ディスパッチ）</h2>
        <span class="badge">${expeditions.length} / ${PARTY_LIMITS.maxExpeditionTeams} 隊</span>
      </div>
      <p class="hint-text" style="margin:2px 0 8px;">控えメンバーを訪問済みの狩場へ派遣。メインパーティの戦闘勝利回数に応じて帰還します。</p>
      <div class="inv-list" style="margin-bottom:10px;">${activeExpHtml}</div>
      ${dispatchFormHtml}
    </section>

    <section class="card">
      <div class="section-header-row">
        <h2>🍻 酒場・仲間スカウト</h2>
        <span class="badge">総人数 ${totalMembers} / ${maxTotalMembers}</span>
      </div>
      <p class="spot-desc" style="margin:4px 0;"><strong>${originProfile.label}</strong> — ${originProfile.description}</p>
      <div class="chip-wrap" style="margin-bottom:6px;">
        <span class="chip">加入目安 Lv.${expectedJoinLv}</span>
        ${masteryChips}
      </div>
      <div class="tavern-scout-form">
        <div class="tavern-form-row">
          <input type="text" id="input-scout-name" class="tavern-text-input" maxlength="10" placeholder="名前（空欄でランダム）" value="${escapedDraft}" />
          <button type="button" class="btn btn-small" id="btn-scout-random-name">🎲 名前</button>
        </div>
        <select id="select-scout-job" class="strategy-select" style="width:100%;">${jobOptions}</select>
        <div class="tavern-form-row">
          <select id="select-scout-race" class="strategy-select" style="flex:1 1 180px;">${raceOptions}</select>
          <button type="button" class="btn btn-small" id="btn-scout-random-race">🎲 種族</button>
        </div>
        ${racePreviewHtml}
        <div class="tavern-form-row">
          <select id="select-scout-trait" class="strategy-select" style="flex:1 1 180px;">${traitOptions}</select>
          <button type="button" class="btn btn-small" id="btn-scout-random-trait">🎲 素質</button>
        </div>
        ${traitPreviewHtml}
        <button type="button" class="btn btn-primary" id="btn-scout-companion" style="width:100%;" ${canScout ? "" : "disabled"}>
          🍻 仲間を勧誘する（${originProfile.hireCost.toLocaleString()} G）
        </button>
        ${
          totalMembers >= maxTotalMembers
            ? `<div class="hint-text">仲間枠がいっぱいです。控えのオリジナル仲間とお別れして枠を空けられます。</div>`
            : (state.gold || 0) < originProfile.hireCost
              ? `<div class="hint-text">ゴールドが不足しています（あと ${(originProfile.hireCost - (state.gold || 0)).toLocaleString()} G）。</div>`
              : ""
        }
      </div>
    </section>
  `;
}

/**
 * スポットの出現敵から狙い目傾向・固有レアドロップ図鑑HTMLを生成する
 * @param {object} spot
 * @param {object} state
 * @returns {string}
 */
function buildSpotDropHintHtml(spot, state) {
  const enemyIds = [...(spot.enemy_pool || []).map((e) => e.enemy_id)];
  if (spot.boss_id) enemyIds.push(spot.boss_id);
  if (Array.isArray(spot.boss_escorts)) enemyIds.push(...spot.boss_escorts);

  const prefLabels = new Set();
  const uniqueMap = new Map();
  for (const eid of enemyIds) {
    const enemy = getEnemyById(eid);
    if (!enemy) continue;
    if (enemy.preferred_drops?.label) {
      prefLabels.add(enemy.preferred_drops.label);
    }
    for (const u of enemy.unique_drops || []) {
      if (!u.item_id) continue;
      const minD = Number(u.min_depth) || 0;
      const prev = uniqueMap.get(u.item_id);
      if (prev === undefined || minD < prev) {
        uniqueMap.set(u.item_id, minD);
      }
    }
  }

  const maxUnlockedDepth = supportsSecretDepth(spot)
    ? state.settings?.debugMode
      ? SECRET_DEPTH_CONFIG.maxDepth
      : getSecretRealmDepthState(state, spot.id).maxUnlocked
    : 0;
  const discovered = new Set(state.discoveredUniqueDrops || []);
  const prefHtml =
    prefLabels.size > 0
      ? `<div class="map-drop-hints">🎯 狙い目：${Array.from(prefLabels).join(" / ")}</div>`
      : "";

  const uniqueChips = Array.from(uniqueMap.entries())
    .sort((a, b) => a[1] - b[1])
    .map(([itemId, minDepth]) => {
      const found = discovered.has(itemId);
      const itemDef = found ? getItemById(itemId) : null;
      const lockedByDepth = supportsSecretDepth(spot) && minDepth > maxUnlockedDepth;
      const depthTag = minDepth > 0 ? `[深${minDepth}〜] ` : "";
      const label = found && itemDef ? `★ ${depthTag}${itemDef.name} ✓` : `★ ${depthTag}？？？`;
      return `<span class="map-unique-chip ${found ? "map-unique-found" : ""} ${lockedByDepth ? "map-unique-locked" : ""}">${label}</span>`;
    })
    .join("");
  const uniqueHtml = uniqueChips ? `<div class="map-unique-list">${uniqueChips}</div>` : "";

  return `${prefHtml}${uniqueHtml}`;
}

/**
 * ワールドマップ画面を描画する（3階層ツリー表示・狩場移動・ダンジョン/関所突入）
 * @param {HTMLElement} container
 * @param {object} state
 * @param {object} [handlers]
 */
export function renderWorldMapView(container, state, handlers = {}) {
  const unlockedRegions = state.unlockedRegions || ["arcadia"];
  const clearedDungeons = state.clearedDungeons || [];
  const newSpots = state.newUnlockedSpots || [];

  const regionBlocks = REGIONS.map((region) => {
    const isRegionUnlocked =
      region.unlocked_by_default || unlockedRegions.includes(region.id);

    if (!isRegionUnlocked) {
      return `
        <section class="card map-locked">
          <div class="section-header-row">
            <h2>🔒 ${region.name}</h2>
            <span class="badge badge-paused">未解放</span>
          </div>
          <p class="spot-desc">${region.unlock_hint || "関所を突破すると移動できるようになります。"}</p>
        </section>
      `;
    }

    const spotRows = region.spots
      .map((spot) => {
        const isUnlocked =
          spot.unlocked_by_default || (state.unlockedSpots || []).includes(spot.id);
        const isCurrent = state.currentSpotId === spot.id;
        const isCleared = clearedDungeons.includes(spot.id);
        const isNew = newSpots.includes(spot.id);

        if (!isUnlocked) {
          if (spot.is_secret_realm) {
            const rRank = state.regionContrib?.[region.id]?.rank || 1;
            const reqR = spot.required_town_rank || 7;
            const ready = rRank >= reqR;
            return `
              <div class="map-spot map-locked">
                <span>${
                  ready
                    ? `✨ ？？？［未発見の秘境（${spot.type === "field" ? "自動周回" : "手動探索"}・超低確率）］`
                    : `🔒 ？？？［秘境：街ランク Lv.${reqR} 以上で発見可能］`
                }</span>
                <span class="badge badge-subtle">${ready ? "探索可" : `街Lv.${reqR}`}</span>
              </div>
            `;
          }
          return `
            <div class="map-spot map-locked">
              <span>？？？［未発見の${spot.type === "hidden_dungeon" ? "隠しダンジョン" : "スポット"}］</span>
              <span class="badge badge-subtle">未発見</span>
            </div>
          `;
        }

        const typeLabel =
          spot.type === "field"
            ? spot.is_secret_realm
              ? "秘境（自動周回狩場）"
              : "自動周回狩場"
            : spot.type === "hidden_dungeon"
            ? `${spot.is_secret_realm ? "秘境ダンジョン" : "隠しダンジョン"}（${spot.steps || 5}層）`
            : `国境関所（${spot.steps || 4}層）`;

        let actionHtml = `<span class="badge badge-subtle">解放済</span>`;
        if (spot.type === "field") {
          actionHtml = isCurrent
            ? `<span class="badge">周回中</span>`
            : `<button type="button" class="btn btn-small btn-primary btn-move-spot" data-region-id="${region.id}" data-spot-id="${spot.id}">ここへ移動</button>`;
        } else {
          actionHtml = `
            <div class="btn-group">
              ${isCleared ? `<span class="badge badge-subtle">踏破済</span>` : ""}
              <button type="button" class="btn btn-small btn-recommend btn-enter-dungeon" data-region-id="${region.id}" data-spot-id="${spot.id}">挑む</button>
            </div>
          `;
        }

        const dropHintHtml = buildSpotDropHintHtml(spot, state);
        let depthSelectorHtml = "";
        let effRecLv = spot.recommended_lv;
        if (spot.is_secret_realm) {
          const dState = getSecretRealmDepthState(state, spot.id);
          const dm = getSecretDepthMultipliers(dState.selected);
          effRecLv = spot.recommended_lv + dm.levelAdd;
          const maxD = SECRET_DEPTH_CONFIG.maxDepth || 5;
          const limit = state.settings?.debugMode ? maxD : dState.maxUnlocked;
          const btns = [];
          for (let d = 0; d <= maxD; d++) {
            const unlocked = d <= limit;
            const active = d === dState.selected;
            const cleared = d >= 1 && dState.clearedDepths.includes(d);
            btns.push(
              `<button type="button" class="secret-depth-chip btn-secret-depth ${active ? "active" : ""} ${cleared ? "cleared" : ""}" data-spot-id="${spot.id}" data-depth="${d}" ${unlocked ? "" : "disabled"}>${unlocked ? (cleared ? `深${d}★` : `深${d}`) : `🔒${d}`}</button>`
            );
          }
          const reqWins = SECRET_DEPTH_CONFIG.fieldWinsPerDepth || 25;
          const progNote =
            spot.type === "field"
              ? dState.maxUnlocked < maxD || !dState.clearedDepths.includes(maxD)
                ? ` ｜ 次深度/制覇まで ${dState.fieldWins}/${reqWins}勝（深${dState.maxUnlocked}）`
                : " ｜ 全深度制覇済！"
              : ` ｜ 解放済 最大深度 ${dState.maxUnlocked}/${maxD}`;
          depthSelectorHtml = `
            <div class="secret-depth-box">
              <div class="hint-text" style="margin:0 0 4px;">✨ 覚醒深度：<strong>深度 ${dState.selected}</strong>（レア+${dm.rarityBonusAdd}% / ドロップ+${dm.dropRatePctAdd}% / 装備ステ+${dm.equipStatBonusPct}%）${progNote}</div>
              <div class="secret-depth-chips">${btns.join("")}</div>
            </div>
          `;
        }

        return `
          <div class="map-spot ${isCurrent ? "map-current" : ""}">
            <div style="flex:1; min-width:0;">
              <strong>${spot.name}</strong>
              ${spot.is_secret_realm ? `<span class="badge badge-unique">✨秘境</span>` : ""}
              ${isNew ? `<span class="badge badge-new">NEW!</span>` : ""}
              <div class="hint-text">${typeLabel}（推奨 Lv.${effRecLv}）</div>
              ${depthSelectorHtml}
              ${dropHintHtml}
            </div>
            ${actionHtml}
          </div>
        `;
      })
      .join("");

    const isStayingRegion = state.currentRegionId === region.id;
    const isExpanded = mapExpandedState.has(region.id)
      ? mapExpandedState.get(region.id)
      : isStayingRegion;

    const totalSpots = (region.spots || []).length;
    const unlockedCount = (region.spots || []).filter(
      (s) => s.unlocked_by_default || (state.unlockedSpots || []).includes(s.id)
    ).length;
    const hasNewInRegion = (region.spots || []).some((s) => newSpots.includes(s.id));

    return `
      <section class="card">
        <button
          type="button"
          class="map-region-toggle"
          data-region-toggle="${region.id}"
          aria-expanded="${isExpanded}"
        >
          <div class="map-region-title-wrap">
            <h2>${region.name}</h2>
            <span class="hint-text">拠点：${region.town_name}</span>
          </div>
          <div class="map-region-meta">
            ${isStayingRegion ? `<span class="badge">滞在中</span>` : ""}
            ${hasNewInRegion ? `<span class="badge badge-new">NEW!</span>` : ""}
            <span class="badge badge-subtle">発見 ${unlockedCount}/${totalSpots}</span>
            <span class="map-caret">${isExpanded ? "▴" : "▾"}</span>
          </div>
        </button>
        <div class="map-tree" ${isExpanded ? "" : "hidden"}>
          <div class="map-spot">
            <div>
              <strong>${region.town_name}</strong>
              <div class="hint-text">拠点都市（ギルド・工房・交易所）</div>
            </div>
            <span class="badge badge-subtle">${isStayingRegion ? "滞在国" : "解放済"}</span>
          </div>
          ${spotRows}
        </div>
      </section>
    `;
  }).join("");

  const enemyKills = state.records?.enemyKills || {};
  const seenMonsters = ENEMIES.filter((e) => (Number(enemyKills[e.id]) || 0) > 0).length;
  const uniqueList = BASE_ITEMS.filter((i) => i.unique_drop);
  const discoveredUniques = new Set(state.discoveredUniqueDrops || []);
  const gotUniques = uniqueList.filter((i) => discoveredUniques.has(i.id)).length;

  const babelUnlocked = isBabelTowerUnlocked(state);
  const babelState = getBabelTowerState(state);
  const babelCheckpoints = getBabelCheckpoints(babelState.bestFloor);
  const babelNextMs = getNextBabelMilestone(babelState.claimedMilestones);
  const babelCardHtml = babelUnlocked
    ? `
      <section class="card babel-map-card">
        <div class="section-header-row">
          <div>
            <strong>🗼 バベルの塔</strong>
            <span class="badge badge-unique">無限試練</span>
          </div>
          <span class="badge badge-master">最高 ${babelState.bestFloor} F</span>
        </div>
        <div class="hint-text" style="margin:4px 0 6px;">
          HP/MP引き継ぎ連戦・5Fごとに全回復＆チェックポイント解放！${
            babelNextMs ? `<br>次の初到達報酬（${babelNextMs.floor}F）：${babelNextMs.label}` : "<br>全マイルストーン報酬達成済！"
          }
        </div>
        <div class="babel-enter-row">
          <select id="select-babel-start-floor" class="strategy-select" aria-label="開始階層">
            ${babelCheckpoints
              .map(
                (f, idx) =>
                  `<option value="${f}" ${idx === babelCheckpoints.length - 1 ? "selected" : ""}>${f}F から挑戦</option>`
              )
              .join("")}
          </select>
          <button type="button" class="btn btn-small btn-recommend" id="btn-enter-babel">🗼 挑む</button>
        </div>
      </section>
    `
    : `
      <section class="card map-locked">
        <div class="section-header-row">
          <strong>🔒 バベルの塔（無限試練）</strong>
          <span class="badge badge-paused">未解放</span>
        </div>
        <div class="hint-text" style="margin:4px 0 0;">エテルナ最奥『星環の玉座』を踏破すると挑戦が解放されます。</div>
      </section>
    `;

  const caravanRank = state?.caravan?.rank || 1;
  const caravanRankDef = getCaravanRankDef(caravanRank);
  const caravanSpotRows = CARAVAN_SPECIAL_SPOTS.map((spot) => {
    const unlocked = isCaravanSpotUnlocked(state, spot);
    const reqDef = getCaravanRankDef(spot.required_caravan_rank || 1);
    const isCurrent = state.currentSpotId === spot.id;
    const isCleared = clearedDungeons.includes(spot.id);
    if (!unlocked) {
      return `
        <div class="map-spot map-locked">
          <div style="flex:1; min-width:0;">
            <strong>🔒 ${spot.name}</strong>
            <span class="badge badge-subtle">${spot.route_tag || "特別航路"}</span>
            <div class="hint-text">旅団 Rank ${reqDef.rank}『${reqDef.icon}${reqDef.name}』で解放（推奨 Lv.${spot.recommended_lv}）</div>
          </div>
          <span class="badge badge-paused">Rank ${reqDef.rank}</span>
        </div>
      `;
    }
    const typeLabel =
      spot.type === "field"
        ? `特別航路（自動周回）`
        : `特別航路ダンジョン（${spot.steps || 5}層）`;
    const actionHtml =
      spot.type === "field"
        ? isCurrent
          ? `<span class="badge">周回中</span>`
          : `<button type="button" class="btn btn-small btn-primary btn-move-spot" data-region-id="${CARAVAN_ROUTE_REGION.id}" data-spot-id="${spot.id}">ここへ移動</button>`
        : `
          <div class="btn-group">
            ${isCleared ? `<span class="badge badge-subtle">踏破済</span>` : ""}
            <button type="button" class="btn btn-small btn-recommend btn-enter-dungeon" data-region-id="${CARAVAN_ROUTE_REGION.id}" data-spot-id="${spot.id}">挑む</button>
          </div>
        `;
    const dropHintHtml = buildSpotDropHintHtml(spot, state);
    let depthSelectorHtml = "";
    let effRecLv = spot.recommended_lv;
    if (supportsSecretDepth(spot)) {
      const dState = getSecretRealmDepthState(state, spot.id);
      const dm = getSecretDepthMultipliers(dState.selected);
      effRecLv = spot.recommended_lv + dm.levelAdd;
      const maxD = SECRET_DEPTH_CONFIG.maxDepth || 5;
      const limit = state.settings?.debugMode ? maxD : dState.maxUnlocked;
      const btns = [];
      for (let d = 0; d <= maxD; d++) {
        const dUnlocked = d <= limit;
        const dActive = d === dState.selected;
        const dCleared = d >= 1 && dState.clearedDepths.includes(d);
        btns.push(
          `<button type="button" class="secret-depth-chip btn-secret-depth ${dActive ? "active" : ""} ${dCleared ? "cleared" : ""}" data-spot-id="${spot.id}" data-depth="${d}" ${dUnlocked ? "" : "disabled"}>${dUnlocked ? (dCleared ? `深${d}★` : `深${d}`) : `🔒${d}`}</button>`
        );
      }
      const reqWins = SECRET_DEPTH_CONFIG.fieldWinsPerDepth || 25;
      const progNote =
        spot.type === "field"
          ? dState.maxUnlocked < maxD || !dState.clearedDepths.includes(maxD)
            ? ` ｜ 次深度/制覇まで ${dState.fieldWins}/${reqWins}勝（深${dState.maxUnlocked}）`
            : " ｜ 全深度制覇済！"
          : ` ｜ 解放済 最大深度 ${dState.maxUnlocked}/${maxD}`;
      depthSelectorHtml = `
        <div class="secret-depth-box">
          <div class="hint-text" style="margin:0 0 4px;">✨ 覚醒深度：<strong>深度 ${dState.selected}</strong>（レア+${dm.rarityBonusAdd}% / ドロップ+${dm.dropRatePctAdd}% / 装備ステ+${dm.equipStatBonusPct}%）${progNote}</div>
          <div class="secret-depth-chips">${btns.join("")}</div>
        </div>
      `;
    }
    return `
      <div class="map-spot ${isCurrent ? "map-current" : ""}">
        <div style="flex:1; min-width:0;">
          <strong>${spot.name}</strong>
          <span class="badge badge-unique">${spot.route_tag || "特別航路"}</span>
          <div class="hint-text">${typeLabel}（推奨 Lv.${effRecLv}）</div>
          <div class="hint-text" style="margin-top:2px;">${spot.description}</div>
          ${depthSelectorHtml}
          ${dropHintHtml}
        </div>
        ${actionHtml}
      </div>
    `;
  }).join("");
  const caravanExpanded = mapExpandedState.has("caravan_routes")
    ? mapExpandedState.get("caravan_routes")
    : caravanRank >= 2;
  const caravanRouteBlock = `
    <section class="card caravan-route-card">
      <button
        type="button"
        class="map-region-toggle"
        data-region-toggle="caravan_routes"
        aria-expanded="${String(caravanExpanded)}"
      >
        <div class="map-region-toggle-left">
          <strong>⛵ キャラバン特別航路</strong>
          <span class="badge badge-subtle">${caravanRankDef.icon} Rank ${caravanRank}</span>
        </div>
        <div class="map-region-toggle-right">
          <span class="map-caret">${caravanExpanded ? "▾" : "▸"}</span>
        </div>
      </button>
      ${
        caravanExpanded
          ? `<div class="hint-text" style="margin:6px 0;">街・ギルド ＞『🚐 キャラバン』で馬車を進化させると解放されます。</div><div class="map-spots">${caravanSpotRows}</div>`
          : ""
      }
    </section>
  `;

  container.innerHTML = `
    <div class="stack-layout">
      <section class="card info-strip">
        <div>現在の階層構造：<strong>世界 ＞ リージョン ＞ スポット</strong></div>
        <div class="hint-text">国名をタップして開閉できます。隠しダンジョンを発見し、関所ボスを倒して新たな国を解放しよう！</div>
      </section>
      <section class="card enc-shortcut-card">
        <div>
          <strong>📖 総合図鑑・冒険記録帳</strong>
          <div class="hint-text" style="margin:2px 0 0;">魔物遭遇 ${seenMonsters}/${ENEMIES.length} ／ 固有収集 ${gotUniques}/${uniqueList.length}</div>
        </div>
        <button type="button" class="btn btn-small btn-primary" id="btn-map-open-encyclopedia">開く</button>
      </section>
      ${babelCardHtml}
      ${caravanRouteBlock}
      ${regionBlocks}
    </div>
  `;

  const openEncBtn = container.querySelector("#btn-map-open-encyclopedia");
  if (openEncBtn) {
    openEncBtn.addEventListener("click", () => {
      handlers.onOpenEncyclopedia?.();
    });
  }

  for (const toggleBtn of container.querySelectorAll(".map-region-toggle")) {
    toggleBtn.addEventListener("click", () => {
      const rId = toggleBtn.dataset.regionToggle;
      const cur = mapExpandedState.has(rId)
        ? mapExpandedState.get(rId)
        : state.currentRegionId === rId;
      mapExpandedState.set(rId, !cur);
      renderWorldMapView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".btn-move-spot")) {
    btn.addEventListener("click", () => {
      handlers.onMoveSpot?.(btn.dataset.regionId, btn.dataset.spotId);
    });
  }

  for (const btn of container.querySelectorAll(".btn-enter-dungeon")) {
    btn.addEventListener("click", () => {
      handlers.onEnterDungeon?.(btn.dataset.regionId, btn.dataset.spotId);
    });
  }

  for (const btn of container.querySelectorAll(".btn-secret-depth")) {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      handlers.onSetSecretDepth?.(btn.dataset.spotId, Number(btn.dataset.depth));
    });
  }

  const enterBabelBtn = container.querySelector("#btn-enter-babel");
  if (enterBabelBtn) {
    enterBabelBtn.addEventListener("click", () => {
      const sel = container.querySelector("#select-babel-start-floor");
      const startFloor = sel ? Number(sel.value) || 1 : 1;
      handlers.onEnterBabel?.(startFloor);
    });
  }
}
