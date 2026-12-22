/**
 * 総合図鑑＆冒険記録帳オーバーレイモーダルビュー
 * - モンスター図鑑（討伐数に応じた段階開示・ドロップ率＆ドロップアイテム/素材表示）
 * - 装備・固有ドロップ図鑑（固有ドロップ・クレスト・クラフト限定の逆引き）
 * - 秘宝・イベント図鑑（古代秘宝・連鎖イベント・はぐれモンスター）
 * - 冒険記録帳（最大単発ダメージ・戦闘/探索/鍛冶の戦績まとめ）
 */

import { REGIONS, getRegionById } from "../../data/regions.js";
import { ENEMIES } from "../../data/enemies.js";
import { BASE_ITEMS, CRESTS, RARITY_META, getItemById, getMaterialById } from "../../data/items.js";
import { getSkillById, ELEMENT_LABELS } from "../../data/skills.js";
import { RELICS } from "../../data/relics.js";
import { CHAIN_EXPLORE_EVENTS, STRAY_MONSTER_PATTERNS } from "../../data/exploreEvents.js";
import {
  getEnemyCategory,
  getMonsterAnalysisStage,
  buildEnemyRegionIndex,
  buildUniqueDropSourceIndex,
  computePartyDropRates
} from "../../data/encyclopedia.js";
import { getAllMembers, getCharacterMasteredJobs, hasKeyItem } from "../state.js";

let activeEncTab = "monsters"; // monsters | items | events | records
let activeMonsterRegion = "all"; // all | arcadia..aeterna | rare_special
let activeMonsterCat = "all"; // all | normal | boss | rare
let activeItemSub = "unique"; // unique | crest | craft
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
              const mark = gotIt ? `<span class="enc-got-mark">✓</span>` : "";
              const rateText = showUniqueRates
                ? fmtEffectivePct(ud.chance || 0.008, dropRates.dropRateMult, 0, 0.5)
                : `<span class="hint-text">確率：討伐${cat === "normal" ? analysis.thresholds[2] : analysis.thresholds[1]}体で開示</span>`;
              return `<div class="enc-drop-row"><span>★${mark}${uName}${skillTag}</span><span>${rateText}</span></div>`;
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
      const skillsHtml = showSkills
        ? `
          <div class="enc-skill-box">
            <div><strong>使用技：</strong>${skillsList.join(" / ") || "通常攻撃のみ"}</div>
            ${chargeSkillName ? `<div><strong>予兆大技：</strong>⚠ ${chargeSkillName}</div>` : ""}
          </div>
        `
        : `<div class="hint-text" style="margin:4px 0 0;">※ 使用スキル・予兆情報は討伐 ${analysis.thresholds[2]}体 で開示されます</div>`;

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

  const cards = list
    .map((item) => {
      const got = ownedSet.has(item.id);
      const rMeta = RARITY_META[item.rarity] || RARITY_META.rare;
      const skill = item.grant_skill_id ? getSkillById(item.grant_skill_id) : null;
      const srcList = uniqueSources.get(item.id) || [];

      const sourceHtml =
        activeItemSub === "unique" && srcList.length > 0
          ? `<div class="hint-text" style="margin:3px 0 0;">入手先：${srcList
              .map((s) => {
                const seen = (Number(enemyKills[s.enemy.id]) || 0) > 0;
                const eName = seen || got ? s.enemy.name : "？？？";
                const rateText = seen || got ? `（${fmtEffectivePct(s.chance, dropRates.dropRateMult, 0, 0.5)}）` : "";
                return `${eName}${rateText}`;
              })
              .join(" / ")}</div>`
          : activeItemSub === "craft"
            ? `<div class="hint-text" style="margin:3px 0 0;">入手先：ご当地クラフト限定</div>`
            : `<div class="hint-text" style="margin:3px 0 0;">入手先：レジェンダリー排出・各地ボス/隠し宝箱など</div>`;

      return `
        <div class="enc-monster-card ${got ? "" : "enc-locked"}">
          <div class="section-header-row">
            <strong class="${got ? `rarity-${item.rarity || "rare"}` : ""}">${
              got ? `✓ ${item.name}` : "🔒 ？？？"
            }</strong>
            <span class="collapsible-header-meta">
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
    <div class="bar-wrap bar-compact" style="margin-bottom:8px;">
      <div class="bar-label">
        <span>収集進捗</span>
        <span>${ownedCount} / ${list.length} (${pct}%)</span>
      </div>
      <div class="bar-track bar-track-sm"><div class="bar-fill bar-exp" style="width:${pct}%"></div></div>
    </div>
    <div class="enc-list">${cards}</div>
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
    { label: "遠征帰還回数", value: `${(rec.totalExpeditionsClaimed || 0).toLocaleString()} 回` },
    { label: "発見済みの素材", value: `${discoveredMats} 種` },
    { label: "鍛冶強化回数", value: `${(rec.totalEnhances || 0).toLocaleString()} 回` },
    { label: "最高強化値", value: `+${rec.maxEnhanceReached || 0}` },
    { label: "OT成功 / 破損", value: `${rec.totalOvertuneSuccess || 0} / ${rec.totalOvertuneBreaks || 0}` },
    { label: "クラフト回数", value: `${(rec.totalCrafts || 0).toLocaleString()} 回` },
    { label: "延べジョブMASTER", value: `${totalMasteredJobs} 職` }
  ];

  return `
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
  `;
}

/**
 * 総合図鑑・冒険記録帳モーダルを描画する
 * @param {HTMLElement} container
 * @param {object} state
 * @param {{ onClose?: Function }} [handlers]
 */
export function renderEncyclopediaModal(container, state, handlers = {}) {
  const tabs = [
    { id: "monsters", label: "👾 魔物" },
    { id: "items", label: "💎 装備" },
    { id: "events", label: "🗝 秘宝" },
    { id: "records", label: "📜 記録" }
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
}
