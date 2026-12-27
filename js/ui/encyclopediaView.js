/**
 * 総合図鑑＆冒険記録帳オーバーレイモーダルビュー
 * - モンスター図鑑（討伐数に応じた段階開示・ドロップ率＆ドロップアイテム/素材表示）
 * - 装備・固有ドロップ図鑑（固有ドロップ・クレスト・クラフト限定の逆引き）
 * - 秘宝・イベント図鑑（古代秘宝・連鎖イベント・はぐれモンスター）
 * - 冒険記録帳（最大単発ダメージ・戦闘/探索/鍛冶の戦績まとめ）
 */

import { REGIONS, getRegionById } from "../../data/regions.js";
import { ENEMIES, ENEMY_TRAIT_META } from "../../data/enemies.js";
import { BASE_ITEMS, CRESTS, RARITY_META, getItemById, getMaterialById } from "../../data/items.js";
import { getSkillById, ELEMENT_LABELS } from "../../data/skills.js";
import { RELICS } from "../../data/relics.js";
import { CHAIN_EXPLORE_EVENTS, STRAY_MONSTER_PATTERNS } from "../../data/exploreEvents.js";
import {
  getEnemyCategory,
  getMonsterAnalysisStage,
  buildEnemyRegionIndex,
  buildUniqueDropSourceIndex,
  getJumpTargetForEnemy,
  computePartyDropRates
} from "../../data/encyclopedia.js";
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_BONUS_LABELS
} from "../../data/achievements.js";
import {
  getAchievementProgress,
  getClaimableAchievementCount
} from "../engine/achievementEngine.js";
import {
  getAllMembers,
  getCharacterMasteredJobs,
  getAchievementBonuses,
  getEquippedTitleText,
  getMaxSecretDepthCleared,
  getBabelTowerState,
  hasKeyItem
} from "../state.js";

let activeEncTab = "monsters"; // monsters | items | events | records | achievements
let activeMonsterRegion = "all"; // all | arcadia..aeterna | rare_special
let activeMonsterCat = "all"; // all | normal | boss | rare
let activeItemSub = "unique"; // unique | crest | craft
let onlyMissingItems = false;
let activeAchCategory = "all"; // all | battle | adventure | growth | treasure
let lastAchFeedback = "";
const expandedEnemyIds = new Set();

const CAT_LABELS = {
  normal: "通常",
  boss: "ボス",
  rare: "レア"
};

/**
 * パーセント表記（小数第1位まで・末尾.0省略）
 * @param {number} rate 0〜1
 * @returns {string}
 */
function fmtPct(rate) {
  const pct = Math.min(100, Math.max(0, rate * 100));
  if (pct >= 10) return `${pct.toFixed(1).replace(/\.0$/, "")}%`;
  return `${pct.toFixed(1)}%`;
}

/**
 * 敵の基礎率と現在パーティ補正込の実効率テキストを返す
 * @param {number} baseChance 0〜1
 * @param {number} mult
 * @param {number} [flatAdd=0]
 * @param {number} [cap=0.95]
 * @returns {string}
 */
function fmtEffectivePct(baseChance, mult, flatAdd = 0, cap = 0.95) {
  const baseStr = fmtPct(baseChance);
  const eff = Math.min(cap, baseChance * mult + flatAdd);
  if (Math.abs(eff - baseChance) < 0.0005) return baseStr;
  return `${baseStr} → <span class="enc-eff-rate">${fmtPct(eff)}</span>`;
}

/**
 * モンスター図鑑タブHTMLを生成する
 * @param {object} state
 * @returns {string}
 */
function renderMonstersTab(state) {
  const rec = state.records || {};
  const enemyKills = rec.enemyKills || {};
  const discoveredUniques = new Set(state.discoveredUniqueDrops || []);
  const regionIndex = buildEnemyRegionIndex();
  const dropRates = computePartyDropRates(state);
  const unlockedRegions = new Set(state.unlockedRegions || ["arcadia"]);

  let encounteredCount = 0;
  let completeCount = 0;
  for (const e of ENEMIES) {
    const kc = Number(enemyKills[e.id]) || 0;
    const info = getMonsterAnalysisStage(e, kc);
    if (kc > 0) encounteredCount += 1;
    if (info.isComplete) completeCount += 1;
  }

  const filtered = ENEMIES.filter((e) => {
    const cat = getEnemyCategory(e);
    if (activeMonsterCat !== "all" && cat !== activeMonsterCat) return false;
    if (activeMonsterRegion !== "all") {
      const idx = regionIndex.get(e.id);
      const rIds = idx?.regionIds || [];
      if (activeMonsterRegion === "rare_special") {
        if (rIds.length > 0 && cat !== "rare") return false;
      } else if (!rIds.includes(activeMonsterRegion)) {
        return false;
      }
    }
    return true;
  });

  const regionOpts = [
    `<option value="all" ${activeMonsterRegion === "all" ? "selected" : ""}>すべての国・区分</option>`,
    ...REGIONS.map(
      (r) =>
        `<option value="${r.id}" ${activeMonsterRegion === r.id ? "selected" : ""}>${r.name}</option>`
    ),
    `<option value="rare_special" ${activeMonsterRegion === "rare_special" ? "selected" : ""}>はぐれ・試練の幻影</option>`
  ].join("");

  const catBtns = [
    { id: "all", label: "すべて" },
    { id: "normal", label: "通常" },
    { id: "boss", label: "ボス" },
    { id: "rare", label: "レア" }
  ]
    .map(
      (c) =>
        `<button type="button" class="subtab-btn enc-cat-btn ${
          activeMonsterCat === c.id ? "active" : ""
        }" data-enc-cat="${c.id}">${c.label}</button>`
    )
    .join("");

  const cardsHtml = filtered
    .map((enemy) => {
      const cat = getEnemyCategory(enemy);
      const kills = Number(enemyKills[enemy.id]) || 0;
      const analysis = getMonsterAnalysisStage(enemy, kills);
      const locInfo = regionIndex.get(enemy.id);
      const regionNames = (locInfo?.regionIds || [])
        .map((rId) => {
          const r = getRegionById(rId);
          return unlockedRegions.has(rId) ? (r ? r.name : rId) : "未踏の国";
        })
        .join(" / ");

      if (analysis.stage === 0) {
        return `
          <div class="enc-monster-card enc-locked">
            <div class="section-header-row">
              <strong>🔒 ？？？</strong>
              <span class="collapsible-header-meta">
                <span class="badge badge-subtle">${CAT_LABELS[cat]}</span>
                <span class="hint-text" style="margin:0;">Lv.${enemy.level || "?"}</span>
              </span>
            </div>
            <div class="hint-text" style="margin:2px 0 0;">出現：${regionNames || "特殊イベント・各地"}（未討伐）</div>
          </div>
        `;
      }

      const isExpanded = expandedEnemyIds.has(enemy.id);
      const stageBadge = analysis.isComplete
        ? `<span class="badge enc-badge-complete">★完全解析</span>`
        : `<span class="badge badge-subtle">解析 ${analysis.stage}/3</span>`;
      const nextHint = analysis.nextThreshold
        ? `次段階：討伐 ${analysis.nextThreshold}体`
        : "全データ開示済み";

      // 情報開示ルール
      const showStats = cat !== "normal" ? analysis.stage >= 1 : analysis.stage >= 2;
      const showAffinities = analysis.stage >= 2;
      const showMatRates = cat !== "normal" ? analysis.stage >= 1 : analysis.stage >= 2;
      const showUniqueNames = cat !== "normal" ? analysis.stage >= 2 : analysis.stage >= 2;
      const showUniqueRates = cat !== "normal" ? analysis.stage >= 2 : analysis.stage >= 3;
      const showSkills = analysis.stage >= 3;

      // ドロップ率＆アイテム・素材ボックス（ユーザー要望：常に分かりやすく掲載）
      const equipDropLine = enemy.equip_drop_rate
        ? `<div>通常装備率：<strong>${fmtEffectivePct(enemy.equip_drop_rate, dropRates.dropRateMult, 0, 0.95)}</strong>${
            enemy.preferred_drops?.label ? ` <span class="hint-text">（傾向：${enemy.preferred_drops.label}）</span>` : ""
          }</div>`
        : "";

      const matLines = (enemy.material_drops || []).length > 0
        ? (enemy.material_drops || [])
            .map((md) => {
              const mat = getMaterialById(md.material_id);
              const name = mat ? mat.name : md.material_id;
              const rateText = showMatRates
                ? fmtEffectivePct(md.chance || 0, dropRates.dropRateMult, dropRates.rareMatBonus, 0.95)
                : `<span class="hint-text">確率：討伐${analysis.thresholds[1]}体で開示</span>`;
              return `<div class="enc-drop-row"><span>・素材：${name}</span><span>${rateText}</span></div>`;
            })
            .join("")
        : `<div class="hint-text" style="margin:0;">・素材：なし</div>`;

      const uniqueLines = (enemy.unique_drops || []).length > 0
        ? (enemy.unique_drops || [])
            .map((ud) => {
              const uItem = getItemById(ud.item_id);
              const gotIt = discoveredUniques.has(ud.item_id);
              const canShowName = gotIt || showUniqueNames;
              const uName = canShowName ? (uItem ? uItem.name : ud.item_id) : "？？？";
              const skillTag =
                canShowName && uItem?.grant_skill_id
                  ? ` <span class="badge badge-eq-skill">⚡固有技</span>`
                  : "";
              const depthBadge =
                ud.min_depth > 0
                  ? ` <span class="badge badge-subtle">深${ud.min_depth}〜</span>`
                  : "";
              const mark = gotIt ? `<span class="enc-got-mark">✓</span>` : "";
              const rateText = showUniqueRates
                ? fmtEffectivePct(ud.chance || 0.008, dropRates.dropRateMult, 0, 0.5)
                : `<span class="hint-text">確率：討伐${cat === "normal" ? analysis.thresholds[2] : analysis.thresholds[1]}体で開示</span>`;
              return `<div class="enc-drop-row"><span>★${mark}${uName}${depthBadge}${skillTag}</span><span>${rateText}</span></div>`;
            })
            .join("")
        : "";

      const weakChips = showAffinities
        ? (enemy.weaknesses || []).map((el) => `<span class="enc-weak-chip">弱:${ELEMENT_LABELS[el] || el}</span>`).join("")
        : "";
      const resistChips = showAffinities
        ? (enemy.resistances || []).map((el) => `<span class="enc-resist-chip">耐:${ELEMENT_LABELS[el] || el}</span>`).join("")
        : "";
      const affinityHtml = showAffinities
        ? `<div class="enc-affinity-row">${weakChips}${resistChips}${
            !weakChips && !resistChips ? `<span class="hint-text" style="margin:0;">弱点・耐性なし</span>` : ""
          }</div>`
        : `<div class="hint-text" style="margin:4px 0 0;">※ 属性の弱点・耐性は討伐 ${analysis.thresholds[1]}体 で開示されます</div>`;

      const statsHtml =
        showStats && enemy.stats
          ? `<div class="enc-stat-strip">HP:${enemy.stats.HP} / ATK:${enemy.stats.ATK} / DEF:${enemy.stats.DEF} / MATK:${enemy.stats.MATK} / MDEF:${enemy.stats.MDEF} / SPD:${enemy.stats.SPD}</div>`
          : "";

      const skillsList = (enemy.skills || [])
        .map((sId) => getSkillById(sId)?.name || sId)
        .filter(Boolean);
      const chargeSkillName = enemy.charge_skill_id
        ? getSkillById(enemy.charge_skill_id)?.name || enemy.charge_skill_id
        : null;
      const traitList = Object.entries(enemy.traits || {})
        .filter(([, val]) => val > 0)
        .map(([k, val]) => {
          const meta = ENEMY_TRAIT_META[k] || { icon: "✦", label: k };
          return `${meta.icon}${meta.label}(${val}%)`;
        });
      const skillsHtml = showSkills
        ? `
          <div class="enc-skill-box">
            <div><strong>使用技：</strong>${skillsList.join(" / ") || "通常攻撃のみ"}</div>
            ${traitList.length > 0 ? `<div><strong>固有特性：</strong>${traitList.join(" / ")}</div>` : ""}
            ${chargeSkillName ? `<div><strong>予兆大技：</strong>⚠ ${chargeSkillName}</div>` : ""}
          </div>
        `
        : `<div class="hint-text" style="margin:4px 0 0;">※ 使用スキル・予兆情報は討伐 ${analysis.thresholds[2]}体 で開示されます</div>`;

      const monsterJump = getJumpTargetForEnemy(state, enemy.id, regionIndex);
      const monsterJumpHtml = monsterJump
        ? `<button type="button" class="btn btn-mini btn-enc-jump" data-jump-region="${monsterJump.regionId}" data-jump-spot="${monsterJump.spotId}" data-jump-type="${monsterJump.spotType}">${monsterJump.spotType === "field" ? "🧭 狩場へ移動" : "🚪 ダンジョンへ"}（${monsterJump.spotName}）</button>`
        : "";
      return `
        <div class="enc-monster-card">
          <button type="button" class="enc-card-toggle" data-enc-enemy-id="${enemy.id}" aria-expanded="${isExpanded}">
            <div class="section-header-row" style="width:100%;">
              <strong>${enemy.name} <span class="hint-text">Lv.${enemy.level || 1}</span></strong>
              <span class="collapsible-header-meta">
                <span class="badge badge-subtle">${CAT_LABELS[cat]}</span>
                ${stageBadge}
              </span>
            </div>
            <div class="section-header-row" style="width:100%;margin-top:2px;">
              <span class="hint-text" style="margin:0;">討伐 ${kills}体 ／ ${nextHint}</span>
              <span class="hint-text" style="margin:0;">${isExpanded ? "▴ 閉じる" : "▾ 詳細"}</span>
            </div>
          </button>
          <div class="enc-card-body" ${isExpanded ? "" : "hidden"}>
            <p class="skill-desc" style="margin:4px 0;">${enemy.description || ""}</p>
            <div class="hint-text" style="margin:0 0 4px;">出現：${regionNames || "特殊イベント・各地"}${
              locInfo?.spotNames?.length ? `（${locInfo.spotNames.slice(0, 3).join("・")}）` : ""
            } ／ EXP:${enemy.exp || 0} / G:${enemy.gold || 0}</div>
            ${monsterJumpHtml ? `<div style="margin:4px 0;">${monsterJumpHtml}</div>` : ""}
            ${statsHtml}
            ${affinityHtml}
            <div class="enc-drop-box">
              <div class="enc-drop-head">📦 ドロップ情報 <span class="hint-text">（基礎 → 現在パーティ補正込）</span></div>
              ${equipDropLine}
              ${matLines}
              ${uniqueLines}
            </div>
            ${skillsHtml}
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <div class="enc-summary-bar">
      <span>遭遇：<strong>${encounteredCount} / ${ENEMIES.length}体</strong></span>
      <span>完全解析：<strong>${completeCount} / ${ENEMIES.length}体</strong></span>
      <span>PTドロップ補正：<strong>+${dropRates.dropRatePct}%</strong></span>
    </div>
    <div class="enc-filter-row">
      <select id="enc-monster-region" class="strategy-select" style="width:100%;">${regionOpts}</select>
      <div class="subtabs">${catBtns}</div>
    </div>
    <div class="hint-text" style="margin:0 0 6px;">※ 通常敵は1/5/15体、ボスは1/2/5体、レア敵は1/2/3体で段階開示されます。</div>
    <div class="enc-list">${cardsHtml || `<p class="hint-text">該当するモンスターがいません。</p>`}</div>
  `;
}

/**
 * 装備・固有ドロップ図鑑タブHTMLを生成する
 * @param {object} state
 * @returns {string}
 */
function renderItemsTab(state) {
  const discoveredUniques = new Set(state.discoveredUniqueDrops || []);
  const discoveredItems = new Set(state.records?.discoveredItems || []);
  const enemyKills = state.records?.enemyKills || {};
  const uniqueSources = buildUniqueDropSourceIndex();
  const regionIndex = buildEnemyRegionIndex();
  const dropRates = computePartyDropRates(state);

  const uniqueItems = BASE_ITEMS.filter((i) => i.unique_drop);
  const craftItems = [...BASE_ITEMS, ...CRESTS].filter((i) => i.craft_only);
  const dropCrests = CRESTS.filter((c) => !c.craft_only);

  const subBtns = [
    { id: "unique", label: `★固有 (${uniqueItems.filter((i) => discoveredUniques.has(i.id)).length}/${uniqueItems.length})` },
    { id: "crest", label: `✦紋章 (${dropCrests.filter((i) => discoveredItems.has(i.id)).length}/${dropCrests.length})` },
    { id: "craft", label: `⚒️製作 (${craftItems.filter((i) => discoveredItems.has(i.id)).length}/${craftItems.length})` }
  ]
    .map(
      (t) =>
        `<button type="button" class="subtab-btn enc-item-sub-btn ${
          activeItemSub === t.id ? "active" : ""
        }" data-enc-item-sub="${t.id}">${t.label}</button>`
    )
    .join("");

  let list = uniqueItems;
  let ownedSet = discoveredUniques;
  if (activeItemSub === "crest") {
    list = dropCrests;
    ownedSet = discoveredItems;
  } else if (activeItemSub === "craft") {
    list = craftItems;
    ownedSet = discoveredItems;
  }

  const ownedCount = list.filter((i) => ownedSet.has(i.id)).length;
  const pct = list.length > 0 ? Math.floor((ownedCount / list.length) * 100) : 0;
  const visibleList = onlyMissingItems ? list.filter((i) => !ownedSet.has(i.id)) : list;

  const cards = visibleList
    .map((item) => {
      const got = ownedSet.has(item.id);
      const rMeta = RARITY_META[item.rarity] || RARITY_META.rare;
      const skill = item.grant_skill_id ? getSkillById(item.grant_skill_id) : null;
      const srcList = uniqueSources.get(item.id) || [];
      let itemJumpTarget = null;
      if (activeItemSub === "unique" && srcList.length > 0) {
        for (const s of srcList) {
          const cand = getJumpTargetForEnemy(state, s.enemy.id, regionIndex);
          if (cand) {
            itemJumpTarget = cand;
            if (cand.spotType === "field") break;
          }
        }
      }
      const itemJumpHtml = itemJumpTarget
        ? `<div style="margin-top:4px;"><button type="button" class="btn btn-mini btn-enc-jump" data-jump-region="${itemJumpTarget.regionId}" data-jump-spot="${itemJumpTarget.spotId}" data-jump-type="${itemJumpTarget.spotType}">${itemJumpTarget.spotType === "field" ? "🧭 狩場へ移動" : "🚪 ダンジョンへ"}（${itemJumpTarget.spotName}）</button></div>`
        : "";

      const sourceHtml =
        activeItemSub === "unique" && srcList.length > 0
          ? `<div class="hint-text" style="margin:3px 0 0;">入手先：${srcList
              .map((s) => {
                const seen = (Number(enemyKills[s.enemy.id]) || 0) > 0;
                const eName = seen || got ? s.enemy.name : "？？？";
                const rateText = seen || got ? `（${fmtEffectivePct(s.chance, dropRates.dropRateMult, 0, 0.5)}）` : "";
                return `${eName}${rateText}`;
              })
              .join(" / ")}</div>${itemJumpHtml}`
          : activeItemSub === "craft"
            ? `<div class="hint-text" style="margin:3px 0 0;">入手先：ご当地クラフト限定</div>`
            : item.fusion_only
              ? `<div class="hint-text" style="margin:3px 0 0;">入手先：魔導クレスト練成炉（融合ガチャ／確定融合）</div>`
              : `<div class="hint-text" style="margin:3px 0 0;">入手先：レジェンダリー排出・各地ボス/隠し宝箱など</div>`;

      return `
        <div class="enc-monster-card ${got ? "" : "enc-locked"}">
          <div class="section-header-row">
            <strong class="${got ? `rarity-${item.rarity || "rare"}` : ""}">${
              got ? `✓ ${item.name}` : "🔒 ？？？"
            }</strong>
            <span class="collapsible-header-meta">
              ${item.fusion_only ? `<span class="badge badge-alchemy">⚗️融合限定</span>` : ""}
              ${got && skill ? `<span class="badge badge-eq-skill">⚡${skill.name}</span>` : ""}
              <span class="badge badge-subtle">${got ? (item.sub_category || rMeta.label) : "未取得"}</span>
            </span>
          </div>
          ${got && item.description ? `<p class="skill-desc" style="margin:3px 0 0;">${item.description}</p>` : ""}
          ${got && skill ? `<div class="hint-text" style="margin:2px 0 0;">⚡ 固有技【${skill.name}】：${skill.description || ""}</div>` : ""}
          ${sourceHtml}
        </div>
      `;
    })
    .join("");

  return `
    <div class="subtabs" style="margin-bottom:6px;">${subBtns}</div>
    <div class="section-header-row" style="margin-bottom:6px;">
      <span class="hint-text" style="margin:0;">収集進捗：<strong>${ownedCount} / ${list.length} (${pct}%)</strong></span>
      <button type="button" class="btn btn-mini ${onlyMissingItems ? "active" : ""}" id="btn-enc-toggle-missing">${onlyMissingItems ? "✓ " : ""}未取得のみ</button>
    </div>
    <div class="bar-wrap bar-compact" style="margin-bottom:8px;">
      <div class="bar-track bar-track-sm"><div class="bar-fill bar-exp" style="width:${pct}%"></div></div>
    </div>
    <div class="enc-list">${cards || `<p class="hint-text">未取得のアイテムはありません！</p>`}</div>
  `;
}

/**
 * 秘宝・イベント図鑑タブHTMLを生成する
 * @param {object} state
 * @returns {string}
 */
function renderEventsTab(state) {
  const rec = state.records || {};
  const chainMap = rec.discoveredChains || {};
  const strayList = new Set(rec.discoveredStrays || []);

  const ownedRelics = RELICS.filter((r) => hasKeyItem(state, r.id)).length;
  const relicRows = RELICS.map((r) => {
    const owned = hasKeyItem(state, r.id);
    return `
      <div class="enc-monster-card ${owned ? "" : "enc-locked"}">
        <div class="section-header-row">
          <strong>${owned ? `✓ ${r.name}` : `🔒 ${r.name}`}</strong>
          <span class="badge badge-subtle">${r.effectLabel}</span>
        </div>
        <div class="hint-text" style="margin:2px 0 0;">${owned ? r.description : `入手：${r.obtainHint}`}</div>
      </div>
    `;
  }).join("");

  const clearedChains = CHAIN_EXPLORE_EVENTS.filter(
    (c) => (Number(chainMap[c.id]) || 0) >= (c.steps?.length || 1)
  ).length;
  const chainRows = CHAIN_EXPLORE_EVENTS.map((c) => {
    const total = c.steps?.length || 1;
    const reached = Number(chainMap[c.id]) || 0;
    const done = reached >= total;
    const rNames = (c.regionIds || [])
      .map((id) => getRegionById(id)?.name || id)
      .join("・");
    return `
      <div class="enc-monster-card ${reached > 0 ? "" : "enc-locked"}">
        <div class="section-header-row">
          <strong>${reached > 0 ? c.name : "🔒 未発見の連鎖イベント"}</strong>
          <span class="badge ${done ? "enc-badge-complete" : "badge-subtle"}">${
            done ? "★踏破" : `Step ${reached}/${total}`
          }</span>
        </div>
        <div class="hint-text" style="margin:2px 0 0;">発生域：${rNames || "各国の特別エリア"}</div>
      </div>
    `;
  }).join("");

  const seenStrays = STRAY_MONSTER_PATTERNS.filter((s) => strayList.has(s.id)).length;
  const strayRows = STRAY_MONSTER_PATTERNS.map((s) => {
    const seen = strayList.has(s.id);
    return `
      <div class="enc-monster-card ${seen ? "" : "enc-locked"}">
        <div class="section-header-row">
          <strong>${seen ? `✓ ${s.name}` : "🔒 ？？？"}</strong>
          <span class="badge badge-subtle">${seen ? "遭遇済" : "未遭遇"}</span>
        </div>
      </div>
    `;
  }).join("");

  return `
    <h3 class="sub-heading">古代秘宝（${ownedRelics} / ${RELICS.length}）</h3>
    <div class="enc-list">${relicRows}</div>
    <h3 class="sub-heading" style="margin-top:10px;">特別連鎖イベント（踏破 ${clearedChains} / ${CHAIN_EXPLORE_EVENTS.length}）</h3>
    <div class="enc-list">${chainRows}</div>
    <h3 class="sub-heading" style="margin-top:10px;">はぐれモンスター遭遇（${seenStrays} / ${STRAY_MONSTER_PATTERNS.length}）</h3>
    <div class="enc-list">${strayRows}</div>
  `;
}

/**
 * 冒険記録帳（戦績まとめ）タブHTMLを生成する
 * @param {object} state
 * @returns {string}
 */
function renderRecordsTab(state) {
  const rec = state.records || {};
  const mDmg = rec.maxSingleDamage || { value: 0, charName: "", skillName: "", targetName: "" };
  const unlockedRegions = (state.unlockedRegions || ["arcadia"]).length;
  const unlockedSpots = (state.unlockedSpots || []).length;
  const discoveredMats = (rec.discoveredMaterials || []).length;
  const totalMasteredJobs = getAllMembers(state).reduce(
    (sum, char) => sum + getCharacterMasteredJobs(char).length,
    0
  );

  const statItems = [
    { label: "勝利戦闘数", value: `${(rec.totalBattlesWon || 0).toLocaleString()} 戦` },
    { label: "敗北回数", value: `${(rec.totalDefeats || 0).toLocaleString()} 回` },
    { label: "累計討伐数", value: `${(state.totalKills || 0).toLocaleString()} 体` },
    { label: "ボス撃破数", value: `${(rec.totalBossKills || 0).toLocaleString()} 体` },
    { label: "レア敵撃破数", value: `${(rec.totalRareKills || 0).toLocaleString()} 体` },
    { label: "連携発動回数", value: `${(rec.totalReactions || 0).toLocaleString()} 回` },
    { label: "総獲得ゴールド", value: `${(rec.totalGoldEarned || 0).toLocaleString()} G` },
    { label: "解放済みの国", value: `${unlockedRegions} / ${REGIONS.length} か国` },
    { label: "発見スポット", value: `${unlockedSpots} 箇所` },
    { label: "ダンジョン踏破", value: `${(rec.totalDungeonsCleared || 0).toLocaleString()} 回` },
    { label: "秘境 最高覚醒深度", value: `深度 ${getMaxSecretDepthCleared(state)}` },
    { label: "バベルの塔 最高踏破", value: `${getBabelTowerState(state).bestFloor} F` },
    { label: "遠征帰還回数", value: `${(rec.totalExpeditionsClaimed || 0).toLocaleString()} 回` },
    { label: "発見済みの素材", value: `${discoveredMats} 種` },
    { label: "鍛冶強化回数", value: `${(rec.totalEnhances || 0).toLocaleString()} 回` },
    { label: "最高強化値", value: `+${rec.maxEnhanceReached || 0}` },
    { label: "OT成功 / 破損", value: `${rec.totalOvertuneSuccess || 0} / ${rec.totalOvertuneBreaks || 0}` },
    { label: "クラフト回数", value: `${(rec.totalCrafts || 0).toLocaleString()} 回` },
    { label: "紋章練成回数", value: `${(rec.totalCrestAlchemies || 0).toLocaleString()} 回` },
    { label: "延べジョブMASTER", value: `${totalMasteredJobs} 職` }
  ];

  const recentDrops = Array.isArray(rec.recentDrops) ? rec.recentDrops : [];
  const recentDropsHtml =
    recentDrops.length > 0
      ? `
        <div class="recent-drop-list">
          ${recentDrops
            .map((d) => {
              const badges = [];
              if (d.isUnique) badges.push(`<span class="badge badge-eq-skill">★固有</span>`);
              if (d.isAlchemized) badges.push(`<span class="badge badge-alchemy">⚗️錬成</span>`);
              else if (d.isCrest) badges.push(`<span class="badge badge-subtle">✦紋章</span>`);
              const srcParts = [d.sourceName, d.spotName].filter(Boolean).join("・");
              return `
                <div class="recent-drop-row">
                  <div class="recent-drop-top">
                    <strong class="rarity-${d.rarity || "rare"}">${d.name}</strong>
                    <span class="hint-text" style="margin:0;">${d.time || ""}</span>
                  </div>
                  <div class="recent-drop-meta">
                    <span class="collapsible-header-meta">${badges.join("")}</span>
                    <span class="hint-text" style="margin:0;">${srcParts || "ドロップ"}</span>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `
      : `<p class="hint-text">まだレア以上・固有ドロップの記録がありません。</p>`;

  const equippedTitle = getEquippedTitleText(state);
  return `
    ${
      equippedTitle
        ? `<div class="ach-title-banner">🎖 現在のキャラバン称号：<strong>《${equippedTitle}》</strong></div>`
        : ""
    }
    <div class="enc-highlight-card">
      <div class="hint-text" style="margin:0;">最大単発ダメージ記録</div>
      <div class="enc-highlight-value">${(mDmg.value || 0).toLocaleString()}</div>
      <div class="hint-text" style="margin:0;">${
        mDmg.value > 0
          ? `${mDmg.charName} ／ ${mDmg.skillName} → ${mDmg.targetName}`
          : "まだ記録がありません"
      }</div>
    </div>
    <div class="enc-record-grid">
      ${statItems
        .map(
          (item) => `
            <div class="enc-record-cell">
              <span class="enc-record-label">${item.label}</span>
              <strong class="enc-record-value">${item.value}</strong>
            </div>
          `
        )
        .join("")}
    </div>
    <h3 class="sub-heading" style="margin-top:12px;">🎁 直近レアドロップ履歴（最新25件）</h3>
    ${recentDropsHtml}
  `;
}

/**
 * 実績・称号タブHTMLを生成する
 * @param {object} state
 * @returns {string}
 */
function renderAchievementsTab(state) {
  const claimedSet = new Set(state.claimedAchievements || []);
  const bonuses = getAchievementBonuses(state);
  const equippedTitleId = state.equippedTitleId || "";
  const decorated = ACHIEVEMENTS.map((def) => ({
    def,
    prog: getAchievementProgress(state, def)
  }));
  const claimableTotal = decorated.filter((e) => e.prog.claimable).length;

  const titleOptions = [
    `<option value="" ${!equippedTitleId ? "selected" : ""}>（称号を表示しない）</option>`,
    ...ACHIEVEMENTS.filter((a) => claimedSet.has(a.id) && a.awardTitle).map(
      (a) =>
        `<option value="${a.id}" ${
          equippedTitleId === a.id ? "selected" : ""
        }>《${a.awardTitle}》（${a.name}）</option>`
    )
  ].join("");

  const bonusChips = Object.entries(ACHIEVEMENT_BONUS_LABELS)
    .filter(([k]) => (bonuses[k] || 0) > 0)
    .map(([k, label]) => `<span class="chip">${label}+${bonuses[k]}%</span>`)
    .join("");

  const catBtns = ACHIEVEMENT_CATEGORIES.map(
    (c) =>
      `<button type="button" class="subtab-btn ach-cat-btn ${
        activeAchCategory === c.id ? "active" : ""
      }" data-ach-cat="${c.id}">${c.label}</button>`
  ).join("");

  const filtered = decorated
    .filter((e) => activeAchCategory === "all" || e.def.category === activeAchCategory)
    .sort((a, b) => {
      const rank = (p) => (p.claimable ? 0 : !p.claimed ? 1 : 2);
      return rank(a.prog) - rank(b.prog);
    });

  const rowsHtml = filtered
    .map(({ def, prog }) => {
      const pct = Math.min(100, Math.floor((prog.current / prog.target) * 100));
      const rw = def.rewards || {};
      const rwParts = [];
      if (rw.gold > 0) rwParts.push(`${rw.gold.toLocaleString()} G`);
      if (rw.shardCount > 0) rwParts.push(`💠銘の欠片×${rw.shardCount}`);
      if (rw.protectStone > 0) rwParts.push(`🛡保護石×${rw.protectStone}`);
      const bonusText = Object.entries(def.bonus || {})
        .map(([k, v]) => `${ACHIEVEMENT_BONUS_LABELS[k] || k}+${v}%`)
        .join(" / ");

      let actionHtml = `<span class="badge badge-subtle">進行中</span>`;
      if (prog.claimed) {
        actionHtml = `<span class="badge enc-badge-complete">受取済</span>`;
      } else if (prog.claimable) {
        actionHtml = `<button type="button" class="btn btn-mini btn-primary btn-claim-ach" data-ach-id="${def.id}">受取</button>`;
      }

      return `
        <div class="enc-monster-card ${
          prog.claimable ? "ach-card-claimable" : prog.claimed ? "ach-card-done" : ""
        }">
          <div class="section-header-row">
            <div>
              <strong>${def.name}</strong>
              ${def.awardTitle ? `<span class="badge badge-subtle">《${def.awardTitle}》</span>` : ""}
            </div>
            ${actionHtml}
          </div>
          <p class="skill-desc">${def.description}</p>
          <div class="bar-wrap bar-compact" style="margin-top:4px;">
            <div class="bar-label">
              <span>進捗</span>
              <span>${prog.current.toLocaleString()} / ${prog.target.toLocaleString()}</span>
            </div>
            <div class="bar-track bar-track-sm"><div class="bar-fill ${prog.claimed ? "bar-hp" : "bar-jexp"}" style="width:${pct}%"></div></div>
          </div>
          <div class="hint-text" style="margin:3px 0 0;">
            報酬：${rwParts.join(" / ")} ｜ 永続：<strong>${bonusText}</strong>
          </div>
        </div>
      `;
    })
    .join("");

  return `
    ${lastAchFeedback ? `<div class="feedback-banner" style="margin-bottom:8px;">${lastAchFeedback}</div>` : ""}
    <div class="ach-title-box">
      <div class="section-header-row" style="margin-bottom:6px;">
        <strong>🏆 達成 ${claimedSet.size} / ${ACHIEVEMENTS.length}</strong>
        ${
          claimableTotal > 0
            ? `<button type="button" class="btn btn-small btn-primary" id="btn-claim-all-ach">未受取 ${claimableTotal}件 を一括受取</button>`
            : `<span class="hint-text" style="margin:0;">未受取なし</span>`
        }
      </div>
      <label class="filter-label" style="width:100%;margin-bottom:6px;">
        <span>称号</span>
        <select id="select-equipped-title" class="strategy-select" style="flex:1;min-width:0;">${titleOptions}</select>
      </label>
      <div class="chip-wrap">${bonusChips || `<span class="hint-text" style="margin:0;">実績を受け取るとキャラバン永続ボーナスが加算されます</span>`}</div>
    </div>
    <div class="subtabs ach-cat-tabs">${catBtns}</div>
    <div class="enc-list">${rowsHtml}</div>
  `;
}

/**
 * 総合図鑑・冒険記録帳モーダルを描画する
 * @param {HTMLElement} container
 * @param {object} state
 * @param {{ onClose?: Function, onClaimAchievement?: Function, onClaimAllAchievements?: Function, onSelectTitle?: Function }} [handlers]
 */
export function renderEncyclopediaModal(container, state, handlers = {}) {
  const claimableAch = getClaimableAchievementCount(state);
  const tabs = [
    { id: "monsters", label: "👾 魔物" },
    { id: "items", label: "💎 装備" },
    { id: "events", label: "🗝 秘宝" },
    { id: "records", label: "📜 記録" },
    { id: "achievements", label: claimableAch > 0 ? `🏆 実績(${claimableAch})` : "🏆 実績" }
  ];

  const tabsHtml = tabs
    .map(
      (t) =>
        `<button type="button" class="town-subtab-btn enc-tab-btn ${
          activeEncTab === t.id ? "active" : ""
        }" data-enc-tab="${t.id}">${t.label}</button>`
    )
    .join("");

  let bodyHtml = "";
  if (activeEncTab === "items") {
    bodyHtml = renderItemsTab(state);
  } else if (activeEncTab === "events") {
    bodyHtml = renderEventsTab(state);
  } else if (activeEncTab === "records") {
    bodyHtml = renderRecordsTab(state);
  } else if (activeEncTab === "achievements") {
    bodyHtml = renderAchievementsTab(state);
  } else {
    bodyHtml = renderMonstersTab(state);
  }

  container.innerHTML = `
    <div class="modal-sheet modal-sheet-tall" role="dialog" aria-modal="true" aria-label="総合図鑑・冒険記録帳">
      <div class="modal-header">
        <h2>📖 総合図鑑・冒険記録帳</h2>
        <button type="button" class="btn btn-small" id="btn-close-encyclopedia">閉じる</button>
      </div>
      <div class="enc-tabs">${tabsHtml}</div>
      <div class="enc-body">${bodyHtml}</div>
    </div>
  `;

  const closeBtn = container.querySelector("#btn-close-encyclopedia");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      if (handlers.onClose) handlers.onClose();
    });
  }

  for (const btn of container.querySelectorAll(".enc-tab-btn")) {
    btn.addEventListener("click", () => {
      activeEncTab = btn.dataset.encTab;
      renderEncyclopediaModal(container, state, handlers);
    });
  }

  const regionSel = container.querySelector("#enc-monster-region");
  if (regionSel) {
    regionSel.addEventListener("change", (e) => {
      activeMonsterRegion = e.target.value;
      renderEncyclopediaModal(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".enc-cat-btn")) {
    btn.addEventListener("click", () => {
      activeMonsterCat = btn.dataset.encCat;
      renderEncyclopediaModal(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".enc-card-toggle")) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.encEnemyId;
      if (expandedEnemyIds.has(id)) {
        expandedEnemyIds.delete(id);
      } else {
        expandedEnemyIds.add(id);
      }
      renderEncyclopediaModal(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".enc-item-sub-btn")) {
    btn.addEventListener("click", () => {
      activeItemSub = btn.dataset.encItemSub;
      renderEncyclopediaModal(container, state, handlers);
    });
  }

  const toggleMissingBtn = container.querySelector("#btn-enc-toggle-missing");
  if (toggleMissingBtn) {
    toggleMissingBtn.addEventListener("click", () => {
      onlyMissingItems = !onlyMissingItems;
      renderEncyclopediaModal(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".btn-enc-jump")) {
    btn.addEventListener("click", () => {
      if (handlers.onJumpToSpot) {
        handlers.onJumpToSpot(btn.dataset.jumpRegion, btn.dataset.jumpSpot, btn.dataset.jumpType);
      }
    });
  }

  for (const btn of container.querySelectorAll(".ach-cat-btn")) {
    btn.addEventListener("click", () => {
      activeAchCategory = btn.dataset.achCat;
      renderEncyclopediaModal(container, state, handlers);
    });
  }
  const titleSel = container.querySelector("#select-equipped-title");
  if (titleSel) {
    titleSel.addEventListener("change", (e) => {
      if (handlers.onSelectTitle) {
        const res = handlers.onSelectTitle(e.target.value || null);
        lastAchFeedback = res?.message || "";
        renderEncyclopediaModal(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-claim-ach")) {
    btn.addEventListener("click", () => {
      if (handlers.onClaimAchievement) {
        const res = handlers.onClaimAchievement(btn.dataset.achId);
        lastAchFeedback = res?.message || "";
        renderEncyclopediaModal(container, state, handlers);
      }
    });
  }
  const claimAllBtn = container.querySelector("#btn-claim-all-ach");
  if (claimAllBtn) {
    claimAllBtn.addEventListener("click", () => {
      if (handlers.onClaimAllAchievements) {
        const res = handlers.onClaimAllAchievements();
        lastAchFeedback = res?.message || "";
        renderEncyclopediaModal(container, state, handlers);
      }
    });
  }
}
