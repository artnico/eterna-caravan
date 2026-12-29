/**
 * パーティ・装備タブのUIビュー
 * メンバー切替・陣形設定・装備9スロット着脱・インベントリ（部位別＋種別2階層タブ）
 */

import { getJobById } from "../../data/jobs.js";
import { getRaceById } from "../../data/races.js";
import {
  EQUIP_SLOTS,
  RARITY_META,
  NON_ELEMENTAL_WEAPON_CONFIG,
  isNonElementalMainWeapon,
  getWeaponHandedness,
  getWeaponHandBadgeLabel,
  getSubWeaponRestrictionLabel,
  formatModifierLabelValue,
  formatEquipmentName,
  getEquipmentElement,
  getMaterialById,
  getAffixById
} from "../../data/items.js";
import { getSkillById, ELEMENT_LABELS } from "../../data/skills.js";
import { PARTY_LIMITS, MAX_PRESETS_PER_CHAR, getScoutOriginProfile } from "../../data/companions.js";
import { getEquipmentSetForItem } from "../../data/sets.js";
import { getEnhanceEpisodeStatus } from "../engine/companionEngine.js";
import {
  STAT_KEYS,
  calculateCharacterStats,
  getAllMembers,
  getCompletedExpeditionCount,
  getMemberExpedition,
  getRequiredExp,
  isTavernUnlocked
} from "../state.js";
import {
  canEquipWeapon,
  getEquipIncompatibilityReason,
  getEquipmentBreakdown,
  getBulkSellCandidates,
  getBulkDismantleCandidates,
  getEquipmentAffixIds,
  scoreEquipmentForCharacter
} from "../engine/lootEngine.js";

const STAT_LABELS = {
  HP: "最大HP",
  MP: "最大MP",
  ATK: "物理攻撃",
  DEF: "物理防御",
  MATK: "魔法攻撃",
  MDEF: "魔法防御",
  SPD: "行動速度",
  TEC: "器用",
  LUK: "運"
};

const STAT_DESCRIPTIONS = {
  HP: "最大生命力。回復スキル（割合回復）やポーション回復量にも影響します。",
  MP: "スキル発動に必要な魔力。通常攻撃や防御などで少しずつ回復します。",
  ATK: "物理スキルの威力に影響します（前衛配置時はさらに与ダメ×1.05）。",
  DEF: "物理ダメージの軽減率（80 / (80 + 有効DEF)）に影響します。",
  MATK: "魔法スキルの威力や回復スキルの回復量、魔剣技の複合火力に影響します。",
  MDEF: "魔法ダメージの軽減率（80 / (80 + 有効MDEF)）に影響します。",
  SPD: "戦闘タイムライン（CT）の溜まりやすさに影響します。高いほど行動回数が増えます。",
  TEC: "状態異常の付与成功率（最大+20%）と会心率（TEC×0.15%）を高めます。",
  LUK: "装備ドロップ率・レア度UP・レア素材率・会心率（LUK×0.1%）・宝箱の罠回避を高めます。"
};

const SPECIAL_DERIVED_DEFS = [
  { prop: "assistExtraHits", modKey: "assist_extra_hits", capKey: "assistExtraHits", capPrefix: "+", capUnit: "回" },
  { prop: "reactionDmgPct", modKey: "reaction_dmg_pct" },
  { prop: "defPenPct", modKey: "def_pen_pct", cap: 60, capKey: "defPenPct" },
  { prop: "lifestealPct", modKey: "lifesteal_pct", cap: 35 },
  { prop: "lifestealCapBonusPct", modKey: "lifesteal_cap_pct", cap: 32, capKey: "lifestealCapBonusPct" },
  { prop: "dmgCutPct", modKey: "dmg_cut_pct", cap: 55 },
  { prop: "statusResistPct", modKey: "status_resist_pct", cap: 85 },
  { prop: "mpCostCutPct", modKey: "mp_cost_cut_pct", cap: 60, capKey: "mpCostCutPct" },
  { prop: "initCtPct", modKey: "init_ct_pct", cap: 80 },
  { prop: "hpRegenPct", modKey: "hp_regen_pct", cap: 25 },
  { prop: "mpRegenFlat", modKey: "mp_regen_flat" },
  { prop: "counterPct", modKey: "counter_pct", cap: 60 },
  { prop: "chainCounterPct", modKey: "chain_counter_pct", cap: 80, capKey: "chainCounterPct" },
  { prop: "coverPct", modKey: "cover_pct", cap: 60, capKey: "coverPct" },
  { prop: "thornsPct", modKey: "thorns_pct", cap: 50, capKey: "thornsPct" },
  { prop: "bossDmgPct", modKey: "boss_dmg_pct" },
  { prop: "healPowerPct", modKey: "heal_power_pct" },
  { prop: "expGainPct", modKey: "exp_gain_pct", cap: 100 },
  { prop: "goldGainPct", modKey: "gold_gain_pct", cap: 100 }
];

let activeMemberId = null;
let activeInventoryTab = "equipment"; // equipment | materials | keyItems
let activeEquipSlot = "main_weapon";
let activeSubCategory = null;
let selectedStatKey = null;
let bulkSellRarity = "common";
let invFilterFlag = "all"; // all | unique | locked | set | affixed | equipable
let invFilterRarity = "all"; // all | common | magic | rare | epic | legendary
let invSortBy = "rarity"; // rarity | score | enhance | price | newest
let presetsExpanded = false;
let lastActionFeedback = "";
const expandedEquipUids = new Set();

/**
 * 選択されたステータスの内訳カードHTMLを生成する
 * @param {string|null} statKey
 * @param {object} stats
 * @returns {string}
 */
function renderStatBreakdown(statKey, stats) {
  if (!statKey || !stats?.breakdown) return "";

  if (statKey === "derived") {
    const d = stats.breakdown.derived;
    if (!d) return "";
    const elemChips = Object.entries(d.elementDmgPct || {})
      .filter(([, val]) => val > 0)
      .map(([el, val]) => `<span class="chip">${ELEMENT_LABELS[el] || el}属性 +${val}%</span>`)
      .join("");

    const specialChips = SPECIAL_DERIVED_DEFS.filter((def) => (d[def.prop] || 0) > 0)
      .map((def) => {
        const val = d[def.prop];
        const dynCap = def.capKey && d.caps?.[def.capKey] !== undefined ? d.caps[def.capKey] : def.cap;
        const capLabel =
          dynCap !== undefined
            ? `上限${def.capPrefix || ""}${dynCap}${def.capUnit || "%"}`
            : "";
        return `<span class="chip">${formatModifierLabelValue(def.modKey, val)}${
          capLabel ? `<span class="hint-text">(${capLabel})</span>` : ""
        }</span>`;
      })
      .join("");

    return `
      <div class="stat-breakdown-card">
        <div class="section-header-row">
          <strong>戦闘派生ステータスの内訳</strong>
          <button type="button" class="btn btn-mini" id="btn-close-stat-breakdown">閉じる</button>
        </div>
        <p class="hint-text" style="margin:3px 0 6px;">器用(TEC)・運(LUK)・装備OP・パッシブで伸びる戦闘系の特殊補正です。</p>
        <div class="breakdown-list">
          <div class="breakdown-row">
            <span>会心率</span>
            <strong>${d.critRate}% <span class="hint-text">(基礎${d.baseCrit}% + 器用${d.tecCrit}% + 運${d.lukCrit}% + 装備${d.equipCrit}%)</span></strong>
          </div>
          <div class="breakdown-row">
            <span>会心ダメージ倍率</span>
            <strong>×${d.critMult} <span class="hint-text">(基礎×${d.baseCritMult.toFixed(1)} + 装備+${d.equipCritDmgPct}%)</span></strong>
          </div>
          <div class="breakdown-row">
            <span>追撃発生率</span>
            <strong>${d.followUpPct}% <span class="hint-text">(上限${d.caps?.followUpPct || 80}%)</span></strong>
          </div>
          <div class="breakdown-row">
            <span>状態異常付与ボーナス</span>
            <strong>+${d.statusChanceBonusPct}% <span class="hint-text">(器用+${d.tecStatusBonus}% + 装備+${d.equipStatusChancePct}%)</span></strong>
          </div>
          <div class="breakdown-row">
            <span>討伐時回復</span>
            <strong>+${d.onKillHealPct}%</strong>
          </div>
        </div>
        <div class="breakdown-subblock">
          <div class="breakdown-subhead">特殊能力・ビルド補正（装備OP）</div>
          <div class="breakdown-chips">
            ${specialChips || `<span class="hint-text" style="margin:0;">特殊OP付き装備を装着するとここに反映されます。</span>`}
          </div>
        </div>
        <div class="breakdown-chips" style="margin-top:6px;">
          <span class="hint-text" style="margin:0;">属性与ダメ補正：</span>
          ${elemChips || `<span class="hint-text" style="margin:0;">なし</span>`}
        </div>
      </div>
    `;
  }

  const info = stats.breakdown[statKey];
  if (!info) return "";
  const label = STAT_LABELS[statKey] || statKey;

  const masteryChips =
    info.masterySources.length > 0
      ? info.masterySources
          .map((m) => `<span class="chip">${m.name}(R.${m.rank}) +${m.value}</span>`)
          .join("")
      : `<span class="hint-text" style="margin:0;">なし</span>`;

  const equipChips =
    info.equipSources.length > 0
      ? info.equipSources
          .map((e) => `<span class="chip">${e.name} ${e.value >= 0 ? "+" : ""}${e.value}</span>`)
          .join("")
      : `<span class="hint-text" style="margin:0;">なし</span>`;

  const pctDetails = [];
  if (info.equipPct) pctDetails.push(`装備OP +${info.equipPct}%`);
  if (info.passivePct) pctDetails.push(`パッシブ +${info.passivePct}%`);
  if (info.jobMasterPct) pctDetails.push(`ジョブMASTER +${info.jobMasterPct}%`);
  const pctDetailStr = pctDetails.length > 0 ? ` (${pctDetails.join(" / ")})` : "";

  const pctFactor = (1 + info.totalPct / 100).toFixed(2);
  const rawTotal = info.base + info.levelGrowth;

  const extraEffectHtml =
    statKey === "LUK"
      ? `
      <div class="breakdown-subblock">
        <div class="breakdown-subhead">運(LUK)によるトレハン補正（個人分）</div>
        <div class="breakdown-row">
          <span>装備ドロップ率</span>
          <strong>+${info.totalDropRatePct}% <span class="hint-text">(運+${info.lukDropPct}% + 装備+${info.otherDropPct}%)</span></strong>
        </div>
        <div class="breakdown-row">
          <span>レア度UP</span>
          <strong>+${info.totalRarityUpPct}% <span class="hint-text">(運+${info.lukRarityUpPct}% + 装備+${info.otherRarityUpPct}%)</span></strong>
        </div>
        <div class="breakdown-row">
          <span>レア素材獲得率</span>
          <strong>+${info.totalRareMaterialPct}% <span class="hint-text">(運+${info.lukRareMatPct}%)</span></strong>
        </div>
        <div class="hint-text" style="margin:4px 0 0;">🌐 キャラバン共有熟練度はパーティ全体で1回だけ加算（ドロップ・レア度・レア素材・獲得Gの4倍化を防止）。</div>
      </div>
    `
      : statKey === "TEC"
      ? `
      <div class="breakdown-subblock">
        <div class="breakdown-row">
          <span>状態異常付与ボーナス</span>
          <strong>+${info.totalStatusChanceBonusPct}% <span class="hint-text">(器用+${info.tecStatusBonus}% + 装備+${info.equipStatusChancePct}%)</span></strong>
        </div>
      </div>
    `
      : "";

  return `
    <div class="stat-breakdown-card">
      <div class="section-header-row">
        <strong>${label} (${statKey})：${info.final}</strong>
        <button type="button" class="btn btn-mini" id="btn-close-stat-breakdown">閉じる</button>
      </div>
      <p class="hint-text" style="margin:3px 0 6px;">${STAT_DESCRIPTIONS[statKey] || ""}</p>
      <div class="breakdown-list">
        <div class="breakdown-row">
          <span>初期値 ＋ Lv成長</span>
          <strong>${info.base} + ${info.levelGrowth} = ${rawTotal}</strong>
        </div>
        <div class="breakdown-row">
          <span>熟練度ボーナス合計</span>
          <strong>+${info.masteryTotal}</strong>
        </div>
        <div class="breakdown-chips">${masteryChips}</div>
        <div class="breakdown-row">
          <span>装備固定値合計</span>
          <strong>+${info.equipFlat}</strong>
        </div>
        <div class="breakdown-chips">${equipChips}</div>
        <div class="breakdown-row">
          <span>ジョブ補正（${info.jobName}）</span>
          <strong>×${info.jobMult.toFixed(2)}</strong>
        </div>
        <div class="breakdown-row">
          <span>％補正（装備OP・パッシブ・MASTER）</span>
          <strong>+${info.totalPct}%${pctDetailStr}</strong>
        </div>
      </div>
      ${extraEffectHtml}
      <div class="breakdown-formula">
        (${rawTotal} + 熟練${info.masteryTotal} + 装備${info.equipFlat}) × ${info.jobMult.toFixed(2)} × ${pctFactor} ＝ <strong>${info.final}</strong>
      </div>
    </div>
  `;
}

/**
 * 装備アイテムのステータス・OP要約文字列を生成する
 * @param {object} item
 * @returns {string}
 */
function formatEquipDetails(item) {
  if (!item) return "";
  const parts = [];
  for (const [k, v] of Object.entries(item.stats || {})) {
    if (v) parts.push(`${k}+${v}`);
  }
  for (const [k, v] of Object.entries(item.modifiers || {})) {
    if (v) parts.push(formatModifierLabelValue(k, v));
  }
  if (item.grant_skill_id) {
    const sk = getSkillById(item.grant_skill_id);
    if (sk) parts.push(`固有技:${sk.name}`);
  }
  return parts.join(" / ");
}

/**
 * ステータスとモディファイアオブジェクトを "ATK+5 / 会心率+3%" 形式へ整形する
 * @param {Record<string, number>|null} statsObj
 * @param {Record<string, number>|null} modsObj
 * @returns {string}
 */
function formatStatModPairs(statsObj, modsObj) {
  const parts = [];
  for (const [k, v] of Object.entries(statsObj || {})) {
    if (v) parts.push(`${k}+${v}`);
  }
  for (const [k, v] of Object.entries(modsObj || {})) {
    if (v) parts.push(formatModifierLabelValue(k, v));
  }
  return parts.join(" / ");
}

/**
 * メイン武器の付与属性バッジHTMLを返す（無属性時は空文字）
 * @param {object|null|undefined} item
 * @returns {string}
 */
export function formatEquipElementBadge(item) {
  const el = getEquipmentElement(item);
  if (!el || el === "none") return "";
  return `<span class="badge-elem elem-${el}">${ELEMENT_LABELS[el] || el}</span>`;
}

/**
 * 装備のステータス・OP表示（簡易1行 ⇔ 由来別詳細内訳）HTMLを生成する
 * @param {object} item
 * @param {boolean} isDetailed
 * @param {{ interactive?: boolean, align?: "left"|"right" }} [options]
 * @returns {string}
 */
/**
 * インベントリ装備と選択中キャラの現在装備（同部位）とのステータス差分チップHTMLを生成する
 * @param {object} character
 * @param {object} item
 * @returns {string}
 */
function buildEquipDiffChipsHtml(character, item) {
  if (!character || !item) return "";
  let compareItem = null;
  if (item.slot === "accessory_a" || item.slot === "accessory_b") {
    const eqA = character.equipment?.accessory_a || null;
    const eqB = character.equipment?.accessory_b || null;
    if (!eqA || !eqB) {
      compareItem = null;
    } else {
      const scoreA = scoreEquipmentForCharacter(character, eqA);
      const scoreB = scoreEquipmentForCharacter(character, eqB);
      compareItem = scoreA <= scoreB ? eqA : eqB;
    }
  } else {
    compareItem = character.equipment?.[item.slot] || null;
  }

  if (!compareItem) {
    return `<div class="equip-diff-row"><span class="diff-chip diff-chip-new">✨ 新規装備（空き枠）</span></div>`;
  }

  const curStats = compareItem.stats || compareItem.base_stats || {};
  const newStats = item.stats || item.base_stats || {};
  const chips = [];
  for (const key of STAT_KEYS) {
    const diff = (Number(newStats[key]) || 0) - (Number(curStats[key]) || 0);
    if (diff === 0) continue;
    const cls = diff > 0 ? "diff-chip-up" : "diff-chip-down";
    const sign = diff > 0 ? "+" : "";
    chips.push(`<span class="diff-chip ${cls}">${key} ${sign}${diff}</span>`);
  }
  if (chips.length === 0) {
    return `<div class="equip-diff-row"><span class="diff-chip">ステ差分 ±0</span></div>`;
  }
  return `<div class="equip-diff-row">${chips.join("")}</div>`;
}

/**
 * 装備カード用のセット名バッジHTMLを返す
 * @param {object|null} item
 * @param {Array<object>} [activeSets=[]]
 * @returns {string}
 */
function formatEquipSetBadge(item, activeSets = []) {
  const setDef = getEquipmentSetForItem(item);
  if (!setDef) return "";
  const activeEntry = activeSets.find((e) => e.set.id === setDef.id);
  const countText = activeEntry ? ` ${activeEntry.count}` : "";
  return `<span class="badge badge-set">${setDef.icon}${setDef.name}${countText}</span>`;
}

export function renderEquipStatsBlock(item, isDetailed, options = {}) {
  if (!item) return "";
  const interactive = options.interactive !== false && Boolean(item.uid);
  const alignClass = options.align === "right" ? "align-right" : "align-left";

  if (!isDetailed) {
    const summary = formatEquipDetails(item);
    if (!summary) return "";
    if (!interactive) {
      return `<div class="equip-item-stats ${alignClass}">${summary}</div>`;
    }
    return `
      <button type="button" class="equip-stats-toggle ${alignClass}" data-toggle-equip-uid="${item.uid}" title="タップして内訳を表示">
        <span class="equip-item-stats">${summary}</span>
        <span class="equip-toggle-caret">▾</span>
      </button>
    `;
  }

  const bd = getEquipmentBreakdown(item);
  const rows = [];

  const baseParts = [];
  const seenBaseKeys = new Set();
  for (const [k, rawVal] of Object.entries(bd.baseStats || {})) {
    const baseVal = Number(rawVal) || 0;
    const enh = bd.enhanceDiffStats?.[k] || 0;
    if (!baseVal && !enh) continue;
    seenBaseKeys.add(k);
    baseParts.push(
      enh > 0
        ? `${k}+${baseVal + enh} <span class="eq-enh-note">(強化+${enh})</span>`
        : `${k}+${baseVal}`
    );
  }
  for (const [k, enhVal] of Object.entries(bd.enhanceDiffStats || {})) {
    if (seenBaseKeys.has(k) || !enhVal) continue;
    baseParts.push(`${k}+${enhVal} <span class="eq-enh-note">(強化+${enhVal})</span>`);
  }
  for (const [k, v] of Object.entries(bd.baseMods || {})) {
    if (v) baseParts.push(formatModifierLabelValue(k, v));
  }
  if (baseParts.length > 0) {
    rows.push({ cls: "eq-tag-base", label: "基礎", text: baseParts.join(" / ") });
  }

  if (bd.prefix) {
    const pText = formatStatModPairs(bd.prefix.stats, bd.prefix.modifiers);
    rows.push({
      cls: "eq-tag-prefix",
      label: bd.prefix.name,
      text: pText || (!bd.hasExactSources ? "銘あり（数値は基礎へ合算）" : "補正なし")
    });
  }

  if (bd.suffix) {
    const sText = formatStatModPairs(bd.suffix.stats, bd.suffix.modifiers);
    rows.push({
      cls: "eq-tag-suffix",
      label: bd.suffix.name,
      text: sText || (!bd.hasExactSources ? "銘あり（数値は基礎へ合算）" : "補正なし")
    });
  }

  if (bd.extraOps.length > 0) {
    const extraText = bd.extraOps
      .map((op) =>
        op.type === "stat" ? `${op.key}+${op.value}` : formatModifierLabelValue(op.key, op.value)
      )
      .join(" / ");
    rows.push({ cls: "eq-tag-extra", label: "ランダムOP", text: extraText });
  }

  const uniqueParts = [];
  if (item.unique_effect?.description) {
    uniqueParts.push(`✦ ${item.unique_effect.description}`);
  }
  if (item.grant_skill_id) {
    const sk = getSkillById(item.grant_skill_id);
    if (sk) {
      uniqueParts.push(`固有技: ${sk.name}${sk.description ? `（${sk.description}）` : ""}`);
    }
  }
  if (uniqueParts.length > 0) {
    rows.push({ cls: "eq-tag-unique", label: "固有", text: uniqueParts.join(" / ") });
  }

  if (isNonElementalMainWeapon(item)) {
    const enhPct = Math.round((NON_ELEMENTAL_WEAPON_CONFIG.enhanceGrowthMult - 1) * 100);
    rows.push({
      cls: "eq-tag-base",
      label: "無属性",
      text: `無属性攻撃ダメ+${NON_ELEMENTAL_WEAPON_CONFIG.pureDamageBonusPct}% / 防御貫通+${NON_ELEMENTAL_WEAPON_CONFIG.pureDefIgnorePct}% / 鍛冶伸び+${enhPct}%`
    });
  }

  if (rows.length === 0) return "";

  const rowsHtml = rows
    .map(
      (r) => `
        <div class="equip-breakdown-row">
          <span class="eq-tag ${r.cls}">${r.label}</span>
          <span class="eq-val">${r.text}</span>
        </div>
      `
    )
    .join("");

  if (!interactive) {
    return `<div class="equip-breakdown-list ${alignClass}">${rowsHtml}</div>`;
  }

  return `
    <button type="button" class="equip-stats-toggle equip-stats-toggle-open ${alignClass}" data-toggle-equip-uid="${item.uid}" title="タップして簡易表示に戻す">
      <div class="equip-breakdown-list">
        ${rowsHtml}
      </div>
      <span class="equip-toggle-caret">▴</span>
    </button>
  `;
}

/**
 * パーティ・装備画面を描画する
 * @param {HTMLElement} container
 * @param {object} state
 * @param {object} [handlers]
 */
export function renderPartyView(container, state, handlers = {}) {
  const activeParty = state.party || [];
  const reserveParty = state.reserveParty || [];
  const allMembers = getAllMembers(state);
  let selectedChar = allMembers.find((c) => c.id === activeMemberId);
  if (!selectedChar) {
    selectedChar = activeParty[0] || allMembers[0];
    activeMemberId = selectedChar ? selectedChar.id : null;
  }

  const isReserveSelected = reserveParty.some((c) => c.id === selectedChar?.id);
  const activeExpedition = selectedChar ? getMemberExpedition(state, selectedChar.id) : null;
  const isOnExpedition = Boolean(activeExpedition);
  const onExpeditionCount = reserveParty.filter((c) => Boolean(getMemberExpedition(state, c.id))).length;
  const completedExpeditions = getCompletedExpeditionCount(state);

  const memberTabsHtml =
    allMembers.length > 1
      ? `<div class="member-tabs">${activeParty
          .map((c) => {
            const j = getJobById(c.jobId);
            const jLv = c.jobLevels?.[c.jobId]?.level || 1;
            return `
              <button type="button" class="member-tab-btn ${
                c.id === selectedChar.id ? "active" : ""
              }" data-member-id="${c.id}">
                <span>${c.name} <span class="char-lv-inline">Lv.${c.level}</span></span>
                <span class="hint-text">${j ? j.name : ""} <span class="job-lv-inline">JLv.${jLv}</span></span>
              </button>
            `;
          })
          .join("")}</div>`
      : "";

  const reserveTabsHtml =
    reserveParty.length > 0
      ? `
        <div class="reserve-member-section">
          <div class="reserve-section-label">控えメンバー（${reserveParty.length} / ${PARTY_LIMITS.maxReserveParty}人）</div>
          <div class="member-tabs member-tabs-wrap">
            ${reserveParty
              .map((c) => {
                const j = getJobById(c.jobId);
                const jLv = c.jobLevels?.[c.jobId]?.level || 1;
                const exp = getMemberExpedition(state, c.id);
                const statusLabel = exp ? (exp.completed ? "🎁帰還" : "🧭遠征中") : "待機";
                return `
                  <button type="button" class="member-tab-btn member-tab-reserve ${
                    c.id === selectedChar.id ? "active" : ""
                  }" data-member-id="${c.id}">
                    <span>${c.name} <span class="char-lv-inline">Lv.${c.level}</span></span>
                    <span class="hint-text">${j ? j.name : ""} <span class="job-lv-inline">JLv.${jLv}</span>・${statusLabel}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      `
      : "";

  const returnedExpeditionBannerHtml =
    completedExpeditions > 0
      ? `
        <div class="expedition-return-banner">
          <span>🧭 帰還完了の遠征隊が <strong>${completedExpeditions}隊</strong> あります！</span>
          <button type="button" class="btn btn-mini btn-primary" id="btn-goto-tavern">酒場で受取</button>
        </div>
      `
      : "";

  const job = getJobById(selectedChar.jobId);
  const currentJobLv = selectedChar.jobLevels?.[selectedChar.jobId]?.level || 1;
  const stats = calculateCharacterStats(selectedChar);
  const activeSpecialCount = SPECIAL_DERIVED_DEFS.filter(
    (def) => (stats.breakdown?.derived?.[def.prop] || 0) > 0
  ).length;
  const reqExp = getRequiredExp(selectedChar.level);
  const expPct = Math.min(100, Math.floor((selectedChar.exp / reqExp) * 100));

  const statCells = STAT_KEYS.map(
    (key) => `
      <button
        type="button"
        class="stat-box stat-box-btn ${selectedStatKey === key ? "active" : ""}"
        data-stat-key="${key}"
      >
        <span class="stat-label">${STAT_LABELS[key]} <span class="stat-code">${key}</span></span>
        <span class="stat-value">${stats[key]}</span>
      </button>
    `
  ).join("");

  const globalDetailed = Boolean(state.settings?.showEquipDetailBreakdown);
  const isItemDetailed = (item) =>
    item?.uid
      ? globalDetailed
        ? !expandedEquipUids.has(item.uid)
        : expandedEquipUids.has(item.uid)
      : globalDetailed;

  const equipRows = EQUIP_SLOTS.map((slot) => {
    const item = selectedChar.equipment?.[slot.id] || null;
    const detailed = item ? isItemDetailed(item) : false;
    const itemStatsHtml = item ? renderEquipStatsBlock(item, detailed, { align: "left" }) : "";
    const rMeta = item ? RARITY_META[item.rarity] || RARITY_META.common : null;
    const handOrRuleLabel = item
      ? slot.id === "main_weapon"
        ? getWeaponHandBadgeLabel(item)
        : slot.id === "sub_weapon"
          ? getSubWeaponRestrictionLabel(item)
          : ""
      : "";
    let emptyText = "未装備";
    if (!item && slot.id === "sub_weapon") {
      const mainHanded = getWeaponHandedness(selectedChar.equipment?.main_weapon);
      if (mainHanded === "two_hand") emptyText = "両手武器装備中（サブ不可）";
      else if (mainHanded === "two_hand_bow") emptyText = "未装備（矢筒のみ装備可）";
      else if (mainHanded === "two_hand_gun") emptyText = "未装備（弾倉のみ装備可）";
    }

    const badgeParts = [
      handOrRuleLabel ? `<span class="badge badge-subtle">${handOrRuleLabel}</span>` : "",
      item ? formatEquipElementBadge(item) : "",
      item ? formatEquipSetBadge(item, stats.activeSets || []) : "",
      item?.grant_skill_id ? `<span class="badge badge-eq-skill">⚡固有技</span>` : "",
      item?.isAlchemized ? `<span class="badge badge-alchemy">⚗️錬成</span>` : "",
      item?.isUniqueDrop ? `<span class="badge badge-unique">★固有</span>` : ""
    ].filter(Boolean);
    const badgesHtml =
      badgeParts.length > 0 ? `<div class="equip-item-badges">${badgeParts.join("")}</div>` : "";

    const isSlotPinned = Boolean(selectedChar.pinnedEquipSlots?.[slot.id]);
    return `
      <div class="equip-slot-row ${isSlotPinned ? "slot-pinned" : ""}">
        <div class="equip-slot-header">
          <div class="equip-slot-label-wrap">
            <span class="equip-slot-name">${slot.label}</span>
            <button
              type="button"
              class="btn-slot-pin ${isSlotPinned ? "pinned" : ""}"
              data-char-id="${selectedChar.id}"
              data-slot-id="${slot.id}"
              title="${isSlotPinned ? "固定解除（おすすめ装備の対象に戻す）" : "この部位を固定（おすすめ装備で変更しない）"}"
            >📌${isSlotPinned ? "固定中" : ""}</button>
          </div>
          ${
            item
              ? `<div class="equip-slot-actions">
                  <button type="button" class="btn btn-mini btn-lock-toggle ${item.locked ? "locked" : ""}" data-uid="${item.uid}" title="${item.locked ? "ロック解除" : "売却保護ロック"}">${item.locked ? "🔒" : "🔓"}</button>
                  <button type="button" class="btn btn-mini btn-unequip" data-char-id="${selectedChar.id}" data-slot-id="${slot.id}" ${
                    isOnExpedition ? "disabled" : ""
                  }>外す</button>
                </div>`
              : ""
          }
        </div>
        <div class="equip-item-info">
          <span class="equip-item-name ${item ? "rarity-" + item.rarity : "empty-slot"}">
            ${item ? `[${rMeta.label}] ${formatEquipmentName(item)}` : emptyText}
          </span>
          ${badgesHtml}
          ${itemStatsHtml}
          ${
            !detailed && item?.unique_effect?.description
              ? `<span class="equip-unique-desc">✦ ${item.unique_effect.description}</span>`
              : ""
          }
        </div>
      </div>
    `;
  }).join("");

  const inventoryHtml = renderInventorySection(state, selectedChar, isOnExpedition);

  const originLabel =
    selectedChar.originRegionId && !selectedChar.isNamed
      ? `<div class="hint-text" style="margin:3px 0 0;">出身：${getScoutOriginProfile(selectedChar.originRegionId).label}（オリジナル仲間）</div>`
      : "";
  const passiveLabel = selectedChar.isNamed ? "固有パッシブ" : "素質パッシブ";
  const awakenedTag = stats.innatePassive?.isAwakened
    ? `<span class="badge badge-master" style="margin-right:4px;">✨真覚醒</span>`
    : "";
  let episodeBannerHtml = "";
  const epStatus = getEnhanceEpisodeStatus(state, selectedChar);
  if (epStatus.hasEpisode) {
    if (epStatus.awakened) {
      episodeBannerHtml = `
        <div class="episode-action-row">
          <span class="hint-text" style="margin:0;">✨ 強化エピソード『${epStatus.episode.title}』完了</span>
          <button type="button" class="btn btn-mini btn-open-episode" data-char-id="${selectedChar.id}">📖 回想</button>
        </div>
      `;
    } else if (epStatus.unlocked) {
      episodeBannerHtml = `
        <div class="episode-action-row episode-ready-row">
          <strong>✨ 強化エピソード解放！</strong>
          <button type="button" class="btn btn-small btn-primary btn-open-episode" data-char-id="${selectedChar.id}">『${epStatus.episode.title}』を読む</button>
        </div>
      `;
    } else {
      const reqChips = epStatus.requirements
        .map((r) => `<span class="req-chip ${r.met ? "req-met" : ""}">${r.label}</span>`)
        .join("");
      episodeBannerHtml = `
        <div class="episode-cond-wrap">
          <span class="hint-text" style="margin:0;">🔒 強化エピソード条件：</span>
          <div class="req-list">${reqChips}</div>
        </div>
      `;
    }
  }
  const raceDef = getRaceById(selectedChar.raceId);
  const raceBadgeHtml = raceDef
    ? `<span class="badge badge-race">${raceDef.icon} ${raceDef.name}</span>`
    : "";
  const raceSkillsHtml = raceDef
    ? `
      <div class="race-skills-card">
        <div class="section-header-row" style="margin-bottom:4px;">
          <strong style="font-size:11.5px;">🧬 種族【${raceDef.icon} ${raceDef.name}】の段階特性</strong>
          <span class="hint-text" style="margin:0;">Lv.5 / 25 / 50 / 75 解放</span>
        </div>
        ${
          raceDef.masteryAffinity?.label
            ? `<div class="hint-text" style="margin:0 0 4px;">📘 得意熟練度：<span class="chip">${raceDef.masteryAffinity.label}</span></div>`
            : ""
        }
        <div class="race-skills-list">
          ${(raceDef.skills || [])
            .map((rs) => {
              const unlocked = (selectedChar.level || 1) >= rs.unlockLevel;
              const isCapstone = Boolean(rs.race_gimmick || rs.cap_bonuses);
              return `
                <div class="race-skill-row ${unlocked ? "" : "locked"}">
                  <span class="race-skill-lv">${unlocked ? "✓" : "🔒"} Lv.${rs.unlockLevel}</span>
                  <span class="race-skill-body"><strong>${rs.name}${isCapstone ? "（極致）" : ""}</strong>：${rs.description}</span>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    `
    : "";
  const innateHtml = stats.innatePassive
    ? `<div class="innate-passive-banner">✦ ${awakenedTag}${passiveLabel}【${stats.innatePassive.name}】：${stats.innatePassive.description}</div>${raceSkillsHtml}${episodeBannerHtml}${originLabel}`
    : `${raceSkillsHtml}${episodeBannerHtml}${originLabel}`;

  let formationActionHtml = "";
  if (isOnExpedition) {
    formationActionHtml = `<div class="expedition-lock-banner">🧭 遠征中（${activeExpedition.progressBattles} / ${activeExpedition.requiredBattles}戦）— 帰還まで編成・装備変更不可</div>`;
  } else if (!isReserveSelected) {
    if (selectedChar.id === "hero_allen") {
      formationActionHtml = `<div class="formation-action-row"><span class="badge">★ 旅団リーダー（一軍固定）</span></div>`;
    } else if (activeParty.length > 1) {
      formationActionHtml = `
        <div class="formation-action-row">
          <span class="hint-text" style="margin:0;">一軍に編成中</span>
          <button type="button" class="btn btn-mini" id="btn-move-to-reserve" data-char-id="${selectedChar.id}">控えへ移動</button>
        </div>
      `;
    }
  } else {
    const swapCandidates = activeParty.filter((c) => c.id !== "hero_allen");
    const canMoveDirect = activeParty.length < PARTY_LIMITS.maxActiveParty;
    const dismissBtnHtml = !selectedChar.isNamed
      ? `<button type="button" class="btn btn-mini btn-danger" id="btn-dismiss-companion" data-char-id="${selectedChar.id}">お別れ</button>`
      : "";
    if (canMoveDirect) {
      formationActionHtml = `
        <div class="formation-action-row">
          <span class="badge badge-subtle">控え待機中</span>
          <div class="btn-group">
            <button type="button" class="btn btn-mini btn-primary" id="btn-move-to-active" data-char-id="${selectedChar.id}">一軍へ編成</button>
            ${dismissBtnHtml}
          </div>
        </div>
      `;
    } else {
      const swapOpts = swapCandidates
        .map((c) => `<option value="${c.id}">${c.name}（Lv.${c.level}）</option>`)
        .join("");
      formationActionHtml = `
        <div class="formation-action-row">
          <div class="btn-group" style="flex-wrap:wrap;">
            <select id="select-swap-target" class="strategy-select" aria-label="入れ替え対象">
              ${swapOpts}
            </select>
            <button type="button" class="btn btn-mini btn-primary" id="btn-swap-to-active" data-char-id="${selectedChar.id}">一軍と入替</button>
          </div>
          ${dismissBtnHtml}
        </div>
      `;
    }
  }

  container.innerHTML = `
    <div class="stack-layout">
      <section class="card info-strip">
        <div>一軍：<strong>${activeParty.length} / ${PARTY_LIMITS.maxActiveParty}人</strong> ｜ 控え：<strong>${reserveParty.length} / ${PARTY_LIMITS.maxReserveParty}人</strong>${
          onExpeditionCount > 0 ? `（うち遠征中 <strong>${onExpeditionCount}人</strong>）` : ""
        }</div>
        <div class="hint-text">${
          isTavernUnlocked(state)
            ? "控えメンバーは「街・ギルド ＞ 酒場」で遠征（戦闘回数連動）へ派遣できます。"
            : "砂塵の皇国ザハール到達で『酒場スカウト＆控え遠征』が解放されます。"
        }</div>
      </section>
      ${returnedExpeditionBannerHtml}
      ${memberTabsHtml}
      ${reserveTabsHtml}
      ${lastActionFeedback ? `<div class="feedback-banner">${lastActionFeedback}</div>` : ""}

      <section class="card">
        <div class="party-char-header">
          <div class="party-char-identity">
            <div class="party-char-title-line">
              <span class="row-tag">${isReserveSelected ? "控え" : selectedChar.row === "front" ? "前衛" : "後衛"}</span>
              <strong class="party-char-name">${selectedChar.name}</strong>
              <button type="button" class="btn btn-mini btn-rename-inline" id="btn-rename-char" data-char-id="${selectedChar.id}" title="名前を変更">✏️</button>
              <span class="party-char-lv">Lv.${selectedChar.level}</span>
            </div>
            <div class="party-char-job-line">
              ${raceBadgeHtml}
              <span class="party-char-job">${job ? job.name : "冒険者"}</span>
              <span class="badge badge-job-lv">JLv.${currentJobLv}</span>
            </div>
          </div>
          <div class="btn-group">
            <button type="button" class="btn btn-mini" id="btn-toggle-row" data-char-id="${selectedChar.id}" ${
              isOnExpedition ? "disabled" : ""
            }>
              ${selectedChar.row === "front" ? "後衛へ" : "前衛へ"}
            </button>
          </div>
        </div>
        ${innateHtml}
        ${formationActionHtml}
        <div class="bar-wrap">
          <div class="bar-label">
            <span>キャラEXP</span>
            <span>${selectedChar.exp} / ${reqExp} (${expPct}%)</span>
          </div>
          <div class="bar-track"><div class="bar-fill bar-exp" style="width:${expPct}%"></div></div>
        </div>

        <div class="sub-heading-row" style="margin-top:10px;margin-bottom:6px;border-bottom:1px solid var(--border-color);padding-bottom:3px;">
          <h3 class="sub-heading" style="margin:0;border:none;padding:0;">基礎ステータス（タップで内訳）</h3>
          <span class="hint-text" style="margin:0;">ドロップ・異常付与も確認可</span>
        </div>
        <div class="stats-grid">
          ${statCells}
        </div>
        <button
          type="button"
          class="derived-strip-btn ${selectedStatKey === "derived" ? "active" : ""}"
          data-stat-key="derived"
        >
          <span>会心 <strong>${stats.critRate}%</strong> <span class="hint-text">(×${stats.critMult})</span></span>
          <span>追撃 <strong>${stats.followUpPct}%</strong></span>
          <span>異常 <strong>+${stats.statusChanceBonusPct}%</strong></span>
          <span class="derived-special-count">特殊OP <strong>${activeSpecialCount}種</strong></span>
        </button>
        ${renderStatBreakdown(selectedStatKey, stats)}

        <div class="sub-heading-row" style="margin-top:10px;">
          <button type="button" class="collapsible-header-btn" id="btn-toggle-presets" aria-expanded="${presetsExpanded}" style="padding:2px 0;">
            <span class="sub-heading" style="margin:0;border:none;padding:0;">🎒 マイセット（${(selectedChar.presets || []).filter(Boolean).length}/${MAX_PRESETS_PER_CHAR}）</span>
            <span class="collapsible-caret">${presetsExpanded ? "▴ 閉じる" : "▾ 開く"}</span>
          </button>
        </div>
        <div class="preset-list" ${presetsExpanded ? "" : "hidden"}>
          ${Array.from({ length: MAX_PRESETS_PER_CHAR })
            .map((_, idx) => {
              const p = selectedChar.presets?.[idx];
              const pJob = p ? getJobById(p.jobId) : null;
              return `
                <div class="preset-row">
                  <div class="preset-info">
                    <strong>${p ? p.name : `枠${idx + 1}：空き`}</strong>
                    <div class="hint-text" style="margin:1px 0 0;">${
                      p
                        ? `${pJob ? pJob.name : p.jobId} ／ ${p.row === "front" ? "前衛" : "後衛"} ／ 装備${Object.values(p.equipmentUids || {}).filter(Boolean).length}点`
                        : "現在のジョブ・スキル・装備を保存できます"
                    }</div>
                  </div>
                  <div class="btn-group">
                    ${
                      p
                        ? `<button type="button" class="btn btn-mini btn-primary btn-apply-preset" data-char-id="${selectedChar.id}" data-slot="${idx}" ${isOnExpedition ? "disabled" : ""}>呼出</button><button type="button" class="btn btn-mini btn-rename-preset" data-char-id="${selectedChar.id}" data-slot="${idx}" title="枠名変更">✏️</button>`
                        : ""
                    }
                    <button type="button" class="btn btn-mini btn-save-preset" data-char-id="${selectedChar.id}" data-slot="${idx}">保存</button>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>

        <div class="sub-heading-row">
          <h3 class="sub-heading" style="margin:0;border:none;padding:0;">装備スロット（9枠）</h3>
          <div class="btn-group">
            <button type="button" class="btn btn-mini btn-toggle-equip-detail ${globalDetailed ? "btn-primary" : ""}">
              ${globalDetailed ? "📋 内訳: 詳細" : "📋 内訳: 簡易"}
            </button>
            <button type="button" class="btn btn-mini btn-recommend" id="btn-auto-equip" data-char-id="${selectedChar.id}" ${
              isOnExpedition ? "disabled" : ""
            }>✨ おすすめ装備</button>
          </div>
        </div>
        ${
          (stats.activeSets || []).length > 0
            ? `<div class="active-sets-panel">
                ${(stats.activeSets || [])
                  .map((entry) => {
                    const activeHtml = entry.activeTiers
                      .map(
                        (t) =>
                          `<span class="active-set-tier">[${t.count}部位] ${
                            t.name ? `『${t.name}』 ` : ""
                          }${t.summary}</span>`
                      )
                      .join("");
                    const nextHtml = entry.nextTier
                      ? `<span class="active-set-next">次(${entry.nextTier.count}): ${entry.nextTier.summary}</span>`
                      : "";
                    return `<div class="active-set-row"><strong>${entry.set.icon} ${entry.set.name}</strong> <span class="badge badge-set">${entry.count}部位</span>${activeHtml}${nextHtml}</div>`;
                  })
                  .join("")}
              </div>`
            : ""
        }
        <div class="equip-list">${equipRows}</div>
      </section>

      ${inventoryHtml}
    </div>
  `;

  // メンバー切替
  for (const btn of container.querySelectorAll(".member-tab-btn")) {
    btn.addEventListener("click", () => {
      activeMemberId = btn.dataset.memberId;
      lastActionFeedback = "";
      renderPartyView(container, state, handlers);
    });
  }

  // ステータス・戦闘派生バー内訳トグル
  for (const btn of container.querySelectorAll(".stat-box-btn, .derived-strip-btn")) {
    btn.addEventListener("click", () => {
      const key = btn.dataset.statKey;
      selectedStatKey = selectedStatKey === key ? null : key;
      renderPartyView(container, state, handlers);
    });
  }

  const closeBreakdownBtn = container.querySelector("#btn-close-stat-breakdown");
  if (closeBreakdownBtn) {
    closeBreakdownBtn.addEventListener("click", () => {
      selectedStatKey = null;
      renderPartyView(container, state, handlers);
    });
  }

  // 帰還中遠征バナーの遷移ボタン
  const gotoTavernBtn = container.querySelector("#btn-goto-tavern");
  if (gotoTavernBtn) {
    gotoTavernBtn.addEventListener("click", () => {
      if (handlers.onGotoTownTavern) {
        handlers.onGotoTownTavern();
      }
    });
  }

  // 一軍⇔控え編成・お別れ
  const moveReserveBtn = container.querySelector("#btn-move-to-reserve");
  if (moveReserveBtn) {
    moveReserveBtn.addEventListener("click", () => {
      if (handlers.onMoveToReserve) {
        const res = handlers.onMoveToReserve(moveReserveBtn.dataset.charId);
        lastActionFeedback = res?.message || "";
      }
    });
  }
  const moveActiveBtn = container.querySelector("#btn-move-to-active");
  if (moveActiveBtn) {
    moveActiveBtn.addEventListener("click", () => {
      if (handlers.onMoveToActive) {
        const res = handlers.onMoveToActive(moveActiveBtn.dataset.charId, null);
        lastActionFeedback = res?.message || "";
      }
    });
  }
  const swapActiveBtn = container.querySelector("#btn-swap-to-active");
  if (swapActiveBtn) {
    swapActiveBtn.addEventListener("click", () => {
      const targetSel = container.querySelector("#select-swap-target");
      if (handlers.onMoveToActive && targetSel) {
        const res = handlers.onMoveToActive(swapActiveBtn.dataset.charId, targetSel.value);
        lastActionFeedback = res?.message || "";
      }
    });
  }
  const dismissBtn = container.querySelector("#btn-dismiss-companion");
  if (dismissBtn) {
    dismissBtn.addEventListener("click", () => {
      const ok = window.confirm(
        `${selectedChar.name} とお別れしますか？\n（装着中の全装備は自動的に所持品へ返却されます）`
      );
      if (!ok) return;
      if (handlers.onDismissCompanion) {
        const res = handlers.onDismissCompanion(dismissBtn.dataset.charId);
        lastActionFeedback = res?.message || "";
        activeMemberId = state.party?.[0]?.id || null;
      }
    });
  }

  // 陣形切替
  const toggleRowBtn = container.querySelector("#btn-toggle-row");
  if (toggleRowBtn) {
    toggleRowBtn.addEventListener("click", () => {
      if (handlers.onToggleRow) {
        handlers.onToggleRow(toggleRowBtn.dataset.charId);
        lastActionFeedback = "陣形を変更しました。";
      }
    });
  }

  // ワンボタンおすすめ装備
  const autoEquipBtn = container.querySelector("#btn-auto-equip");
  if (autoEquipBtn) {
    autoEquipBtn.addEventListener("click", () => {
      if (handlers.onAutoEquip) {
        const res = handlers.onAutoEquip(autoEquipBtn.dataset.charId);
        lastActionFeedback = res?.message || "";
      }
    });
  }

  // 装備解除
  for (const btn of container.querySelectorAll(".btn-unequip")) {
    btn.addEventListener("click", () => {
      if (handlers.onUnequip) {
        lastActionFeedback = "装備を外して所持品に戻しました。";
        handlers.onUnequip(btn.dataset.charId, btn.dataset.slotId);
      }
    });
  }

  // インベントリ大タブ切替（装備 / 素材 / 貴重品）
  for (const btn of container.querySelectorAll(".inv-tab-btn")) {
    btn.addEventListener("click", () => {
      activeInventoryTab = btn.dataset.invTab;
      renderPartyView(container, state, handlers);
    });
  }

  // 第1階層：部位スロットタブ切替
  for (const btn of container.querySelectorAll(".slot-tab-btn")) {
    btn.addEventListener("click", () => {
      activeEquipSlot = btn.dataset.slotId;
      activeSubCategory = null;
      renderPartyView(container, state, handlers);
    });
  }

  // 第2階層：同種別サブタブ切替
  for (const btn of container.querySelectorAll(".subcat-tab-btn")) {
    btn.addEventListener("click", () => {
      activeSubCategory = btn.dataset.subcat;
      renderPartyView(container, state, handlers);
    });
  }

  // 自動売却フィルター
  const autoSellSelect = container.querySelector("#select-autosell-rarity");
  if (autoSellSelect) {
    autoSellSelect.addEventListener("change", (e) => {
      if (handlers.onChangeAutoSell) {
        lastActionFeedback = "自動売却フィルターを更新しました。";
        handlers.onChangeAutoSell(e.target.value);
      }
    });
  }

  // 自動処理モード（売却のみ / 銘付き分解）
  const autoLootModeSel = container.querySelector("#select-autoloot-mode");
  if (autoLootModeSel) {
    autoLootModeSel.addEventListener("change", (e) => {
      handlers.onChangeAutoLootMode?.(e.target.value);
    });
  }

  // インベントリ絞り込み＆並び替え
  const invFlagSel = container.querySelector("#select-inv-filter-flag");
  if (invFlagSel) {
    invFlagSel.addEventListener("change", (e) => {
      invFilterFlag = e.target.value;
      renderPartyView(container, state, handlers);
    });
  }
  const invRaritySel = container.querySelector("#select-inv-filter-rarity");
  if (invRaritySel) {
    invRaritySel.addEventListener("change", (e) => {
      invFilterRarity = e.target.value;
      renderPartyView(container, state, handlers);
    });
  }
  const invSortSel = container.querySelector("#select-inv-sort");
  if (invSortSel) {
    invSortSel.addEventListener("change", (e) => {
      invSortBy = e.target.value;
      renderPartyView(container, state, handlers);
    });
  }
  const invResetBtn = container.querySelector("#btn-inv-filter-reset");
  if (invResetBtn) {
    invResetBtn.addEventListener("click", () => {
      invFilterFlag = "all";
      invFilterRarity = "all";
      invSortBy = "rarity";
      renderPartyView(container, state, handlers);
    });
  }

  // 一括売却レアリティ選択＆実行
  const bulkSellSelect = container.querySelector("#select-bulk-sell-rarity");
  if (bulkSellSelect) {
    bulkSellSelect.addEventListener("change", (e) => {
      bulkSellRarity = e.target.value;
      renderPartyView(container, state, handlers);
    });
  }
  const bulkSellBtn = container.querySelector("#btn-bulk-sell-exec");
  if (bulkSellBtn) {
    bulkSellBtn.addEventListener("click", () => {
      if (!handlers.onBulkSellByRarity) return;
      const preview = getBulkSellCandidates(state, bulkSellRarity);
      if (preview.count <= 0) {
        lastActionFeedback = "売却できる対象装備がありません（ロック中・固有ドロップは除外）。";
        renderPartyView(container, state, handlers);
        return;
      }
      const labelMap = {
        common: "コモン以下",
        magic: "マジック以下",
        rare: "レア以下",
        epic: "エピック以下",
        legendary: "すべて（レジェンダリー以下）"
      };
      const label = labelMap[bulkSellRarity] || bulkSellRarity;
      if ((RARITY_META[bulkSellRarity]?.order ?? 0) >= RARITY_META.rare.order) {
        const protectNote =
          preview.lockedSkipped > 0 ? `\n（🔒ロック中 ${preview.lockedSkipped}個 は保護されます）` : "";
        const ok = window.confirm(
          `${label}の装備 ${preview.count}個 を一括売却しますか？（+${preview.gold.toLocaleString()} G）${protectNote}\n※ ★固有ドロップは自動保護されます。`
        );
        if (!ok) return;
      }
      const res = handlers.onBulkSellByRarity(bulkSellRarity);
      if (res && res.count > 0) {
        const skippedText = res.lockedSkipped > 0 ? ` / 🔒${res.lockedSkipped}個保護` : "";
        lastActionFeedback = `${label} ${res.count}個 を一括売却しました（+${res.gold.toLocaleString()} G${skippedText}）`;
      } else {
        lastActionFeedback = "売却できる対象装備がありません。";
      }
      renderPartyView(container, state, handlers);
    });
  }

  // 一括分解実行
  const bulkDismantleBtn = container.querySelector("#btn-bulk-dismantle-exec");
  if (bulkDismantleBtn) {
    bulkDismantleBtn.addEventListener("click", () => {
      if (!handlers.onBulkDismantleByRarity) return;
      const preview = getBulkDismantleCandidates(state, bulkSellRarity);
      if (preview.count <= 0) {
        lastActionFeedback = "分解できる銘付き装備がありません（ロック中・固有ドロップ・無銘は除外）。";
        renderPartyView(container, state, handlers);
        return;
      }
      if ((RARITY_META[bulkSellRarity]?.order ?? 0) >= RARITY_META.rare.order) {
        const ok = window.confirm(
          `指定レアリティ以下の銘付き装備 ${preview.count}個 を一括分解しますか？（欠片 +${preview.shardTotal}個）\n※ 🔒ロック中・★固有ドロップ・無銘装備は自動保護されます。`
        );
        if (!ok) return;
      }
      const res = handlers.onBulkDismantleByRarity(bulkSellRarity);
      if (res && res.count > 0) {
        const skippedText = res.lockedSkipped > 0 ? ` / 🔒${res.lockedSkipped}個保護` : "";
        lastActionFeedback = `銘付き装備 ${res.count}個 を分解しました（欠片 +${res.shardTotal}個${skippedText}）`;
      } else {
        lastActionFeedback = "分解できる銘付き装備がありません。";
      }
      renderPartyView(container, state, handlers);
    });
  }

  // 個別欠片分解
  for (const btn of container.querySelectorAll(".btn-dismantle-item")) {
    btn.addEventListener("click", () => {
      if (handlers.onDismantleItem) {
        const res = handlers.onDismantleItem(btn.dataset.uid);
        lastActionFeedback = res?.message || "";
        renderPartyView(container, state, handlers);
      }
    });
  }

  // 部位ごとの装備固定（おすすめ装備からの除外）
  for (const btn of container.querySelectorAll(".btn-slot-pin")) {
    btn.addEventListener("click", () => {
      if (handlers.onToggleSlotPin) {
        const res = handlers.onToggleSlotPin(btn.dataset.charId, btn.dataset.slotId);
        lastActionFeedback = res?.message || "";
        renderPartyView(container, state, handlers);
      }
    });
  }

  // 装備保護ロック切替
  for (const btn of container.querySelectorAll(".btn-lock-toggle")) {
    btn.addEventListener("click", () => {
      if (handlers.onToggleEquipLock) {
        const res = handlers.onToggleEquipLock(btn.dataset.uid);
        lastActionFeedback = res?.message || "";
        renderPartyView(container, state, handlers);
      }
    });
  }

  // 装備装着
  for (const btn of container.querySelectorAll(".btn-equip-item")) {
    btn.addEventListener("click", () => {
      if (handlers.onEquip) {
        const result = handlers.onEquip(selectedChar.id, btn.dataset.uid);
        lastActionFeedback = result?.message || "";
      }
    });
  }

  // 個別売却
  for (const btn of container.querySelectorAll(".btn-sell-item")) {
    btn.addEventListener("click", () => {
      if (handlers.onSellItem) {
        const gold = handlers.onSellItem(btn.dataset.uid);
        lastActionFeedback =
          gold > 0
            ? `装備を ${gold} G で売却しました。`
            : "保護ロック中のため売却できません。";
        renderPartyView(container, state, handlers);
      }
    });
  }

  // 装備内訳の全体ワンタップ切替（簡易 ⇔ 詳細）
  for (const btn of container.querySelectorAll(".btn-toggle-equip-detail")) {
    btn.addEventListener("click", () => {
      expandedEquipUids.clear();
      if (handlers.onToggleEquipDetail) {
        handlers.onToggleEquipDetail();
      }
    });
  }

  // 個別装備の内訳タップ展開・折りたたみ
  for (const btn of container.querySelectorAll(".equip-stats-toggle[data-toggle-equip-uid]")) {
    btn.addEventListener("click", () => {
      const uid = btn.dataset.toggleEquipUid;
      if (!uid) return;
      if (expandedEquipUids.has(uid)) {
        expandedEquipUids.delete(uid);
      } else {
        expandedEquipUids.add(uid);
      }
      renderPartyView(container, state, handlers);
    });
  }

  // キャラ改名
  const renameCharBtn = container.querySelector("#btn-rename-char");
  if (renameCharBtn) {
    renameCharBtn.addEventListener("click", () => {
      const next = window.prompt(`${selectedChar.name} の新しい名前を入力（1〜10文字）`, selectedChar.name);
      if (next === null) return;
      if (handlers.onRenameChar) {
        const res = handlers.onRenameChar(selectedChar.id, next);
        lastActionFeedback = res?.message || "";
        renderPartyView(container, state, handlers);
      }
    });
  }

  // 強化エピソード表示
  for (const btn of container.querySelectorAll(".btn-open-episode")) {
    btn.addEventListener("click", () => {
      if (handlers.onOpenEpisode) {
        handlers.onOpenEpisode(btn.dataset.charId);
      }
    });
  }

  // マイセット開閉＆保存・呼出・改名
  const togglePresetsBtn = container.querySelector("#btn-toggle-presets");
  if (togglePresetsBtn) {
    togglePresetsBtn.addEventListener("click", () => {
      presetsExpanded = !presetsExpanded;
      renderPartyView(container, state, handlers);
    });
  }
  for (const btn of container.querySelectorAll(".btn-save-preset")) {
    btn.addEventListener("click", () => {
      const slot = Number(btn.dataset.slot);
      if (handlers.onSavePreset) {
        const res = handlers.onSavePreset(btn.dataset.charId, slot);
        lastActionFeedback = res?.message || "";
        renderPartyView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-apply-preset")) {
    btn.addEventListener("click", () => {
      const slot = Number(btn.dataset.slot);
      if (handlers.onApplyPreset) {
        const res = handlers.onApplyPreset(btn.dataset.charId, slot);
        lastActionFeedback = res?.message || "";
        renderPartyView(container, state, handlers);
      }
    });
  }
  for (const btn of container.querySelectorAll(".btn-rename-preset")) {
    btn.addEventListener("click", () => {
      const slot = Number(btn.dataset.slot);
      const curName = selectedChar.presets?.[slot]?.name || `マイセット${slot + 1}`;
      const next = window.prompt(`マイセット枠${slot + 1}の名前を入力（1〜16文字）`, curName);
      if (next === null) return;
      if (handlers.onRenamePreset) {
        const res = handlers.onRenamePreset(btn.dataset.charId, slot, next);
        lastActionFeedback = res?.message || "";
        renderPartyView(container, state, handlers);
      }
    });
  }
}

/**
 * ネームドキャラ強化エピソードの掛け合い会話モーダルを描画する
 * @param {HTMLElement} container
 * @param {object} state
 * @param {string} charId
 * @param {{ onClose?: Function, onComplete?: Function }} [handlers]
 */
export function renderEpisodeModal(container, state, charId, handlers = {}) {
  const all = getAllMembers(state);
  const char = all.find((c) => c.id === charId);
  const status = getEnhanceEpisodeStatus(state, char);
  if (!char || !status.hasEpisode) {
    container.innerHTML = "";
    return;
  }

  const nameOf = (id, fallback) => all.find((m) => m.id === id)?.name || fallback;
  const resolveText = (txt) =>
    String(txt || "")
      .replaceAll("{hero}", nameOf("hero_allen", "エテルナ"))
      .replaceAll("{lyra}", nameOf("ally_lyra", "ライラ"))
      .replaceAll("{gald}", nameOf("ally_gald", "ガルド"))
      .replaceAll("{celes}", nameOf("ally_celes", "セレス"));

  const linesHtml = (status.episode.dialogue || [])
    .map(
      (line) => `
        <div class="episode-line">
          <div class="episode-speaker">${resolveText(line.speaker)}</div>
          <div class="episode-text">${resolveText(line.text)}</div>
        </div>
      `
    )
    .join("");

  container.innerHTML = `
    <div class="modal-sheet modal-sheet-tall" role="dialog" aria-modal="true" aria-label="強化エピソード">
      <div class="modal-header">
        <h2>✨ ${status.episode.title}</h2>
        <button type="button" class="btn btn-small" id="btn-close-episode">閉じる</button>
      </div>
      <div class="enc-body">
        <div class="episode-dialog-list">${linesHtml}</div>
      </div>
      <div class="episode-footer">
        ${
          status.awakened
            ? `<span class="badge badge-master">✨ 固有パッシブ強化済</span>`
            : `<button type="button" class="btn btn-primary" id="btn-complete-episode" style="width:100%;">✨ 固有パッシブを強化＆固有スキル習得！</button>`
        }
      </div>
    </div>
  `;

  const closeBtn = container.querySelector("#btn-close-episode");
  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      if (handlers.onClose) handlers.onClose();
    });
  }
  const completeBtn = container.querySelector("#btn-complete-episode");
  if (completeBtn) {
    completeBtn.addEventListener("click", () => {
      if (handlers.onComplete) handlers.onComplete(charId);
    });
  }
}

/**
 * インベントリセクションHTMLを生成する
 * @param {object} state
 * @param {object} selectedChar
 * @returns {string}
 */
function renderInventorySection(state, selectedChar, isOnExpedition = false) {
  const equipList = state.inventory?.equipment || [];
  const materials = state.inventory?.materials || {};
  const keyItems = state.inventory?.keyItems || [];
  const autoSell = state.settings?.autoSellMaxRarity || "none";

  let bodyHtml = "";

  if (activeInventoryTab === "equipment") {
    // 部位ごとの所持数を集計
    const slotCounts = {};
    for (const s of EQUIP_SLOTS) {
      slotCounts[s.id] = 0;
    }
    for (const item of equipList) {
      if (slotCounts[item.slot] !== undefined) {
        slotCounts[item.slot] += 1;
      }
    }

    if (!EQUIP_SLOTS.some((s) => s.id === activeEquipSlot)) {
      activeEquipSlot = "main_weapon";
    }

    // 第1階層：部位タブ
    const slotTabsHtml = EQUIP_SLOTS.map((slot) => {
      const cnt = slotCounts[slot.id] || 0;
      const isActive = slot.id === activeEquipSlot;
      const shortLabel = slot.label
        .replace("メイン武器", "武器")
        .replace("サブ武器 / 盾", "盾・副")
        .replace("クレスト（紋章）", "クレスト");
      return `
        <button
          type="button"
          class="slot-tab-btn ${isActive ? "active" : ""} ${cnt === 0 ? "slot-empty" : ""}"
          data-slot-id="${slot.id}"
        >
          ${shortLabel} <span class="tab-count">(${cnt})</span>
        </button>
      `;
    }).join("");

    // 選択中部位の装備を抽出
    const slotItems = equipList.filter((item) => item.slot === activeEquipSlot);

    // 第2階層：同種装備（sub_category）ごとにグルーピング
    const categoryGroups = new Map();
    for (const item of slotItems) {
      const cat = item.sub_category || "その他";
      if (!categoryGroups.has(cat)) {
        categoryGroups.set(cat, []);
      }
      categoryGroups.get(cat).push(item);
    }

    const categories = Array.from(categoryGroups.keys());
    if (categories.length > 0 && (!activeSubCategory || !categoryGroups.has(activeSubCategory))) {
      activeSubCategory = categories[0];
    } else if (categories.length === 0) {
      activeSubCategory = null;
    }

    const subCatTabsHtml =
      categories.length > 0
        ? `<div class="subcat-tabs">${categories
            .map((cat) => {
              const count = categoryGroups.get(cat).length;
              return `
                <button
                  type="button"
                  class="subcat-tab-btn ${cat === activeSubCategory ? "active" : ""}"
                  data-subcat="${cat}"
                >
                  ${cat} (${count})
                </button>
              `;
            })
            .join("")}</div>`
        : "";

    const activeSetsForBadges = calculateCharacterStats(selectedChar).activeSets || [];
    const autoLootMode = state.settings?.autoLootMode || "sell";
    const filterActive =
      invFilterFlag !== "all" || invFilterRarity !== "all" || invSortBy !== "rarity";

    const targetItemsRaw = activeSubCategory ? categoryGroups.get(activeSubCategory) || [] : [];
    const filteredItems = targetItemsRaw.filter((item) => {
      if (invFilterRarity !== "all" && item.rarity !== invFilterRarity) return false;
      if (invFilterFlag === "unique" && !item.isUniqueDrop) return false;
      if (invFilterFlag === "locked" && !item.locked) return false;
      if (invFilterFlag === "set" && !getEquipmentSetForItem(item)) return false;
      if (invFilterFlag === "affixed" && getEquipmentAffixIds(item).length === 0) return false;
      if (invFilterFlag === "equipable" && getEquipIncompatibilityReason(selectedChar, item)) return false;
      return true;
    });

    const sorted = [...filteredItems].sort((a, b) => {
      if (invSortBy === "score") {
        return scoreEquipmentForCharacter(selectedChar, b) - scoreEquipmentForCharacter(selectedChar, a);
      }
      if (invSortBy === "enhance") {
        const eDiff = (Number(b.enhanceLevel) || 0) - (Number(a.enhanceLevel) || 0);
        if (eDiff !== 0) return eDiff;
      } else if (invSortBy === "price") {
        const pDiff = (b.sellPrice || 0) - (a.sellPrice || 0);
        if (pDiff !== 0) return pDiff;
      } else if (invSortBy === "newest") {
        return targetItemsRaw.indexOf(b) - targetItemsRaw.indexOf(a);
      }
      const diff = (RARITY_META[b.rarity]?.order || 0) - (RARITY_META[a.rarity]?.order || 0);
      if (diff !== 0) return diff;
      const lockDiff = Number(Boolean(b.locked)) - Number(Boolean(a.locked));
      if (lockDiff !== 0) return lockDiff;
      return (b.sellPrice || 0) - (a.sellPrice || 0);
    });

    const globalDetailed = Boolean(state.settings?.showEquipDetailBreakdown);
    const currentSlotMeta = EQUIP_SLOTS.find((s) => s.id === activeEquipSlot);
    const itemsHtml =
      sorted.length > 0
        ? sorted
            .map((item) => {
              const rMeta = RARITY_META[item.rarity] || RARITY_META.common;
              const incompatReason = getEquipIncompatibilityReason(selectedChar, item);
              const equipable = !incompatReason;
              const handOrRuleLabel =
                item.slot === "main_weapon"
                  ? getWeaponHandBadgeLabel(item)
                  : item.slot === "sub_weapon"
                    ? getSubWeaponRestrictionLabel(item)
                    : "";
              const itemDetailed = item?.uid
                ? globalDetailed
                  ? !expandedEquipUids.has(item.uid)
                  : expandedEquipUids.has(item.uid)
                : globalDetailed;
              const detailHtml = renderEquipStatsBlock(item, itemDetailed, { align: "left" });
              const diffHtml = buildEquipDiffChipsHtml(selectedChar, item);
              const hasAffix = getEquipmentAffixIds(item).length > 0;

              return `
                <div class="inv-item-card ${item.locked ? "inv-item-locked" : ""}">
                  <div class="inv-item-top">
                    <span class="equip-item-name rarity-${item.rarity}">[${rMeta.label}] ${formatEquipmentName(item)}</span>
                    <div class="equip-item-badges">
                      ${handOrRuleLabel ? `<span class="badge badge-subtle">${handOrRuleLabel}</span>` : ""}
                      ${formatEquipElementBadge(item)}
                      ${formatEquipSetBadge(item, activeSetsForBadges)}
                      ${item.grant_skill_id ? `<span class="badge badge-eq-skill">⚡固有技</span>` : ""}
                      ${item.isAlchemized ? `<span class="badge badge-alchemy">⚗️錬成</span>` : ""}
                      ${item.isUniqueDrop ? `<span class="badge badge-unique">★固有</span>` : ""}
                      <span class="badge badge-subtle">${item.sub_category || "その他"}</span>
                    </div>
                  </div>
                  ${diffHtml}
                  ${detailHtml}
                  ${
                    !itemDetailed && item.unique_effect?.description
                      ? `<div class="equip-unique-desc">✦ ${item.unique_effect.description}</div>`
                      : ""
                  }
                  <div class="inv-item-actions">
                    <span class="hint-text">売値 ${item.sellPrice} G${equipable ? "" : ` ・${incompatReason}`}</span>
                    <div class="btn-group">
                      <button type="button" class="btn btn-mini btn-lock-toggle ${item.locked ? "locked" : ""}" data-uid="${item.uid}" title="${item.locked ? "ロック解除" : "売却保護ロック"}">${item.locked ? "🔒" : "🔓"}</button>
                      <button type="button" class="btn btn-mini btn-equip-item" data-uid="${item.uid}" ${
                        equipable && !isOnExpedition ? "" : "disabled"
                      }>装備</button>
                      ${
                        hasAffix && !item.locked
                          ? `<button type="button" class="btn btn-mini btn-dismantle-item" data-uid="${item.uid}" title="銘を欠片へ分解">分解</button>`
                          : ""
                      }
                      <button type="button" class="btn btn-mini btn-danger btn-sell-item" data-uid="${item.uid}" ${
                        item.locked ? "disabled" : ""
                      }>${item.locked ? "保護中" : "売却"}</button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("")
        : `<p class="hint-text">${
            targetItemsRaw.length > 0
              ? "絞り込み条件に一致する装備がありません。"
              : `「${currentSlotMeta ? currentSlotMeta.label : activeEquipSlot}」の所持装備はありません。`
          }</p>`;

    const bulkPreview = getBulkSellCandidates(state, bulkSellRarity);
    const dismantlePreview = getBulkDismantleCandidates(state, bulkSellRarity);
    bodyHtml = `
      <div class="filter-bar">
        <label class="filter-label">
          <span>自動処理</span>
          <select id="select-autosell-rarity" class="strategy-select">
            <option value="none" ${autoSell === "none" ? "selected" : ""}>オフ</option>
            <option value="common" ${autoSell === "common" ? "selected" : ""}>コモン以下</option>
            <option value="magic" ${autoSell === "magic" ? "selected" : ""}>マジック以下</option>
            <option value="rare" ${autoSell === "rare" ? "selected" : ""}>レア以下</option>
            <option value="epic" ${autoSell === "epic" ? "selected" : ""}>エピック以下</option>
          </select>
        </label>
        <select id="select-autoloot-mode" class="strategy-select" title="自動ドロップ処理モード">
          <option value="sell" ${autoLootMode === "sell" ? "selected" : ""}>売却のみ</option>
          <option value="dismantle_affixed" ${autoLootMode === "dismantle_affixed" ? "selected" : ""}>銘付分解／無銘売</option>
        </select>
      </div>
      <div class="bulk-sell-bar">
        <label class="filter-label">
          <span>一括整理</span>
          <select id="select-bulk-sell-rarity" class="strategy-select">
            <option value="common" ${bulkSellRarity === "common" ? "selected" : ""}>コモン以下</option>
            <option value="magic" ${bulkSellRarity === "magic" ? "selected" : ""}>マジック以下</option>
            <option value="rare" ${bulkSellRarity === "rare" ? "selected" : ""}>レア以下</option>
            <option value="epic" ${bulkSellRarity === "epic" ? "selected" : ""}>エピック以下</option>
            <option value="legendary" ${bulkSellRarity === "legendary" ? "selected" : ""}>すべて</option>
          </select>
        </label>
        <button type="button" class="btn btn-small btn-danger" id="btn-bulk-sell-exec" ${
          bulkPreview.count === 0 ? "disabled" : ""
        }>売却 (${bulkPreview.count} / +${bulkPreview.gold.toLocaleString()}G)</button>
      </div>
      <div class="bulk-dismantle-row">
        <span class="hint-text" style="margin:0;">※ 🔒・★固有は自動保護</span>
        <button type="button" class="btn btn-small" id="btn-bulk-dismantle-exec" ${
          dismantlePreview.count === 0 ? "disabled" : ""
        }>🔨 一括分解 (${dismantlePreview.count}個 / +${dismantlePreview.shardTotal}欠片)</button>
      </div>
      <div class="slot-tabs" aria-label="装備部位タブ">${slotTabsHtml}</div>
      ${subCatTabsHtml}
      <div class="inv-filter-grid">
        <select id="select-inv-filter-flag" class="strategy-select" aria-label="条件絞り込み">
          <option value="all" ${invFilterFlag === "all" ? "selected" : ""}>条件:すべて</option>
          <option value="equipable" ${invFilterFlag === "equipable" ? "selected" : ""}>装備可能のみ</option>
          <option value="unique" ${invFilterFlag === "unique" ? "selected" : ""}>★固有のみ</option>
          <option value="set" ${invFilterFlag === "set" ? "selected" : ""}>🧩セット対象</option>
          <option value="affixed" ${invFilterFlag === "affixed" ? "selected" : ""}>銘付きのみ</option>
          <option value="locked" ${invFilterFlag === "locked" ? "selected" : ""}>🔒ロック中</option>
        </select>
        <select id="select-inv-filter-rarity" class="strategy-select" aria-label="レア度絞り込み">
          <option value="all" ${invFilterRarity === "all" ? "selected" : ""}>レア:すべて</option>
          <option value="legendary" ${invFilterRarity === "legendary" ? "selected" : ""}>レジェンド</option>
          <option value="epic" ${invFilterRarity === "epic" ? "selected" : ""}>エピック</option>
          <option value="rare" ${invFilterRarity === "rare" ? "selected" : ""}>レア</option>
          <option value="magic" ${invFilterRarity === "magic" ? "selected" : ""}>マジック</option>
          <option value="common" ${invFilterRarity === "common" ? "selected" : ""}>コモン</option>
        </select>
        <select id="select-inv-sort" class="strategy-select" aria-label="並び替え">
          <option value="rarity" ${invSortBy === "rarity" ? "selected" : ""}>並:レア度</option>
          <option value="score" ${invSortBy === "score" ? "selected" : ""}>並:総合スコア</option>
          <option value="enhance" ${invSortBy === "enhance" ? "selected" : ""}>並:強化値</option>
          <option value="price" ${invSortBy === "price" ? "selected" : ""}>並:売値</option>
          <option value="newest" ${invSortBy === "newest" ? "selected" : ""}>並:新着</option>
        </select>
      </div>
      <div class="inv-filter-meta">
        <span>表示 ${sorted.length} / ${targetItemsRaw.length} 件</span>
        ${
          filterActive
            ? `<button type="button" class="btn btn-mini" id="btn-inv-filter-reset">条件リセット</button>`
            : ""
        }
      </div>
      <div class="inv-list">${itemsHtml}</div>
    `;
  } else if (activeInventoryTab === "materials") {
    const entries = Object.entries(materials).filter(([, count]) => count > 0);
    const shardEntries = Object.entries(state.inventory?.affixShards || {}).filter(
      ([, count]) => count > 0
    );
    const matListHtml =
      entries.length > 0
        ? `<div class="inv-list">${entries
            .map(([matId, count]) => {
              const mat = getMaterialById(matId);
              return `
                <div class="inv-item-card">
                  <div class="inv-item-top">
                    <strong>${mat ? mat.name : matId}</strong>
                    <span class="badge">× ${count}</span>
                  </div>
                  <p class="skill-desc">${mat ? mat.description : ""}</p>
                </div>
              `;
            })
            .join("")}</div>`
        : `<p class="hint-text">まだ素材を持っていません。自動周回で敵を倒すとドロップします。</p>`;

    const shardListHtml =
      shardEntries.length > 0
        ? `
          <h3 class="sub-heading" style="margin-top:12px;">アフィックス欠片（3個で銘の移植可）</h3>
          <div class="inv-list">${shardEntries
            .map(([afId, count]) => {
              const af = getAffixById(afId);
              const typeLabel = af?.type === "prefix" ? "接頭辞" : "接尾辞";
              return `
                <div class="inv-item-card">
                  <div class="inv-item-top">
                    <strong>💠 ${af ? af.name : afId}の欠片</strong>
                    <span class="badge ${count >= 3 ? "" : "badge-subtle"}">${typeLabel} × ${count}</span>
                  </div>
                </div>
              `;
            })
            .join("")}</div>`
        : "";

    bodyHtml = matListHtml + shardListHtml;
  } else {
    bodyHtml =
      keyItems.length > 0
        ? `<div class="inv-list">${keyItems
            .map((k) => `<div class="inv-item-card"><strong>${k.name || k}</strong></div>`)
            .join("")}</div>`
        : `<p class="hint-text">貴重品はまだありません（冒険者登録証や秘宝がここに入ります）。</p>`;
  }

  const globalDetailed = Boolean(state.settings?.showEquipDetailBreakdown);

  return `
    <section class="card">
      <div class="section-header-row">
        <h2>インベントリ</h2>
        <div class="btn-group">
          ${
            activeInventoryTab === "equipment"
              ? `<button type="button" class="btn btn-mini btn-toggle-equip-detail ${
                  globalDetailed ? "btn-primary" : ""
                }">${globalDetailed ? "📋 内訳: 詳細" : "📋 内訳: 簡易"}</button>`
              : ""
          }
          <span class="hint-text">装備 ${equipList.length}個</span>
        </div>
      </div>
      <div class="subtabs">
        <button type="button" class="subtab-btn inv-tab-btn ${activeInventoryTab === "equipment" ? "active" : ""}" data-inv-tab="equipment">装備 (${equipList.length})</button>
        <button type="button" class="subtab-btn inv-tab-btn ${activeInventoryTab === "materials" ? "active" : ""}" data-inv-tab="materials">素材</button>
        <button type="button" class="subtab-btn inv-tab-btn ${activeInventoryTab === "keyItems" ? "active" : ""}" data-inv-tab="keyItems">貴重品</button>
      </div>
      <div class="inv-body">${bodyHtml}</div>
    </section>
  `;
}
