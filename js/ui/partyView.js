/**
 * パーティ・装備タブのUIビュー
 * メンバー切替・陣形設定・装備9スロット着脱・インベントリ（部位別＋種別2階層タブ）
 */

import { getJobById } from "../../data/jobs.js";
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
import { STAT_KEYS, calculateCharacterStats, getRequiredExp } from "../state.js";
import {
  canEquipWeapon,
  getEquipIncompatibilityReason,
  getEquipmentBreakdown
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
  { prop: "reactionDmgPct", modKey: "reaction_dmg_pct" },
  { prop: "defPenPct", modKey: "def_pen_pct", cap: 60 },
  { prop: "lifestealPct", modKey: "lifesteal_pct", cap: 35 },
  { prop: "dmgCutPct", modKey: "dmg_cut_pct", cap: 55 },
  { prop: "statusResistPct", modKey: "status_resist_pct", cap: 85 },
  { prop: "mpCostCutPct", modKey: "mp_cost_cut_pct", cap: 60 },
  { prop: "initCtPct", modKey: "init_ct_pct", cap: 80 },
  { prop: "hpRegenPct", modKey: "hp_regen_pct", cap: 25 },
  { prop: "mpRegenFlat", modKey: "mp_regen_flat" },
  { prop: "counterPct", modKey: "counter_pct", cap: 60 },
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
        const capText = def.cap ? ` / 上限${def.cap}%` : "";
        return `<span class="chip">${formatModifierLabelValue(def.modKey, val)}${
          capText ? `<span class="hint-text">(${capText.slice(3)})</span>` : ""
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
            <strong>${d.followUpPct}%</strong>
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
  const pctDetailStr = pctDetails.length > 0 ? ` (${pctDetails.join(" / ")})` : "";

  const pctFactor = (1 + info.totalPct / 100).toFixed(2);
  const rawTotal = info.base + info.levelGrowth;

  const extraEffectHtml =
    statKey === "LUK"
      ? `
      <div class="breakdown-subblock">
        <div class="breakdown-subhead">運(LUK)によるトレハン補正（合計値）</div>
        <div class="breakdown-row">
          <span>装備ドロップ率</span>
          <strong>+${info.totalDropRatePct}% <span class="hint-text">(運+${info.lukDropPct}% + 装備/熟練+${info.otherDropPct}%)</span></strong>
        </div>
        <div class="breakdown-row">
          <span>レア度UP</span>
          <strong>+${info.totalRarityUpPct}% <span class="hint-text">(運+${info.lukRarityUpPct}% + 装備/熟練+${info.otherRarityUpPct}%)</span></strong>
        </div>
        <div class="breakdown-row">
          <span>レア素材獲得率</span>
          <strong>+${info.totalRareMaterialPct}% <span class="hint-text">(運+${info.lukRareMatPct}% + 熟練+${info.otherRareMatPct}%)</span></strong>
        </div>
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
          <span>％補正（装備OP・パッシブ）</span>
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
      uniqueParts.push(`固有技: ${sk.name}`);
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
  const party = state.party || [];
  let selectedChar = party.find((c) => c.id === activeMemberId);
  if (!selectedChar) {
    selectedChar = party[0];
    activeMemberId = selectedChar ? selectedChar.id : null;
  }

  const memberTabsHtml =
    party.length > 1
      ? `<div class="member-tabs">${party
          .map((c) => {
            const j = getJobById(c.jobId);
            return `
              <button type="button" class="member-tab-btn ${
                c.id === selectedChar.id ? "active" : ""
              }" data-member-id="${c.id}">
                <span>${c.name}</span>
                <span class="hint-text">${j ? j.name : ""} Lv.${c.level}</span>
              </button>
            `;
          })
          .join("")}</div>`
      : "";

  const job = getJobById(selectedChar.jobId);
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
    const itemStatsHtml = item ? renderEquipStatsBlock(item, detailed, { align: "right" }) : "";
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

    return `
      <div class="equip-slot-row">
        <span class="equip-slot-name">${slot.label}</span>
        <div class="equip-item-info">
          <div class="equip-item-head">
            <span class="equip-item-name ${item ? "rarity-" + item.rarity : "empty-slot"}">
              ${item ? `[${rMeta.label}] ${formatEquipmentName(item)}` : emptyText}
            </span>
            ${handOrRuleLabel ? `<span class="badge badge-subtle">${handOrRuleLabel}</span>` : ""}
            ${item ? formatEquipElementBadge(item) : ""}
            ${item?.isUniqueDrop ? `<span class="badge badge-unique">★固有</span>` : ""}
            ${
              item
                ? `<button type="button" class="btn btn-mini btn-unequip" data-char-id="${selectedChar.id}" data-slot-id="${slot.id}">外す</button>`
                : ""
            }
          </div>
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

  const inventoryHtml = renderInventorySection(state, selectedChar);

  container.innerHTML = `
    <div class="stack-layout">
      <section class="card info-strip">
        <div>編成枠：<strong>${party.length} / 4人</strong>（${
    party.length === 1 ? "一人旅フェーズ" : "パーティ冒険中"
  }）</div>
        <div class="hint-text">陣形変更は戦闘前設定として反映されます（戦闘中の入れ替えなし）。</div>
      </section>
      ${memberTabsHtml}
      ${lastActionFeedback ? `<div class="feedback-banner">${lastActionFeedback}</div>` : ""}

      <section class="card">
        <div class="party-char-header">
          <div>
            <span class="row-tag">${selectedChar.row === "front" ? "前衛" : "後衛"}</span>
            <strong class="party-char-name">${selectedChar.name}</strong>
            <span class="party-char-job">${job ? job.name : "冒険者"}</span>
          </div>
          <div class="btn-group">
            <button type="button" class="btn btn-mini" id="btn-toggle-row" data-char-id="${selectedChar.id}">
              ${selectedChar.row === "front" ? "後衛へ" : "前衛へ"}
            </button>
            <span class="party-char-lv">Lv.${selectedChar.level}</span>
          </div>
        </div>
        <div class="bar-wrap">
          <div class="bar-label">
            <span>EXP</span>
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

        <div class="sub-heading-row">
          <h3 class="sub-heading" style="margin:0;border:none;padding:0;">装備スロット（9枠）</h3>
          <div class="btn-group">
            <button type="button" class="btn btn-mini btn-toggle-equip-detail ${globalDetailed ? "btn-primary" : ""}">
              ${globalDetailed ? "📋 内訳: 詳細" : "📋 内訳: 簡易"}
            </button>
            <button type="button" class="btn btn-mini btn-recommend" id="btn-auto-equip" data-char-id="${selectedChar.id}">✨ おすすめ装備</button>
          </div>
        </div>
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

  // コモン一括売却
  const bulkSellBtn = container.querySelector("#btn-bulk-sell-common");
  if (bulkSellBtn) {
    bulkSellBtn.addEventListener("click", () => {
      if (handlers.onBulkSellCommon) {
        const res = handlers.onBulkSellCommon();
        lastActionFeedback =
          res && res.count > 0
            ? `コモン装備 ${res.count}個 を一括売却しました（+${res.gold} G）`
            : "売却できるコモン装備がありません。";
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
        lastActionFeedback = `装備を ${gold} G で売却しました。`;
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
}

/**
 * インベントリセクションHTMLを生成する
 * @param {object} state
 * @param {object} selectedChar
 * @returns {string}
 */
function renderInventorySection(state, selectedChar) {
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

    const targetItems = activeSubCategory ? categoryGroups.get(activeSubCategory) || [] : [];
    const sorted = [...targetItems].sort((a, b) => {
      const diff = (RARITY_META[b.rarity]?.order || 0) - (RARITY_META[a.rarity]?.order || 0);
      return diff !== 0 ? diff : (b.sellPrice || 0) - (a.sellPrice || 0);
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

              return `
                <div class="inv-item-card">
                  <div class="inv-item-top">
                    <span class="equip-item-name rarity-${item.rarity}">[${rMeta.label}] ${formatEquipmentName(item)}</span>
                    <span>
                      ${handOrRuleLabel ? `<span class="badge badge-subtle">${handOrRuleLabel}</span>` : ""}
                      ${formatEquipElementBadge(item)}
                      ${item.isUniqueDrop ? `<span class="badge badge-unique">★固有</span>` : ""}
                      <span class="badge badge-subtle">${item.sub_category || "その他"}</span>
                    </span>
                  </div>
                  ${detailHtml}
                  ${
                    !itemDetailed && item.unique_effect?.description
                      ? `<div class="equip-unique-desc">✦ ${item.unique_effect.description}</div>`
                      : ""
                  }
                  <div class="inv-item-actions">
                    <span class="hint-text">売値 ${item.sellPrice} G${equipable ? "" : ` ・${incompatReason}`}</span>
                    <div class="btn-group">
                      <button type="button" class="btn btn-mini btn-equip-item" data-uid="${item.uid}" ${
                        equipable ? "" : "disabled"
                      }>装備</button>
                      <button type="button" class="btn btn-mini btn-danger btn-sell-item" data-uid="${item.uid}">売却</button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("")
        : `<p class="hint-text">「${currentSlotMeta ? currentSlotMeta.label : activeEquipSlot}」の所持装備はありません。</p>`;

    bodyHtml = `
      <div class="filter-bar">
        <label class="filter-label">
          <span>自動売却</span>
          <select id="select-autosell-rarity" class="strategy-select">
            <option value="none" ${autoSell === "none" ? "selected" : ""}>オフ</option>
            <option value="common" ${autoSell === "common" ? "selected" : ""}>コモン以下</option>
            <option value="magic" ${autoSell === "magic" ? "selected" : ""}>マジック以下</option>
            <option value="rare" ${autoSell === "rare" ? "selected" : ""}>レア以下</option>
          </select>
        </label>
        <button type="button" class="btn btn-small" id="btn-bulk-sell-common">コモン一括売却</button>
      </div>
      <div class="slot-tabs" aria-label="装備部位タブ">${slotTabsHtml}</div>
      ${subCatTabsHtml}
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
