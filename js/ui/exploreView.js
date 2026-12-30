/**
 * 探索・戦闘タブのUIビュー
 * コンパクト2列グリッドカード（複数敵・パーティ一覧表示）、ターゲット選択、ダンジョン分岐、ボス予兆、直近30行ログを管理
 */

import {
  ELEMENT_LABELS,
  matchReaction,
  getSkillById,
  getStatusMeta,
  getBuffMeta
} from "../../data/skills.js";
import { getEffectiveMpCost } from "../state.js";
import { SECRET_DEPTH_CONFIG, supportsSecretDepth } from "../../data/regions.js";
import { getCaravanRankDef, getCaravanFacilityById } from "../../data/caravan.js";
import { ENEMY_TRAIT_META } from "../../data/enemies.js";

/**
 * 状態異常・一時バフ配列からバッジHTMLを生成する
 * @param {Array<{id: string, duration: number}>} statuses
 * @param {Array<{id: string, duration: number}>} [buffs=[]]
 * @returns {string}
 */
function renderStatusBadgesHtml(statuses, buffs = []) {
  const statusHtml = Array.isArray(statuses)
    ? statuses
        .map((s) => {
          const meta = getStatusMeta(s.id);
          const cls = meta ? meta.colorClass : "status-default";
          const icon = meta ? meta.icon : "";
          const name = meta ? meta.name : s.id;
          return `<span class="status-pill ${cls}">${icon}${name}(${s.duration})</span>`;
        })
        .join("")
    : "";
  const buffHtml = Array.isArray(buffs)
    ? buffs
        .map((b) => {
          const meta = getBuffMeta(b.id);
          const cls = meta ? meta.colorClass : "buff-default";
          const icon = meta ? meta.icon : "";
          const name = meta ? meta.name : b.id;
          return `<span class="status-pill buff-pill ${cls}">${icon}${name}(${b.duration})</span>`;
        })
        .join("")
    : "";
  return statusHtml + buffHtml;
}

/**
 * 探索・戦闘ビューを初期化して更新ハンドラを返す
 * @param {HTMLElement} container
 * @param {object} handlers
 * @returns {{ update: Function }}
 */
export function createExploreView(container, handlers) {
  container.innerHTML = `
    <div class="explore-layout">
      <!-- 隠しダンジョン新発見バナー -->
      <section class="card discovery-banner" id="exp-discovery-banner" hidden>
        <div class="section-header-row">
          <strong class="discovery-title">✦ 新エリア発見！</strong>
          <button type="button" class="btn btn-mini" id="btn-close-discovery">閉じる</button>
        </div>
        <p class="discovery-msg" id="exp-discovery-msg"></p>
        <button type="button" class="btn btn-small btn-primary" id="btn-goto-map-discovery">マップで確認する</button>
      </section>

      <!-- フィールド探索ヘッダー（ダンジョン分岐中は隠す／詳細は折りたたみ） -->
      <section class="card spot-banner" id="exp-spot-banner">
        <div class="spot-header-row">
          <button type="button" class="spot-toggle-btn" id="btn-toggle-spot-info" aria-expanded="false">
            <span class="spot-pin">📍</span>
            <span class="spot-title-inline" id="exp-spot-name"></span>
            <span class="spot-caret" id="exp-spot-caret">▾</span>
          </button>
          <span class="badge badge-field" id="exp-run-badge">自動周回中</span>
        </div>
        <div class="spot-details" id="exp-spot-details" hidden>
          <div class="spot-region-label" id="exp-region-name"></div>
          <p class="spot-desc spot-desc-compact" id="exp-spot-desc"></p>
        </div>
        <div class="battle-controls" id="exp-field-controls">
          <div class="btn-group">
            <button type="button" class="btn btn-primary btn-compact" id="btn-toggle-battle">一時停止</button>
            <button type="button" class="btn btn-mode btn-compact" id="btn-control-mode">操作:オート</button>
          </div>
          <div class="speed-group" role="group" aria-label="戦闘速度">
            <button type="button" class="btn btn-speed" data-speed="1">1x</button>
            <button type="button" class="btn btn-speed" data-speed="2">2x</button>
            <button type="button" class="btn btn-speed" data-speed="4">4x</button>
            <button type="button" class="btn btn-speed btn-debug-speed" data-speed="8" hidden>8x</button>
          </div>
        </div>
        <div class="battle-controls" id="exp-dungeon-battle-controls" hidden>
          <span class="hint-text" id="exp-dungeon-battle-hint">ダンジョン手動戦闘中（HP/MP引き継ぎ）</span>
          <button type="button" class="btn btn-small btn-danger" id="btn-retreat-battle">撤退して帰還</button>
        </div>
        <div class="battle-controls babel-controls-row" id="exp-babel-controls" hidden>
          <div class="btn-group">
            <button type="button" class="btn btn-compact" id="btn-babel-auto-advance">自動登攀:ON</button>
            <button type="button" class="btn btn-small btn-danger" id="btn-retreat-babel">撤退</button>
          </div>
        </div>
        <div class="blessing-bar" id="exp-blessing-bar" hidden></div>
        <div class="secret-depth-bar" id="exp-secret-depth-bar" hidden></div>
        <div class="caravan-explore-bar" id="exp-caravan-bar">
          <div class="caravan-explore-info" id="exp-caravan-info"></div>
          <button type="button" class="btn btn-mini" id="btn-open-caravan-quick">切替</button>
        </div>
      </section>

      <!-- 手動ダンジョン進行・分岐選択／踏破サマリーパネル -->
      <section class="card dungeon-panel" id="exp-dungeon-panel" hidden></section>

      <!-- バベルの塔：階層待機／敗北サマリーパネル -->
      <section class="card dungeon-panel" id="exp-babel-panel" hidden></section>

      <!-- 戦闘ステージ（コンパクト2列グリッド） -->
      <section class="card battle-stage" id="exp-battle-stage">
        <div class="stage-row-header">
          <span class="stage-section-label">敵</span>
          <span class="hint-text" id="exp-target-hint">タップで対象切替</span>
        </div>
        <div id="exp-enemies-list" class="units-grid"></div>
        <div class="stage-divider">VS</div>
        <div id="exp-allies-list" class="units-grid"></div>
      </section>

      <!-- 手動コマンドパネル -->
      <section class="card manual-panel" id="exp-manual-panel" hidden>
        <div class="section-header-row">
          <strong id="exp-manual-actor">行動選択</strong>
          <span class="badge badge-manual">コマンド待機</span>
        </div>
        <div class="cmd-grid" id="exp-manual-commands"></div>
      </section>

      <!-- 戦闘ログ（折りたたみ式・初期展開） -->
      <section class="card log-card">
        <button type="button" class="log-toggle-btn" id="btn-toggle-battle-log" aria-expanded="true">
          <span class="log-toggle-title">📜 戦闘ログ（直近30行） <span class="log-caret" id="exp-log-caret">▴ 閉じる</span></span>
          <span class="log-meta" id="exp-battle-meta">討伐 0</span>
        </button>
        <div class="log-latest-preview" id="exp-log-preview" hidden>探索の準備をしています…</div>
        <div class="battle-log-list" id="exp-battle-logs"></div>
      </section>
    </div>
  `;

  const discoveryBannerEl = container.querySelector("#exp-discovery-banner");
  const discoveryMsgEl = container.querySelector("#exp-discovery-msg");
  const closeDiscoveryBtnEl = container.querySelector("#btn-close-discovery");
  const gotoMapBtnEl = container.querySelector("#btn-goto-map-discovery");

  const spotBannerEl = container.querySelector("#exp-spot-banner");
  const toggleSpotInfoBtnEl = container.querySelector("#btn-toggle-spot-info");
  const spotCaretEl = container.querySelector("#exp-spot-caret");
  const spotDetailsEl = container.querySelector("#exp-spot-details");
  const regionNameEl = container.querySelector("#exp-region-name");
  const spotNameEl = container.querySelector("#exp-spot-name");
  const spotDescEl = container.querySelector("#exp-spot-desc");
  const statusBadgeEl = container.querySelector("#exp-run-badge");
  const fieldControlsEl = container.querySelector("#exp-field-controls");
  const dungeonBattleControlsEl = container.querySelector("#exp-dungeon-battle-controls");
  const dungeonBattleHintEl = container.querySelector("#exp-dungeon-battle-hint");
  const babelControlsEl = container.querySelector("#exp-babel-controls");
  const babelAutoBtnEl = container.querySelector("#btn-babel-auto-advance");
  const retreatBabelBtnEl = container.querySelector("#btn-retreat-babel");
  const blessingBarEl = container.querySelector("#exp-blessing-bar");
  const secretDepthBarEl = container.querySelector("#exp-secret-depth-bar");
  const caravanInfoEl = container.querySelector("#exp-caravan-info");
  const openCaravanQuickBtnEl = container.querySelector("#btn-open-caravan-quick");
  const retreatBattleBtnEl = container.querySelector("#btn-retreat-battle");

  const toggleBtnEl = container.querySelector("#btn-toggle-battle");
  const modeBtnEl = container.querySelector("#btn-control-mode");
  const speedBtns = Array.from(container.querySelectorAll(".btn-speed"));

  const dungeonPanelEl = container.querySelector("#exp-dungeon-panel");
  const babelPanelEl = container.querySelector("#exp-babel-panel");
  const battleStageEl = container.querySelector("#exp-battle-stage");
  const targetHintEl = container.querySelector("#exp-target-hint");
  const enemiesListEl = container.querySelector("#exp-enemies-list");
  const alliesListEl = container.querySelector("#exp-allies-list");
  const manualPanelEl = container.querySelector("#exp-manual-panel");
  const manualActorEl = container.querySelector("#exp-manual-actor");
  const manualCommandsEl = container.querySelector("#exp-manual-commands");
  const toggleLogBtnEl = container.querySelector("#btn-toggle-battle-log");
  const logCaretEl = container.querySelector("#exp-log-caret");
  const logPreviewEl = container.querySelector("#exp-log-preview");
  const battleMetaEl = container.querySelector("#exp-battle-meta");
  const logsEl = container.querySelector("#exp-battle-logs");

  let logExpanded = true;
  toggleLogBtnEl.addEventListener("click", () => {
    logExpanded = !logExpanded;
    logsEl.hidden = !logExpanded;
    logPreviewEl.hidden = logExpanded;
    logCaretEl.textContent = logExpanded ? "▴ 閉じる" : "▾ 開く";
    toggleLogBtnEl.setAttribute("aria-expanded", String(logExpanded));
    if (logExpanded) {
      logsEl.scrollTop = logsEl.scrollHeight;
    }
  });

  closeDiscoveryBtnEl.addEventListener("click", () => {
    handlers.onDismissDiscovery?.();
  });

  gotoMapBtnEl.addEventListener("click", () => {
    handlers.onDismissDiscovery?.();
    handlers.onGotoMap?.();
  });

  let spotInfoOpen = false;
  toggleSpotInfoBtnEl.addEventListener("click", () => {
    spotInfoOpen = !spotInfoOpen;
    spotDetailsEl.hidden = !spotInfoOpen;
    spotCaretEl.textContent = spotInfoOpen ? "▴" : "▾";
    toggleSpotInfoBtnEl.setAttribute("aria-expanded", String(spotInfoOpen));
  });

  toggleBtnEl.addEventListener("click", () => {
    handlers.onToggleRun();
  });

  modeBtnEl.addEventListener("click", () => {
    handlers.onToggleControlMode?.();
  });

  retreatBattleBtnEl.addEventListener("click", () => {
    handlers.onRetreatDungeon?.();
  });

  babelAutoBtnEl.addEventListener("click", () => {
    handlers.onBabelToggleAuto?.();
  });

  retreatBabelBtnEl.addEventListener("click", () => {
    handlers.onRetreatBabel?.();
  });

  babelPanelEl.addEventListener("click", (event) => {
    if (event.target.closest("#btn-babel-next")) {
      handlers.onBabelNextFloor?.();
      return;
    }
    if (event.target.closest("#btn-babel-retry")) {
      handlers.onBabelRetry?.();
      return;
    }
    if (event.target.closest("#btn-babel-panel-retreat")) {
      handlers.onRetreatBabel?.();
    }
  });

  secretDepthBarEl.addEventListener("click", (event) => {
    const btn = event.target.closest(".btn-exp-depth-step");
    if (!btn || btn.disabled) return;
    handlers.onSetSecretDepth?.(btn.dataset.spotId, Number(btn.dataset.depth));
  });

  if (openCaravanQuickBtnEl) {
    openCaravanQuickBtnEl.addEventListener("click", () => {
      handlers.onOpenCaravan?.();
    });
  }

  for (const btn of speedBtns) {
    btn.addEventListener("click", () => {
      handlers.onChangeSpeed(Number(btn.dataset.speed));
    });
  }

  enemiesListEl.addEventListener("click", (event) => {
    const card = event.target.closest(".unit-enemy");
    if (!card || !card.dataset.enemyId) return;
    handlers.onSelectTarget?.(card.dataset.enemyId);
  });

  manualCommandsEl.addEventListener("click", (event) => {
    const btn = event.target.closest(".cmd-btn");
    if (!btn || btn.disabled) return;
    handlers.onManualSkill?.(btn.dataset.skillId);
  });

  dungeonPanelEl.addEventListener("click", (event) => {
    const nodeBtn = event.target.closest(".dungeon-node-btn");
    if (nodeBtn) {
      handlers.onSelectDungeonNode?.(Number(nodeBtn.dataset.nodeIndex));
      return;
    }
    const potionBtn = event.target.closest("#btn-dg-potion");
    if (potionBtn && !potionBtn.disabled) {
      handlers.onUseDungeonPotion?.();
      return;
    }
    const retreatBtn = event.target.closest("#btn-dg-retreat");
    if (retreatBtn) {
      handlers.onRetreatDungeon?.();
      return;
    }
    const goRegionBtn = event.target.closest("#btn-dg-go-region");
    if (goRegionBtn) {
      handlers.onRetreatToRegion?.(goRegionBtn.dataset.regionId, goRegionBtn.dataset.spotId);
    }
  });

  const allyNodeMap = new Map();
  const enemyNodeMap = new Map();
  let lastStageMode = ""; // "exploring" | "battle"
  let lastLogSignature = "";
  let lastManualSignature = "";
  let lastDungeonPanelSignature = "";
  let lastBabelPanelSignature = "";

  function ensureEnemyRow(enemy) {
    let row = enemyNodeMap.get(enemy.id);
    if (!row) {
      const el = document.createElement("div");
      el.className = "unit-card unit-enemy unit-compact";
      el.dataset.enemyId = enemy.id;
      el.innerHTML = `
        <div class="unit-top">
          <span class="unit-name unit-name-ellipsis"><span class="target-mark" hidden>🎯</span><span class="name-text"></span></span>
          <span class="unit-sub"></span>
        </div>
        <div class="enemy-traits-row" hidden></div>
        <div class="boss-charge-alert" hidden></div>
        <div class="status-bar"></div>
        <div class="bar-wrap bar-compact">
          <div class="bar-label"><span>HP</span><span class="hp-text"></span></div>
          <div class="bar-track bar-track-sm"><div class="bar-fill bar-hp-enemy"></div></div>
        </div>
        <div class="bar-track bar-track-xs"><div class="bar-fill bar-ct"></div></div>
      `;
      enemiesListEl.appendChild(el);
      row = {
        el,
        targetMarkEl: el.querySelector(".target-mark"),
        nameTextEl: el.querySelector(".name-text"),
        subEl: el.querySelector(".unit-sub"),
        traitsEl: el.querySelector(".enemy-traits-row"),
        chargeAlertEl: el.querySelector(".boss-charge-alert"),
        statusBarEl: el.querySelector(".status-bar"),
        hpTextEl: el.querySelector(".hp-text"),
        hpBarEl: el.querySelector(".bar-hp-enemy"),
        ctBarEl: el.querySelector(".bar-ct"),
        lastStatusKey: "",
        lastTraitsKey: ""
      };
      enemyNodeMap.set(enemy.id, row);
    }
    return row;
  }

  function ensureAllyRow(ally) {
    let row = allyNodeMap.get(ally.id);
    if (!row) {
      const el = document.createElement("div");
      el.className = "unit-card unit-ally unit-compact";
      el.innerHTML = `
        <div class="unit-top">
          <div class="unit-name-wrap">
            <span class="row-tag"></span>
            <span class="unit-name unit-name-ellipsis"></span>
          </div>
          <span class="char-lv-inline ally-lv-text"></span>
        </div>
        <div class="unit-job-line">
          <span class="unit-job-name"></span>
          <span class="job-lv-inline ally-jlv-text"></span>
        </div>
        <div class="status-bar"></div>
        <div class="bars-inline">
          <div class="bar-wrap bar-compact">
            <div class="bar-label"><span>HP</span><span class="hp-text"></span></div>
            <div class="bar-track bar-track-sm"><div class="bar-fill bar-hp"></div></div>
          </div>
          <div class="bar-wrap bar-compact">
            <div class="bar-label"><span>MP</span><span class="mp-text"></span></div>
            <div class="bar-track bar-track-sm"><div class="bar-fill bar-mp"></div></div>
          </div>
        </div>
        <div class="ally-bottom-row">
          <div class="ct-mini">
            <span>CT</span>
            <div class="bar-track bar-track-xs"><div class="bar-fill bar-ct"></div></div>
          </div>
          <select class="strategy-select strategy-select-compact" aria-label="作戦AI">
            <option value="aggressive">全力攻撃</option>
            <option value="combo">連携優先</option>
            <option value="heal_priority">回復優先</option>
            <option value="balanced">均等使用</option>
            <option value="skill_train">スキル育成</option>
            <option value="conserve">MP温存</option>
          </select>
        </div>
      `;
      const selectEl = el.querySelector(".strategy-select");
      selectEl.addEventListener("change", (event) => {
        handlers.onChangeStrategy(ally.id, event.target.value);
      });

      alliesListEl.appendChild(el);
      row = {
        el,
        rowTagEl: el.querySelector(".row-tag"),
        nameEl: el.querySelector(".unit-name"),
        lvEl: el.querySelector(".ally-lv-text"),
        jobNameEl: el.querySelector(".unit-job-name"),
        jobLvEl: el.querySelector(".ally-jlv-text"),
        statusBarEl: el.querySelector(".status-bar"),
        hpTextEl: el.querySelector(".hp-text"),
        hpBarEl: el.querySelector(".bar-hp"),
        mpTextEl: el.querySelector(".mp-text"),
        mpBarEl: el.querySelector(".bar-mp"),
        ctBarEl: el.querySelector(".bar-ct"),
        selectEl,
        lastStatusKey: ""
      };
      allyNodeMap.set(ally.id, row);
    }
    return row;
  }

  /**
   * 手動コマンドパネルの差分更新（防御・ポーション・連携強調に対応）
   * @param {object} snapshot
   */
  function updateManualPanel(snapshot) {
    if (!snapshot.waitingCommand || !snapshot.pendingActorId) {
      manualPanelEl.hidden = true;
      lastManualSignature = "";
      return;
    }

    const actor = snapshot.allies.find((a) => a.id === snapshot.pendingActorId);
    if (!actor) {
      manualPanelEl.hidden = true;
      return;
    }

    const targetEnemy =
      snapshot.enemies.find((e) => e.id === snapshot.selectedTargetId && e.hp > 0) ||
      snapshot.enemies.find((e) => e.hp > 0);
    const enemyStatuses = (targetEnemy?.statuses || []).map((s) => s.id).join(",");
    const isCharging = Boolean(targetEnemy?.charging);
    const cdKey = Object.entries(actor.skillCooldowns || {})
      .sort()
      .map(([k, v]) => `${k}:${v}`)
      .join(",");
    const sig = `${actor.id}:${actor.mp}:${actor.stats?.mpCostCutPct || 0}:${(actor.skills || []).join(",")}:${cdKey}:${
      targetEnemy?.id || ""
    }:${enemyStatuses}:${isCharging}:${snapshot.mode}:${snapshot.potionsRemaining}`;
    manualPanelEl.hidden = false;
    if (sig === lastManualSignature) return;
    lastManualSignature = sig;

    const targetSuffix = targetEnemy ? ` → ${targetEnemy.name}` : "";
    manualActorEl.textContent = `${actor.name}（MP ${actor.mp}/${actor.maxMp}）${targetSuffix}`;

    const skillIds = ["skill_basic_attack", ...(actor.skills || []), "skill_defend"];
    const uniqueSkills = [];
    const seen = new Set();
    for (const id of skillIds) {
      if (seen.has(id)) continue;
      seen.add(id);
      const sk = getSkillById(id);
      if (sk && sk.type === "active") {
        uniqueSkills.push(sk);
      }
    }

    const buttonsHtml = uniqueSkills
      .map((sk) => {
        const effectiveCost = getEffectiveMpCost(actor, sk);
        const cdRem = actor.skillCooldowns?.[sk.id] || 0;
        const canAfford = actor.mp >= effectiveCost && cdRem <= 0;
        const matchingReaction = targetEnemy ? matchReaction(targetEnemy, sk) : null;
        const mpLabel =
          cdRem > 0
            ? `CD:残${cdRem}`
            : effectiveCost > 0
              ? effectiveCost < (sk.mp_cost || 0)
                ? `MP ${effectiveCost}(軽減)`
                : `MP ${effectiveCost}`
              : "MP 0";

        const elemLabel =
          sk.element && sk.element !== "none"
            ? `[${ELEMENT_LABELS[sk.element] || sk.element}] `
            : "";

        let subDesc = sk.is_heal ? "回復" : `威力 ${sk.power_rate}倍`;
        if (sk.is_defend) {
          subDesc = "被ダメ半減 / MP+4";
        }

        const comboText = matchingReaction
          ? isCharging && matchingReaction.cancel_boss_charge
            ? `${matchingReaction.icon || "⚡"} 大技ブレイク可能!`
            : `${matchingReaction.icon || "⚡"} ${matchingReaction.name} 発動可!`
          : null;

        return `
          <button
            type="button"
            class="cmd-btn ${matchingReaction ? "cmd-btn-combo" : ""}"
            data-skill-id="${sk.id}"
            ${canAfford ? "" : "disabled"}
          >
            <div class="cmd-btn-top">
              <strong>${elemLabel}${sk.name}</strong>
              <span class="cmd-mp">${mpLabel}</span>
            </div>
            ${
              comboText
                ? `<div class="cmd-combo-tag">${comboText}</div>`
                : `<div class="cmd-desc">${subDesc}</div>`
            }
          </button>
        `;
      })
      .join("");

    const potionBtnHtml =
      snapshot.mode === "dungeon"
        ? `
          <button
            type="button"
            class="cmd-btn"
            data-skill-id="item_potion"
            ${snapshot.potionsRemaining > 0 ? "" : "disabled"}
          >
            <div class="cmd-btn-top">
              <strong>🧪 ポーション</strong>
              <span class="cmd-mp">残 ${snapshot.potionsRemaining}</span>
            </div>
            <div class="cmd-desc">HP割合最低の味方を50%回復</div>
          </button>
        `
        : "";

    manualCommandsEl.innerHTML = buttonsHtml + potionBtnHtml;
  }

  /**
   * ダンジョン進行パネル（分岐選択 / 踏破クリア / 敗北帰還）を更新する
   * @param {object} state
   * @param {object|null} dungeonSnapshot
   */
  function updateDungeonPanel(state, dungeonSnapshot) {
    if (!dungeonSnapshot || !dungeonSnapshot.active || dungeonSnapshot.phase === "in_battle") {
      dungeonPanelEl.hidden = true;
      lastDungeonPanelSignature = "";
      return;
    }

    dungeonPanelEl.hidden = false;
    const resKey = Object.entries(dungeonSnapshot.partyResources || {})
      .map(([id, r]) => `${id}:${r.hp}/${r.mp}`)
      .join(",");
    const nodeSig = (dungeonSnapshot.nodeChoices || []).map((n) => `${n.id}:${n.title}`).join("|");
    const sig = `${dungeonSnapshot.phase}:${dungeonSnapshot.currentStep}:${dungeonSnapshot.potions}:${resKey}:${dungeonSnapshot.lastEventText}:${nodeSig}`;
    if (sig === lastDungeonPanelSignature) return;
    lastDungeonPanelSignature = sig;

    const spot = dungeonSnapshot.spot;
    if (dungeonSnapshot.phase === "choosing_node") {
      const partyBars = state.party
        .map((c) => {
          const r = dungeonSnapshot.partyResources?.[c.id] || {
            hp: 100,
            maxHp: 100,
            mp: 20,
            maxMp: 20
          };
          const hpPct = Math.round((r.hp / r.maxHp) * 100);
          const mpPct = Math.round((r.mp / r.maxMp) * 100);
          return `
            <div class="dg-member-mini">
              <div class="bar-label"><strong>${c.name}</strong><span>HP ${r.hp}/${r.maxHp} · MP ${r.mp}/${r.maxMp}</span></div>
              <div class="bar-track bar-track-sm"><div class="bar-fill bar-hp" style="width:${hpPct}%"></div></div>
              <div class="bar-track bar-track-sm" style="margin-top:3px;"><div class="bar-fill bar-mp" style="width:${mpPct}%"></div></div>
            </div>
          `;
        })
        .join("");

      const nodesHtml = (dungeonSnapshot.nodeChoices || [])
        .map(
          (node, idx) => `
            <button type="button" class="dungeon-node-btn ${
              node.type === "boss" ? "dungeon-node-boss" : ""
            }" data-node-index="${idx}">
              <div class="section-header-row">
                <strong>${node.title}</strong>
                <span class="badge ${node.type === "boss" ? "badge-paused" : "badge-subtle"}">${
            node.riskLabel
          }</span>
              </div>
              <p class="skill-desc">${node.description}</p>
            </button>
          `
        )
        .join("");

      dungeonPanelEl.innerHTML = `
        <div class="section-header-row">
          <div>
            <div class="spot-region-label">${dungeonSnapshot.region?.name || ""} / 手動ダンジョン探索</div>
            <h2>${spot?.name || ""}${dungeonSnapshot.secretDepth > 0 ? `［深${dungeonSnapshot.secretDepth}］` : ""}</h2>
          </div>
          <span class="badge badge-manual">Step ${dungeonSnapshot.currentStep} / ${dungeonSnapshot.totalSteps}</span>
        </div>
        ${
          dungeonSnapshot.lastEventText
            ? `<div class="feedback-banner" style="margin:6px 0;">${dungeonSnapshot.lastEventText}</div>`
            : ""
        }
        <div class="dg-party-box">${partyBars}</div>
        <div class="dg-actions-bar">
          <button type="button" class="btn btn-small" id="btn-dg-potion" ${
            dungeonSnapshot.potions > 0 ? "" : "disabled"
          }>🧪 ポーション使用（残 ${dungeonSnapshot.potions}）</button>
          <button type="button" class="btn btn-small btn-danger" id="btn-dg-retreat">街へ帰還（獲得品持ち帰り）</button>
        </div>
        <h3 class="sub-heading">進むルートを選択</h3>
        <div class="dungeon-node-grid">${nodesHtml}</div>
      `;
    } else if (dungeonSnapshot.phase === "cleared" || dungeonSnapshot.phase === "failed") {
      const isCleared = dungeonSnapshot.phase === "cleared";
      const summary = dungeonSnapshot.runSummary || {};
      const bonusHtml = (summary.firstClearMessages || [])
        .map((m) => `<div class="feedback-banner" style="margin-top:6px;">★ ${m}</div>`)
        .join("");
      const bonusNotesHtml =
        Array.isArray(summary.bonusNotes) && summary.bonusNotes.length > 0
          ? `<div class="inv-item-card" style="margin-top:6px;">
              <div class="hint-text" style="margin-bottom:3px;"><strong>獲得ボーナス内訳</strong></div>
              ${summary.bonusNotes.map((n) => `<div class="hint-text" style="margin:2px 0;">・${n}</div>`).join("")}
            </div>`
          : "";

      dungeonPanelEl.innerHTML = `
        <div class="section-header-row">
          <h2>${isCleared ? `🎉 ${spot?.name} 踏破完了！` : `↩ ${spot?.name} から帰還`}</h2>
          <span class="badge ${isCleared ? "" : "badge-paused"}">${
        isCleared ? "クリア" : "安全撤退"
      }</span>
        </div>
        <p class="spot-desc">${dungeonSnapshot.lastEventText}</p>
        <div class="inv-item-card">
          <div>今回の獲得ゴールド：<strong>+${summary.gainedGold || 0} G</strong></div>
          <div>今回の獲得装備・紋章：<strong>${summary.gainedItems || 0} 個</strong></div>
          <div class="hint-text">獲得した装備・素材はすべて所持品へ保存されています。</div>
        </div>
        ${bonusNotesHtml}
        ${bonusHtml}
        <div class="btn-group" style="margin-top:10px;">
          ${
            summary.unlockedRegionId && summary.unlockedRegionFirstSpotId
              ? `<button type="button" class="btn btn-primary" id="btn-dg-go-region" data-region-id="${summary.unlockedRegionId}" data-spot-id="${summary.unlockedRegionFirstSpotId}">⛵ ${summary.unlockedRegionName}へ旅立つ！</button>`
              : ""
          }
          <button type="button" class="btn btn-small" id="btn-dg-retreat">フィールド周回へ戻る</button>
        </div>
      `;
    }
  }

  function updateBabelPanel(state, babelSnapshot) {
    if (!babelSnapshot || !babelSnapshot.active || babelSnapshot.phase === "in_battle") {
      babelPanelEl.hidden = true;
      lastBabelPanelSignature = "";
      return;
    }
    babelPanelEl.hidden = false;
    const summary = babelSnapshot.runSummary || {};
    const sig = `${babelSnapshot.phase}:${babelSnapshot.currentFloor}:${babelSnapshot.autoAdvance}:${summary.floorsCleared}:${babelSnapshot.lastEventText}`;
    if (sig === lastBabelPanelSignature) return;
    lastBabelPanelSignature = sig;

    const isCleared = babelSnapshot.phase === "floor_cleared";
    const milestoneHtml = (summary.milestoneMessages || [])
      .map((m) => `<div class="feedback-banner" style="margin-top:6px;">${m}</div>`)
      .join("");
    const dropsHtml =
      Array.isArray(summary.towerDrops) && summary.towerDrops.length > 0
        ? `<div class="hint-text" style="margin-top:4px;">💎 塔限定ドロップ：${summary.towerDrops.join(" / ")}</div>`
        : "";
    const partyBars = (state.party || [])
      .map((c) => {
        const r = babelSnapshot.partyResources?.[c.id] || { hp: 100, maxHp: 100, mp: 20, maxMp: 20 };
        const hpPct = Math.round((r.hp / Math.max(1, r.maxHp)) * 100);
        const mpPct = Math.round((r.mp / Math.max(1, r.maxMp)) * 100);
        return `
          <div class="dg-member-mini">
            <div class="bar-label"><strong>${c.name}</strong><span>HP ${r.hp}/${r.maxHp} · MP ${r.mp}/${r.maxMp}</span></div>
            <div class="bar-track bar-track-sm"><div class="bar-fill bar-hp" style="width:${hpPct}%"></div></div>
            <div class="bar-track bar-track-sm" style="margin-top:3px;"><div class="bar-fill bar-mp" style="width:${mpPct}%"></div></div>
          </div>
        `;
      })
      .join("");

    babelPanelEl.innerHTML = `
      <div class="section-header-row">
        <h2>${isCleared ? `🗼 バベルの塔（次：${babelSnapshot.currentFloor}F）` : `↩ バベルの塔 ${babelSnapshot.currentFloor}F で撤退`}</h2>
        <span class="badge ${isCleared ? "badge-master" : "badge-paused"}">${isCleared ? "突破" : "挑戦終了"}</span>
      </div>
      <p class="spot-desc">${babelSnapshot.lastEventText}</p>
      <div class="dg-party-box">${partyBars}</div>
      <div class="inv-item-card" style="margin-top:6px;">
        <div>今回突破階層：<strong>${summary.floorsCleared || 0} 層</strong>（最高記録：<strong>${babelSnapshot.bestFloor || 0} F</strong>）</div>
        <div>獲得ゴールド：<strong>+${(summary.gainedGold || 0).toLocaleString()} G</strong> ／ 獲得装備：<strong>${summary.gainedItems || 0} 個</strong></div>
        ${dropsHtml}
      </div>
      ${milestoneHtml}
      <div class="btn-group" style="margin-top:10px;">
        ${
          isCleared
            ? `<button type="button" class="btn btn-primary" id="btn-babel-next">▶ ${babelSnapshot.currentFloor}F へ進む</button>`
            : `<button type="button" class="btn btn-primary" id="btn-babel-retry">🔁 チェックポイントから再挑戦</button>`
        }
        <button type="button" class="btn btn-small" id="btn-babel-panel-retreat">フィールド周回へ戻る</button>
      </div>
    `;
  }

  /**
   * 状態変更時に探索・戦闘UIを差分更新する
   * @param {object} state
   * @param {object} snapshot
   * @param {object|null} [dungeonSnapshot]
   * @param {object|null} [babelSnapshot]
   */
  function update(state, snapshot, dungeonSnapshot = null, babelSnapshot = null) {
    if (snapshot.lastDiscovery) {
      discoveryBannerEl.hidden = false;
      discoveryMsgEl.textContent = `${snapshot.lastDiscovery.message}（《${snapshot.lastDiscovery.spotName}》が解放されました！）`;
    } else {
      discoveryBannerEl.hidden = true;
    }

    const inDungeonMenu =
      dungeonSnapshot && dungeonSnapshot.active && dungeonSnapshot.phase !== "in_battle";
    const inBabelMenu =
      babelSnapshot && babelSnapshot.active && babelSnapshot.phase !== "in_battle";
    const inDungeonBattle = snapshot.mode === "dungeon";
    const inBabelBattle = snapshot.mode === "babel";

    spotBannerEl.hidden = Boolean(inDungeonMenu || inBabelMenu);
    battleStageEl.hidden = Boolean(inDungeonMenu || inBabelMenu);
    fieldControlsEl.hidden = Boolean(inDungeonBattle);
    toggleBtnEl.hidden = Boolean(inBabelBattle);
    dungeonBattleControlsEl.hidden = !inDungeonBattle;
    babelControlsEl.hidden = !inBabelBattle;

    if (babelAutoBtnEl && babelSnapshot) {
      babelAutoBtnEl.textContent = babelSnapshot.autoAdvance ? "自動登攀:ON" : "自動登攀:OFF";
      babelAutoBtnEl.classList.toggle("active", Boolean(babelSnapshot.autoAdvance));
    }

    updateDungeonPanel(state, dungeonSnapshot);
    updateBabelPanel(state, babelSnapshot);

    if (dungeonBattleHintEl && inDungeonBattle) {
      dungeonBattleHintEl.textContent = snapshot.isDungeonBoss
        ? "⚔️ ボス戦（手動コマンド・HP/MP引き継ぎ）"
        : snapshot.dungeonAutoActive
          ? "🗺 迷宮道中オート中（ボス戦は自動手動・HP/MP引き継ぎ）"
          : "ダンジョン手動戦闘中（HP/MP引き継ぎ）";
    }

    if (inBabelBattle) {
      regionNameEl.textContent = `無限試練塔 / ${snapshot.isBabelBoss ? "ボス階層" : "通常階層"}`;
      spotNameEl.textContent = `🗼 バベルの塔 ${snapshot.babelFloor}F${snapshot.isBabelBoss ? "【BOSS】" : ""}`;
      spotDescEl.textContent = "HP/MP引き継ぎ連戦。5Fクリアごとに全員全回復＆チェックポイント解放。";
    } else if (inDungeonBattle && snapshot.dungeonSpot) {
      regionNameEl.textContent = `${snapshot.region ? snapshot.region.name : ""} / ${
        snapshot.isDungeonBoss
          ? "ダンジョンボス戦"
          : snapshot.dungeonAutoActive
            ? "迷宮道中オート"
            : "手動ダンジョン戦闘"
      }`;
      spotNameEl.textContent =
        snapshot.dungeonSecretDepth > 0
          ? `${snapshot.dungeonSpot.name}［深${snapshot.dungeonSecretDepth}］`
          : snapshot.dungeonSpot.name;
      spotDescEl.textContent = snapshot.dungeonSpot.description;
    } else {
      regionNameEl.textContent = snapshot.region ? snapshot.region.name : "";
      spotNameEl.textContent =
        supportsSecretDepth(snapshot.spot) && snapshot.secretDepth > 0
          ? `${snapshot.spot.name}［深${snapshot.secretDepth}］`
          : snapshot.spot ? snapshot.spot.name : "";
      spotDescEl.textContent = snapshot.spot ? snapshot.spot.description : "";
    }

    statusBadgeEl.textContent = snapshot.waitingCommand
      ? "コマンド入力待ち"
      : inBabelBattle
      ? `バベル ${snapshot.babelFloor}F`
      : inDungeonBattle
      ? snapshot.dungeonAutoActive
        ? "迷宮オート中"
        : "ダンジョン戦闘中"
      : snapshot.exploring
      ? snapshot.running
        ? "探索中"
        : "一時停止中"
      : snapshot.running
      ? "自動周回中"
      : "一時停止中";
    statusBadgeEl.classList.toggle("badge-paused", !snapshot.running && !inDungeonBattle);

    toggleBtnEl.textContent = snapshot.running ? "一時停止" : "周回再開";
    toggleBtnEl.classList.toggle("btn-paused", !snapshot.running);

    const isManual = snapshot.controlMode === "manual";
    modeBtnEl.textContent = isManual ? "操作:手動" : "操作:オート";
    modeBtnEl.classList.toggle("active", isManual);

    const unlockedSpeeds = snapshot.unlockedSpeeds || [1];
    for (const btn of speedBtns) {
      const spd = Number(btn.dataset.speed);
      if (btn.classList.contains("btn-debug-speed")) {
        btn.hidden = !snapshot.debugMode;
      }
      const isLocked = !unlockedSpeeds.includes(spd);
      btn.classList.toggle("btn-speed-locked", isLocked);
      btn.textContent = isLocked ? `🔒${spd}x` : `${spd}x`;
      btn.classList.toggle("active", spd === snapshot.speed);
    }

    if (snapshot.exploreBlessing && !inDungeonBattle) {
      const b = snapshot.exploreBlessing;
      blessingBarEl.hidden = false;
      blessingBarEl.innerHTML = `${b.icon} <strong>${b.name}</strong>：${b.summary}（残り${b.remainingBattles}戦）`;
    } else {
      blessingBarEl.hidden = true;
      blessingBarEl.innerHTML = "";
    }

    if (!inDungeonBattle && !inBabelBattle && supportsSecretDepth(snapshot.spot) && snapshot.secretDepthState) {
      const ds = snapshot.secretDepthState;
      const maxD = SECRET_DEPTH_CONFIG.maxDepth || 5;
      const limit = snapshot.debugMode ? maxD : ds.maxUnlocked;
      const effLv = (snapshot.spot.recommended_lv || 75) + ds.selected * (SECRET_DEPTH_CONFIG.levelStep || 12);
      const reqWins = SECRET_DEPTH_CONFIG.fieldWinsPerDepth || 25;
      const progText =
        ds.maxUnlocked < maxD || !ds.clearedDepths.includes(maxD)
          ? `進捗 ${ds.fieldWins}/${reqWins}勝`
          : "全深度制覇";
      secretDepthBarEl.hidden = false;
      secretDepthBarEl.innerHTML = `
        <span>✨ 覚醒深度 <strong>${ds.selected}/${maxD}</strong>（推奨Lv.${effLv}・${progText}）</span>
        <span class="btn-group">
          <button type="button" class="btn btn-mini btn-exp-depth-step" data-spot-id="${snapshot.spot.id}" data-depth="${ds.selected - 1}" ${ds.selected <= 0 ? "disabled" : ""}>−</button>
          <button type="button" class="btn btn-mini btn-exp-depth-step" data-spot-id="${snapshot.spot.id}" data-depth="${ds.selected + 1}" ${ds.selected >= limit ? "disabled" : ""}>＋</button>
        </span>
      `;
    } else {
      secretDepthBarEl.hidden = true;
      secretDepthBarEl.innerHTML = "";
    }

    if (caravanInfoEl) {
      const rankDef = getCaravanRankDef(state?.caravan?.rank || 1);
      const activeIds = Array.isArray(state?.caravan?.activeSlots) ? state.caravan.activeSlots : [];
      const chipsHtml =
        activeIds.length > 0
          ? activeIds
              .map((id) => {
                const fac = getCaravanFacilityById(id);
                const lv = state?.caravan?.facilities?.[id] || 0;
                return fac && lv > 0
                  ? `<span class="caravan-mini-chip">${fac.icon}${fac.shortName}Lv.${lv}</span>`
                  : "";
              })
              .join("")
          : `<span class="hint-text">稼働なし</span>`;
      caravanInfoEl.innerHTML = `<span class="caravan-mini-rank">${rankDef.icon}R${rankDef.rank}</span>${chipsHtml}`;
    }

    // 道中探索中 vs 戦闘中のステージ表示切替
    const isExploringStage = Boolean(snapshot.exploring && !inDungeonBattle);
    if (isExploringStage) {
      if (lastStageMode !== "exploring") {
        lastStageMode = "exploring";
        enemyNodeMap.clear();
        enemiesListEl.innerHTML = `
          <div class="explore-stage-card">
            <div class="explore-stage-head">
              <strong class="explore-stage-title"></strong>
              <span class="badge explore-special-badge" hidden>✨ 特別イベント</span>
            </div>
            <p class="explore-stage-text" hidden></p>
          </div>
        `;
      }
      enemiesListEl.classList.add("units-single");
      targetHintEl.hidden = true;

      const spotTitle = snapshot.spot ? snapshot.spot.name : "街道";
      const isSpecial = Boolean(snapshot.exploreSpecial);

      const cardEl = enemiesListEl.querySelector(".explore-stage-card");
      if (cardEl) {
        cardEl.classList.toggle("explore-stage-special", isSpecial);
        cardEl.querySelector(".explore-stage-title").textContent = `🧭 探索中…（${spotTitle}）`;
        const badgeEl = cardEl.querySelector(".explore-special-badge");
        badgeEl.hidden = !isSpecial;
        badgeEl.textContent = snapshot.exploreSpecialTitle || "✨ 特別イベント";
        const textEl = cardEl.querySelector(".explore-stage-text");
        textEl.hidden = !isSpecial;
        textEl.textContent = isSpecial ? snapshot.lastExploreText || "" : "";
      }
    } else {
      if (lastStageMode !== "battle") {
        lastStageMode = "battle";
        enemyNodeMap.clear();
        enemiesListEl.innerHTML = "";
      }

      // 敵構成が変化した場合のみDOM再構築（1体の時は全幅、複数時は2列グリッド）
      const currentEnemyIds = snapshot.enemies.map((e) => e.id).join(",");
      const cachedEnemyIds = Array.from(enemyNodeMap.keys()).join(",");
      if (currentEnemyIds !== cachedEnemyIds) {
        enemyNodeMap.clear();
        enemiesListEl.innerHTML = "";
      }
      enemiesListEl.classList.toggle("units-single", snapshot.enemies.length <= 1);
      targetHintEl.hidden = snapshot.enemies.length <= 1;

      for (const enemy of snapshot.enemies) {
        const row = ensureEnemyRow(enemy);
        const elemLabel = ELEMENT_LABELS[enemy.element] || "無";
        const isTargeted =
          snapshot.enemies.length > 1 &&
          enemy.hp > 0 &&
          snapshot.selectedTargetId === enemy.id;
        row.targetMarkEl.hidden = !isTargeted;
        row.nameTextEl.textContent = `${enemy.isBoss ? "👑 " : enemy.isRare ? "✨ " : ""}${enemy.name}`;
        row.subEl.textContent = `Lv.${enemy.level} ${elemLabel}`;

        const traitEntries = Object.entries(enemy.traits || {}).filter(([, val]) => val > 0);
        const traitsKey = traitEntries.map(([k, v]) => `${k}:${v}`).join(",");
        if (traitsKey !== row.lastTraitsKey) {
          row.lastTraitsKey = traitsKey;
          if (traitEntries.length > 0) {
            row.traitsEl.hidden = false;
            row.traitsEl.innerHTML = traitEntries
              .map(([k]) => {
                const meta = ENEMY_TRAIT_META[k] || { icon: "✦", short: k };
                return `<span class="enemy-trait-chip" title="${meta.label}">${meta.icon}${meta.short}</span>`;
              })
              .join("");
          } else {
            row.traitsEl.hidden = true;
            row.traitsEl.innerHTML = "";
          }
        }

        if (enemy.charging) {
          row.chargeAlertEl.hidden = false;
          row.chargeAlertEl.textContent = `⚠️ 大技予兆チャージ中！`;
        } else {
          row.chargeAlertEl.hidden = true;
        }

        const statusKey = `${(enemy.statuses || []).map((s) => `${s.id}:${s.duration}`).join(",")}|${(enemy.buffs || []).map((b) => `${b.id}:${b.duration}`).join(",")}`;
        if (statusKey !== row.lastStatusKey) {
          row.lastStatusKey = statusKey;
          row.statusBarEl.innerHTML = renderStatusBadgesHtml(enemy.statuses, enemy.buffs);
        }

        row.hpTextEl.textContent = `${enemy.hp}/${enemy.maxHp}`;
        const hpPct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
        row.hpBarEl.style.width = `${hpPct}%`;
        const ctPct = Math.max(0, Math.min(100, enemy.ct));
        row.ctBarEl.style.width = `${ctPct}%`;
        row.el.classList.toggle("unit-dead", enemy.hp <= 0);
        row.el.classList.toggle("unit-charging", Boolean(enemy.charging));
        row.el.classList.toggle("unit-rare", Boolean(enemy.isRare));
        row.el.classList.toggle("unit-targeted", isTargeted);
      }
    }

    // 味方構成が変化した場合のみDOM再構築
    const currentAllyIds = snapshot.allies.map((a) => a.id).join(",");
    const cachedAllyIds = Array.from(allyNodeMap.keys()).join(",");
    if (currentAllyIds !== cachedAllyIds) {
      allyNodeMap.clear();
      alliesListEl.innerHTML = "";
    }
    alliesListEl.classList.toggle("units-single", snapshot.allies.length <= 1);

    for (const ally of snapshot.allies) {
      const row = ensureAllyRow(ally);
      row.rowTagEl.textContent = ally.row === "front" ? "前" : "後";
      row.nameEl.textContent = `${ally.name}${ally.defending ? "[防]" : ""}`;
      row.lvEl.textContent = `Lv.${ally.level}`;
      row.jobNameEl.textContent = ally.jobName || "冒険者";
      row.jobLvEl.textContent = `JLv.${ally.jobLevel || 1}`;

      const statusKey = `${(ally.statuses || []).map((s) => `${s.id}:${s.duration}`).join(",")}|${(ally.buffs || []).map((b) => `${b.id}:${b.duration}`).join(",")}`;
      if (statusKey !== row.lastStatusKey) {
        row.lastStatusKey = statusKey;
        row.statusBarEl.innerHTML = renderStatusBadgesHtml(ally.statuses, ally.buffs);
      }

      row.hpTextEl.textContent =
        (ally.shield || 0) > 0
          ? `${ally.hp}/${ally.maxHp} (+${ally.shield})`
          : `${ally.hp}/${ally.maxHp}`;
      row.hpBarEl.style.width = `${Math.max(0, Math.min(100, (ally.hp / ally.maxHp) * 100))}%`;
      row.mpTextEl.textContent = `${ally.mp}/${ally.maxMp}`;
      row.mpBarEl.style.width = `${Math.max(0, Math.min(100, (ally.mp / ally.maxMp) * 100))}%`;
      row.ctBarEl.style.width = `${Math.max(0, Math.min(100, ally.ct))}%`;
      if (row.selectEl.value !== ally.aiStrategy) {
        row.selectEl.value = ally.aiStrategy;
      }
      row.selectEl.disabled = inDungeonBattle;
      row.el.classList.toggle("unit-dead", ally.hp <= 0);
      row.el.classList.toggle(
        "unit-acting",
        snapshot.waitingCommand && snapshot.pendingActorId === ally.id
      );
    }

    if (inDungeonMenu) {
      manualPanelEl.hidden = true;
    } else {
      updateManualPanel(snapshot);
    }

    const delaySec = ((snapshot.currentDelayMs || 1200) / 1000).toFixed(2);
    battleMetaEl.textContent = snapshot.debugMode
      ? `討伐 ${state.totalKills} / ${delaySec}秒`
      : `討伐 ${state.totalKills}`;

    const logs = state.battleLogs || [];
    const lastLog = logs[logs.length - 1];
    const signature = `${logs.length}:${lastLog ? lastLog.id : 0}`;
    if (signature !== lastLogSignature) {
      lastLogSignature = signature;

      if (lastLog) {
        logPreviewEl.className = `log-latest-preview log-${lastLog.type || "normal"}`;
        logPreviewEl.textContent = lastLog.text;
      } else {
        logPreviewEl.className = "log-latest-preview log-system";
        logPreviewEl.textContent = "戦闘ログはまだありません。";
      }

      const isNearBottom =
        logsEl.scrollHeight - logsEl.scrollTop - logsEl.clientHeight <= 40;
      const frag = document.createDocumentFragment();
      for (const entry of logs) {
        const line = document.createElement("div");
        line.className = `log-line log-${entry.type || "normal"}`;
        line.textContent = entry.text;
        frag.appendChild(line);
      }
      logsEl.innerHTML = "";
      logsEl.appendChild(frag);
      if (logExpanded && isNearBottom) {
        logsEl.scrollTop = logsEl.scrollHeight;
      }
    }
  }

  return { update };
}
