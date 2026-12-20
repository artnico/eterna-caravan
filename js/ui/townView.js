/**
 * 街・ギルドタブ ＆ ワールドマップタブのUIビュー
 */

import {
  REGIONS,
  GUILD_QUESTS,
  BOARD_RUMORS,
  getRegionById,
  getCompanionById
} from "../../data/regions.js";
import { getEnemyById } from "../../data/enemies.js";
import {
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
  ENHANCE_CONFIG,
  SHARD_IMPRINT_CONFIG,
  getCraftRecipesByRegion,
  getTownShopByRegion
} from "../../data/town.js";
import {
  getRequiredContribExp,
  getTownRankBonuses,
  getQuestProgress
} from "../engine/questEngine.js";
import {
  findEquipmentRef,
  getPartySmithingBonuses,
  getMultiEnhancePlan,
  getReforgeCost,
  getShardImprintInfo,
  getCraftRecipeStatus,
  getTradeCycle,
  getTradeCycleSize,
  getMaterialMarketInfo,
  getTownShopStatus
} from "../engine/townEngine.js";
import { renderEquipStatsBlock, formatEquipElementBadge } from "./partyView.js";

let rumorOffset = 0;
let lastTownFeedback = "";
let activeTownSubTab = "guild"; // guild | forge | craft | market
let forgeSourceFilter = "equipped"; // equipped | inventory
let selectedForgeUid = null;
let pendingReforge = null; // { before: object, preview: object }
let useProtectStoneState = false;
const mapExpandedState = new Map();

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
  for (const char of state.party || []) {
    for (const slot of EQUIP_SLOTS) {
      const item = char.equipment?.[slot.id];
      if (!item) continue;
      equipped.push({
        item,
        label: `${char.name}・${slot.label.replace("メイン武器", "武器").replace("サブ武器 / 盾", "盾・副").replace("クレスト（紋章）", "クレスト")}`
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

  const visibleRumors = [];
  for (let i = 0; i < Math.min(4, BOARD_RUMORS.length); i++) {
    visibleRumors.push(BOARD_RUMORS[(rumorOffset + i) % BOARD_RUMORS.length]);
  }
  const rumorListHtml = visibleRumors
    .map((text) => `<li class="rumor-item">${text}</li>`)
    .join("");

  return `
    <section class="card">
      <div class="section-header-row">
        <h2>冒険者ギルド依頼</h2>
        <span class="hint-text">街ランク上昇・仲間加入</span>
      </div>
      <div class="mastery-list">${questsHtml}</div>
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
                  <span>
                    ${formatEquipElementBadge(item)}
                    ${item.isUniqueDrop ? `<span class="badge badge-unique">★固有</span>` : ""}
                    <span class="badge badge-subtle">${label}</span>
                  </span>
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
        <div class="section-header-row">
          <span class="equip-item-name rarity-${item.rarity}">[${rMeta.label}] ${formatEquipmentName(item)}</span>
          <span class="btn-group">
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
function renderCraftSubTab(state, region) {
  const recipes = getCraftRecipesByRegion(region.id);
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
                  return Array.isArray(val)
                    ? `${formatModifierLabelValue(k, val[0]).replace(/\+\d+%?/, "")} +${val[0]}〜${val[1]}${k === "mp_regen_flat" ? "" : "%"}`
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
          contrib.rank >= secretReqRank ? " ／ ✨極秘境発見条件クリア" : ` ／ 極秘境はLv.${secretReqRank}`
        }</div>`
      : `<div class="hint-text" style="margin:4px 0 6px;">🏛 機能解放フェーズ（Lv.6〜微量共通ボーナス／Lv.${secretReqRank}で極秘境発見解放）${
          nextMilestoneRank
            ? `<br>次Lv.${nextMilestoneRank}：${TOWN_RANK_CONFIG.milestoneHints[nextMilestoneRank]}`
            : ""
        }</div>`;

  const subTabs = [
    { id: "guild", label: "📜 ギルド" },
    { id: "forge", label: "🔨 鍛冶・工房" },
    { id: "craft", label: "⚒️ クラフト" },
    { id: "market", label: "⚖️ 交易所" }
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
            <span>地域貢献度</span>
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

  // ギルド依頼＆噂
  for (const btn of container.querySelectorAll(".btn-claim-quest")) {
    btn.addEventListener("click", () => {
      if (handlers.onClaimQuest) {
        const res = handlers.onClaimQuest(btn.dataset.questId);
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

  // ご当地クラフト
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

  const prefLabels = new Set();
  const uniqueIds = new Set();
  for (const eid of enemyIds) {
    const enemy = getEnemyById(eid);
    if (!enemy) continue;
    if (enemy.preferred_drops?.label) {
      prefLabels.add(enemy.preferred_drops.label);
    }
    for (const u of enemy.unique_drops || []) {
      if (u.item_id) uniqueIds.add(u.item_id);
    }
  }

  const discovered = new Set(state.discoveredUniqueDrops || []);
  const prefHtml =
    prefLabels.size > 0
      ? `<div class="map-drop-hints">🎯 狙い目：${Array.from(prefLabels).join(" / ")}</div>`
      : "";

  const uniqueChips = Array.from(uniqueIds)
    .map((itemId) => {
      const found = discovered.has(itemId);
      const itemDef = found ? getItemById(itemId) : null;
      return `<span class="map-unique-chip ${found ? "map-unique-found" : ""}">${
        found && itemDef ? `★ ${itemDef.name} ✓` : "★ ？？？"
      }</span>`;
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
                    ? `✨ ？？？［未発見の極秘境（${spot.type === "field" ? "自動周回" : "手動探索"}・超低確率）］`
                    : `🔒 ？？？［極秘境：街ランク Lv.${reqR} 以上で発見可能］`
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
              ? "極秘境（自動周回狩場）"
              : "自動周回狩場"
            : spot.type === "hidden_dungeon"
            ? `${spot.is_secret_realm ? "極秘境ダンジョン" : "隠しダンジョン"}（${spot.steps || 5}層）`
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

        return `
          <div class="map-spot ${isCurrent ? "map-current" : ""}">
            <div>
              <strong>${spot.name}</strong>
              ${spot.is_secret_realm ? `<span class="badge badge-unique">✨極秘境</span>` : ""}
              ${isNew ? `<span class="badge badge-new">NEW!</span>` : ""}
              <div class="hint-text">${typeLabel}（推奨 Lv.${spot.recommended_lv}）</div>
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

  container.innerHTML = `
    <div class="stack-layout">
      <section class="card info-strip">
        <div>現在の階層構造：<strong>世界 ＞ リージョン ＞ スポット</strong></div>
        <div class="hint-text">国名をタップして開閉できます。隠しダンジョンを発見し、関所ボスを倒して新たな国を解放しよう！</div>
      </section>
      ${regionBlocks}
    </div>
  `;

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
}
