/**
 * パーティ・装備タブのUIビュー
 * メンバー切替・陣形設定・装備9スロット着脱・インベントリ（部位別＋種別2階層タブ）
 */

import { getJobById } from "../../data/jobs.js";
import {
  EQUIP_SLOTS,
  RARITY_META,
  MODIFIER_LABELS,
  getMaterialById
} from "../../data/items.js";
import { getSkillById } from "../../data/skills.js";
import { STAT_KEYS, calculateCharacterStats, getRequiredExp } from "../state.js";
import { canEquipWeapon } from "../engine/lootEngine.js";

const STAT_LABELS = {
  HP: "最大HP",
  MP: "最大MP",
  ATK: "物理攻撃",
  DEF: "物理防御",
  MATK: "魔法攻撃",
  MDEF: "魔法防御",
  SPD: "行動速度",
  TEC: "技巧・器用"
};

let activeMemberId = null;
let activeInventoryTab = "equipment"; // equipment | materials | keyItems
let activeEquipSlot = "main_weapon";
let activeSubCategory = null;
let lastActionFeedback = "";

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
    if (v) parts.push(`${MODIFIER_LABELS[k] || k}+${v}%`);
  }
  if (item.grant_skill_id) {
    const sk = getSkillById(item.grant_skill_id);
    if (sk) parts.push(`固有技:${sk.name}`);
  }
  return parts.join(" / ");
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
  const reqExp = getRequiredExp(selectedChar.level);
  const expPct = Math.min(100, Math.floor((selectedChar.exp / reqExp) * 100));

  const statCells = STAT_KEYS.map(
    (key) => `
      <div class="stat-box">
        <span class="stat-label">${STAT_LABELS[key]}</span>
        <span class="stat-value">${stats[key]}</span>
      </div>
    `
  ).join("");

  const equipRows = EQUIP_SLOTS.map((slot) => {
    const item = selectedChar.equipment?.[slot.id] || null;
    const itemSummary = item ? formatEquipDetails(item) : "";
    const rMeta = item ? RARITY_META[item.rarity] || RARITY_META.common : null;

    return `
      <div class="equip-slot-row">
        <span class="equip-slot-name">${slot.label}</span>
        <div class="equip-item-info">
          <div class="equip-item-head">
            <span class="equip-item-name ${item ? "rarity-" + item.rarity : "empty-slot"}">
              ${item ? `[${rMeta.label}] ${item.name}` : "未装備"}
            </span>
            ${
              item
                ? `<button type="button" class="btn btn-mini btn-unequip" data-char-id="${selectedChar.id}" data-slot-id="${slot.id}">外す</button>`
                : ""
            }
          </div>
          ${itemSummary ? `<span class="equip-item-stats">${itemSummary}</span>` : ""}
          ${
            item?.unique_effect?.description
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

        <h3 class="sub-heading">ステータス（派生含む）</h3>
        <div class="stats-grid">
          ${statCells}
          <div class="stat-box">
            <span class="stat-label">会心 / 追撃</span>
            <span class="stat-value">${stats.critRate}% / ${stats.followUpPct}%</span>
          </div>
        </div>
        <div class="hint-text">ドロップ率：+${stats.dropRatePct}% / レア度UP：+${stats.rarityUpPct}% / 会心倍率：×${stats.critMult}</div>

        <div class="sub-heading-row">
          <h3 class="sub-heading" style="margin:0;border:none;padding:0;">装備スロット（9枠）</h3>
          <button type="button" class="btn btn-mini btn-recommend" id="btn-auto-equip" data-char-id="${selectedChar.id}">✨ おすすめ装備</button>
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

    const currentSlotMeta = EQUIP_SLOTS.find((s) => s.id === activeEquipSlot);
    const itemsHtml =
      sorted.length > 0
        ? sorted
            .map((item) => {
              const rMeta = RARITY_META[item.rarity] || RARITY_META.common;
              const equipable = canEquipWeapon(selectedChar, item);
              const detailText = formatEquipDetails(item);

              return `
                <div class="inv-item-card">
                  <div class="inv-item-top">
                    <span class="equip-item-name rarity-${item.rarity}">[${rMeta.label}] ${item.name}</span>
                    <span class="badge badge-subtle">${item.sub_category || "その他"}</span>
                  </div>
                  ${detailText ? `<div class="equip-item-stats">${detailText}</div>` : ""}
                  ${
                    item.unique_effect?.description
                      ? `<div class="equip-unique-desc">✦ ${item.unique_effect.description}</div>`
                      : ""
                  }
                  <div class="inv-item-actions">
                    <span class="hint-text">売値 ${item.sellPrice} G${equipable ? "" : ` ・${selectedChar.name}の現職非対応`}</span>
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
    bodyHtml =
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
  } else {
    bodyHtml =
      keyItems.length > 0
        ? `<div class="inv-list">${keyItems
            .map((k) => `<div class="inv-item-card"><strong>${k.name || k}</strong></div>`)
            .join("")}</div>`
        : `<p class="hint-text">貴重品はまだありません（冒険者登録証や秘宝がここに入ります）。</p>`;
  }

  return `
    <section class="card">
      <div class="section-header-row">
        <h2>インベントリ</h2>
        <span class="hint-text">装備 ${equipList.length}個</span>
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
