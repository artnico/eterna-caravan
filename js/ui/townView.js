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
import { getRequiredContribExp, getQuestProgress } from "../engine/questEngine.js";

let rumorOffset = 0;
let lastTownFeedback = "";
const mapExpandedState = new Map();

/**
 * 街・ギルド画面を描画する
 * @param {HTMLElement} container
 * @param {object} state
 * @param {object} [handlers]
 */
export function renderTownView(container, state, handlers = {}) {
  const region = getRegionById(state.currentRegionId) || REGIONS[0];
  const contrib = state.regionContrib?.[region.id] || { rank: 1, exp: 0 };
  const reqContrib = getRequiredContribExp(contrib.rank);
  const contribPct =
    contrib.rank >= 5 ? 100 : Math.min(100, Math.floor((contrib.exp / reqContrib) * 100));

  const regionQuests = GUILD_QUESTS.filter((q) => q.regionId === region.id);
  const questsHtml =
    regionQuests.length > 0
      ? regionQuests
          .map((q) => {
            const prog = getQuestProgress(state, q);
            const pct = Math.min(100, Math.floor((prog.current / prog.target) * 100));
            const companion = q.rewards?.companionId
              ? getCompanionById(q.rewards.companionId)
              : null;

            let rewardText = `報酬：${q.rewards?.gold || 0} G / 貢献度+${q.rewards?.contribExp || 0}`;
            if (companion) {
              rewardText += ` / 仲間【${companion.name}】加入`;
            }

            let actionHtml = "";
            if (prog.completed) {
              actionHtml = `<span class="badge badge-subtle">達成済</span>`;
            } else if (prog.claimable) {
              actionHtml = `<button type="button" class="btn btn-small btn-primary btn-claim-quest" data-quest-id="${q.id}">
                ${companion ? `報告して${companion.name}を迎える` : "報告して報酬受取"}
              </button>`;
            } else {
              actionHtml = `<span class="badge badge-subtle">進行中</span>`;
            }

            return `
              <div class="quest-card ${prog.completed ? "quest-done" : ""}">
                <div class="section-header-row">
                  <strong>${q.title}</strong>
                  ${actionHtml}
                </div>
                <p class="skill-desc">${q.description}</p>
                <div class="bar-wrap bar-compact" style="margin-top:6px;">
                  <div class="bar-label"><span>進捗</span><span>${prog.current} / ${prog.target}</span></div>
                  <div class="bar-track bar-track-sm"><div class="bar-fill bar-ct" style="width:${pct}%"></div></div>
                </div>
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

  container.innerHTML = `
    <div class="stack-layout">
      ${lastTownFeedback ? `<div class="feedback-banner">${lastTownFeedback}</div>` : ""}

      <section class="card">
        <div class="section-header-row">
          <div>
            <div class="spot-region-label">${region.name}</div>
            <h2>${region.town_name}</h2>
          </div>
          <span class="badge">街ランク Lv.${contrib.rank}</span>
        </div>
        <p class="spot-desc">${region.description}</p>
        <div class="bar-wrap bar-compact">
          <div class="bar-label">
            <span>地域貢献度</span>
            <span>${contrib.rank >= 5 ? "MAX" : `${contrib.exp} / ${reqContrib}`}</span>
          </div>
          <div class="bar-track bar-track-sm"><div class="bar-fill bar-exp" style="width:${contribPct}%"></div></div>
        </div>
      </section>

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

      <section class="card">
        <h2>拠点施設</h2>
        <div class="facility-grid">
          <div class="facility-card">
            <strong>冒険者ギルド</strong>
            <p>依頼受注・仲間加入・旅人掲示板</p>
          </div>
          <div class="facility-card">
            <strong>鍛冶・魔導工房</strong>
            <p>装備強化 / OP再抽選（v0.2以降で解放）</p>
          </div>
          <div class="facility-card">
            <strong>交易所・道具屋</strong>
            <p>特産品交易の相場変動（v0.2以降で解放）</p>
          </div>
          <div class="facility-card">
            <strong>手動ダンジョン出撃</strong>
            <p>ワールドマップから隠しダンジョン・関所へ挑めます</p>
          </div>
        </div>
      </section>
    </div>
  `;

  for (const btn of container.querySelectorAll(".btn-claim-quest")) {
    btn.addEventListener("click", () => {
      if (handlers.onClaimQuest) {
        const res = handlers.onClaimQuest(btn.dataset.questId);
        lastTownFeedback = res?.message || "";
      }
    });
  }

  const refreshBtn = container.querySelector("#btn-refresh-rumors");
  refreshBtn.addEventListener("click", () => {
    rumorOffset = (rumorOffset + 1) % BOARD_RUMORS.length;
    renderTownView(container, state, handlers);
  });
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
          return `
            <div class="map-spot map-locked">
              <span>？？？［未発見の${spot.type === "hidden_dungeon" ? "隠しダンジョン" : "スポット"}］</span>
              <span class="badge badge-subtle">未発見</span>
            </div>
          `;
        }

        const typeLabel =
          spot.type === "field"
            ? "自動周回狩場"
            : spot.type === "hidden_dungeon"
            ? `隠しダンジョン（${spot.steps || 5}層）`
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

        return `
          <div class="map-spot ${isCurrent ? "map-current" : ""}">
            <div>
              <strong>${spot.name}</strong>
              ${isNew ? `<span class="badge badge-new">NEW!</span>` : ""}
              <div class="hint-text">${typeLabel}（推奨 Lv.${spot.recommended_lv}）</div>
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
