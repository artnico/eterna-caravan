/**
 * 設定・デバッグモードのオーバーレイモーダルビュー
 */

import { RELICS } from "../../data/relics.js";
import {
  isSpdDynamicUnlocked,
  hasKeyItem,
  isRelicActive,
  getActiveTickReductionMs
} from "../state.js";

let lastSettingsFeedback = "";

/**
 * 設定モーダルを描画する
 * @param {HTMLElement} container
 * @param {object} state
 * @param {object} snapshot
 * @param {object} handlers
 */
export function renderSettingsModal(container, state, snapshot, handlers) {
  const settings = state.settings || {};
  const baseTickMs = settings.baseTickMs || 2000;
  const canUseSpdDynamic = isSpdDynamicUnlocked(state);
  const spdDynamic = Boolean(settings.spdDynamicInterval);
  const debugMode = Boolean(settings.debugMode);
  const showMasteryGainLog = settings.showMasteryGainLog !== false;
  const autoSell = settings.autoSellMaxRarity || "none";
  const autoLootMode = settings.autoLootMode || "sell";
  const delaySec = ((snapshot?.currentDelayMs || baseTickMs) / 1000).toFixed(2);
  const spdFactor = snapshot?.spdFactor || 1.0;
  const reductionMs = getActiveTickReductionMs(state);
  const reductionSec = (reductionMs / 1000).toFixed(2);
  const effectiveBaseSec = (Math.max(400, baseTickMs - reductionMs) / 1000).toFixed(2);

  const ownedRelicCount = RELICS.filter((r) => hasKeyItem(state, r.id)).length;
  const relicRowsHtml = RELICS.map((relic) => {
    const owned = hasKeyItem(state, relic.id);
    const active = owned && isRelicActive(state, relic.id);
    if (owned) {
      return `
        <div class="relic-row">
          <div class="relic-info">
            <div class="relic-title-line">
              <strong>${relic.name}</strong>
              <span class="badge badge-subtle">${relic.effectLabel}</span>
            </div>
            <div class="hint-text" style="margin:2px 0 0;">${relic.description}</div>
          </div>
          <button
            type="button"
            class="btn btn-small toggle-btn btn-toggle-relic ${active ? "active" : ""}"
            data-relic-id="${relic.id}"
          >
            ${active ? "ON" : "OFF"}
          </button>
        </div>
      `;
    }
    return `
      <div class="relic-row relic-locked">
        <div class="relic-info">
          <div class="relic-title-line">
            <strong>🔒 ${relic.name}</strong>
            <span class="badge badge-subtle">${relic.effectLabel}</span>
          </div>
          <div class="hint-text" style="margin:2px 0 0;">入手：${relic.obtainHint}</div>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div class="modal-sheet" role="dialog" aria-modal="true" aria-label="設定">
      <div class="modal-header">
        <h2>⚙ 設定・デバッグ</h2>
        <button type="button" class="btn btn-small" id="btn-close-settings">閉じる</button>
      </div>

      ${lastSettingsFeedback ? `<div class="feedback-banner" style="margin-bottom:8px;">${lastSettingsFeedback}</div>` : ""}

      <section class="setting-section">
        <h3 class="sub-heading">戦闘テンポ設定</h3>
        <div class="setting-row">
          <div>
            <strong>基準の行動間隔</strong>
            <div class="hint-text">1行動あたりのベース待ち時間（1x時${
              reductionMs > 0
                ? `：秘宝 -${reductionSec}秒 適用中 → 実効 ${effectiveBaseSec}秒`
                : ""
            }）</div>
          </div>
          <select id="setting-base-tick" class="strategy-select">
            <option value="2500" ${baseTickMs === 2500 ? "selected" : ""}>のんびり (2.5秒)</option>
            <option value="2000" ${baseTickMs === 2000 ? "selected" : ""}>標準 (2.0秒)</option>
            <option value="1500" ${baseTickMs === 1500 ? "selected" : ""}>やや速め (1.5秒)</option>
            <option value="1200" ${baseTickMs === 1200 ? "selected" : ""}>速め (1.2秒)</option>
          </select>
        </div>

        <div class="setting-row">
          <div>
            <strong>自動売却フィルター</strong>
            <div class="hint-text">指定レアリティ以下のドロップを自動処理</div>
          </div>
          <select id="setting-autosell" class="strategy-select">
            <option value="none" ${autoSell === "none" ? "selected" : ""}>オフ</option>
            <option value="common" ${autoSell === "common" ? "selected" : ""}>コモン以下</option>
            <option value="magic" ${autoSell === "magic" ? "selected" : ""}>マジック以下</option>
            <option value="rare" ${autoSell === "rare" ? "selected" : ""}>レア以下</option>
            <option value="epic" ${autoSell === "epic" ? "selected" : ""}>エピック以下</option>
          </select>
        </div>

        <div class="setting-row" style="margin-top:8px;">
          <div>
            <strong>自動処理モード</strong>
            <div class="hint-text">銘付き装備を自動で欠片分解して厳選できます</div>
          </div>
          <select id="setting-autoloot-mode" class="strategy-select">
            <option value="sell" ${autoLootMode === "sell" ? "selected" : ""}>売却のみ</option>
            <option value="dismantle_affixed" ${autoLootMode === "dismantle_affixed" ? "selected" : ""}>銘付き分解／無銘売却</option>
          </select>
        </div>

        <div class="setting-row" style="margin-top:8px;">
          <div>
            <strong>熟練度の上昇ログ表示</strong>
            <div class="hint-text">どの熟練度が上がったかを探索・戦闘ログに表示します</div>
          </div>
          <button type="button" class="btn btn-small toggle-btn ${showMasteryGainLog ? "active" : ""}" id="btn-toggle-mastery-log">
            ${showMasteryGainLog ? "ON" : "OFF"}
          </button>
        </div>
      </section>

      <section class="setting-section">
        <div class="section-header-row">
          <h3 class="sub-heading" style="margin:0;border:none;padding:0;">🗝 古代秘宝（機能改善レリック）</h3>
          <span class="badge badge-subtle">所持 ${ownedRelicCount} / ${RELICS.length}</span>
        </div>
        <p class="hint-text" style="margin:3px 0 6px;">各地の隠しダンジョンや関所で獲得した秘宝を個別にON/OFFできます。</p>
        <div class="relic-list">${relicRowsHtml}</div>
      </section>

      <section class="setting-section">
        <h3 class="sub-heading">デバッグモード（動作確認用）</h3>
        <div class="setting-row">
          <div>
            <strong>デバッグモード</strong>
            <div class="hint-text">ONにすると探索画面に8x倍速が追加され、テスト用コマンドが使えます</div>
          </div>
          <button type="button" class="btn btn-small toggle-btn ${debugMode ? "active" : ""}" id="btn-toggle-debug">
            ${debugMode ? "ON" : "OFF"}
          </button>
        </div>

        ${
          canUseSpdDynamic
            ? `
        <div class="setting-row" style="margin-top:8px;">
          <div>
            <strong>SPD連動の戦闘間隔加速（やりこみ試験）</strong>
            <div class="hint-text">高SPD帯（50→100→200…）に応じて行動間隔が対数カーブで短縮（現在 ${delaySec}秒 / 補正 ×${spdFactor.toFixed(2)}）</div>
          </div>
          <button type="button" class="btn btn-small toggle-btn ${spdDynamic ? "active" : ""}" id="btn-toggle-spd-dynamic">
            ${spdDynamic ? "ON" : "OFF"}
          </button>
        </div>
        `
            : ""
        }

        ${
          debugMode
            ? `
          <div class="debug-grid">
            <button type="button" class="btn btn-small" id="dbg-add-exp-100">全員 +100 EXP</button>
            <button type="button" class="btn btn-small" id="dbg-add-exp-500">全員 +500 EXP</button>
            <button type="button" class="btn btn-small" id="dbg-add-gold">所持金 +500 G</button>
            <button type="button" class="btn btn-small" id="dbg-add-kills">討伐数 +5</button>
            <button type="button" class="btn btn-small" id="dbg-drop-equip">ランダム装備生成</button>
            <button type="button" class="btn btn-small" id="dbg-drop-crest">クレスト生成</button>
            <button type="button" class="btn btn-small" id="dbg-add-materials">全素材 +10個</button>
            <button type="button" class="btn btn-small" id="dbg-add-shards">欠片・保護石付与</button>
            <button type="button" class="btn btn-small" id="dbg-mastery-exp">熟練度 +50 EXP</button>
            <button type="button" class="btn btn-small" id="dbg-discover-dungeon">隠しダンジョン発見</button>
            <button type="button" class="btn btn-small" id="dbg-unlock-all-regions">全エリア解放</button>
            <button type="button" class="btn btn-small" id="dbg-unlock-all-relics">全秘宝解放</button>
            <button type="button" class="btn btn-small" id="dbg-trigger-chain">🌠 連鎖イベント誘発</button>
            <button type="button" class="btn btn-small" id="dbg-trigger-stray">✨ はぐれ魔物誘発</button>
          </div>
        `
            : ""
        }
      </section>

      <section class="setting-section">
        <h3 class="sub-heading">セーブデータ管理</h3>
        <div class="setting-row">
          <div>
            <strong>データ初期化</strong>
            <div class="hint-text">進行状況を消去し、主人公Lv.1からやり直します</div>
          </div>
          <button type="button" class="btn btn-small btn-danger" id="btn-modal-reset-save">初期化する</button>
        </div>
      </section>
    </div>
  `;

  container.querySelector("#btn-close-settings").addEventListener("click", () => {
    lastSettingsFeedback = "";
    handlers.onClose();
  });

  container.querySelector("#setting-base-tick").addEventListener("change", (e) => {
    lastSettingsFeedback = "基準の行動間隔を変更しました。";
    handlers.onChangeBaseTickMs(Number(e.target.value));
  });

  const spdToggleBtn = container.querySelector("#btn-toggle-spd-dynamic");
  if (spdToggleBtn) {
    spdToggleBtn.addEventListener("click", () => {
      lastSettingsFeedback = `SPD連動加速を ${!spdDynamic ? "ON" : "OFF"} にしました。`;
      handlers.onToggleSpdDynamic();
    });
  }

  container.querySelector("#setting-autosell").addEventListener("change", (e) => {
    lastSettingsFeedback = "自動売却フィルターを更新しました。";
    handlers.onChangeAutoSell(e.target.value);
  });

  const autoLootModeSel = container.querySelector("#setting-autoloot-mode");
  if (autoLootModeSel) {
    autoLootModeSel.addEventListener("change", (e) => {
      lastSettingsFeedback =
        e.target.value === "dismantle_affixed"
          ? "自動処理モードを『銘付き分解／無銘売却』に変更しました。"
          : "自動処理モードを『売却のみ』に変更しました。";
      handlers.onChangeAutoLootMode?.(e.target.value);
    });
  }

  container.querySelector("#btn-toggle-mastery-log").addEventListener("click", () => {
    lastSettingsFeedback = `熟練度の上昇ログ表示を ${!showMasteryGainLog ? "ON" : "OFF"} にしました。`;
    handlers.onToggleMasteryLog();
  });

  container.querySelector("#btn-toggle-debug").addEventListener("click", () => {
    lastSettingsFeedback = `デバッグモードを ${!debugMode ? "ON" : "OFF"} にしました。`;
    handlers.onToggleDebugMode();
  });

  container.querySelector("#btn-modal-reset-save").addEventListener("click", () => {
    handlers.onResetSave();
  });

  for (const btn of container.querySelectorAll(".btn-toggle-relic")) {
    btn.addEventListener("click", () => {
      if (handlers.onToggleRelic) {
        lastSettingsFeedback = handlers.onToggleRelic(btn.dataset.relicId) || "";
      }
    });
  }

  if (debugMode) {
    container.querySelector("#dbg-add-exp-100").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugAddExp(100);
    });
    container.querySelector("#dbg-add-exp-500").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugAddExp(500);
    });
    container.querySelector("#dbg-add-gold").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugAddGold(500);
    });
    container.querySelector("#dbg-add-kills").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugAddKills(5);
    });
    container.querySelector("#dbg-drop-equip").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugDropEquip();
    });
    container.querySelector("#dbg-drop-crest").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugDropCrest();
    });
    container.querySelector("#dbg-add-materials").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugAddMaterials();
    });
    container.querySelector("#dbg-add-shards").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugAddShards();
    });
    container.querySelector("#dbg-mastery-exp").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugAddMasteryExp(50);
    });
    container.querySelector("#dbg-discover-dungeon").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugDiscoverDungeon();
    });
    container.querySelector("#dbg-unlock-all-regions").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugUnlockAllRegions();
    });
    container.querySelector("#dbg-unlock-all-relics").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugUnlockAllRelics();
    });
    container.querySelector("#dbg-trigger-chain").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugTriggerChain();
    });
    container.querySelector("#dbg-trigger-stray").addEventListener("click", () => {
      lastSettingsFeedback = handlers.onDebugTriggerStray();
    });
  }
}
