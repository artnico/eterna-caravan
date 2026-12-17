/**
 * ジョブ・熟練度タブのUIビュー（メンバー切替・ジョブツリー・転職・熟練度3サブタブ）
 */

import { JOBS, getJobById } from "../../data/jobs.js";
import {
  MASTERIES,
  MASTERY_PASSIVE_META,
  computeMasteryPassiveValue,
  getMasteryById
} from "../../data/masteries.js";
import { getSkillById, REACTIONS } from "../../data/skills.js";
import {
  getRequiredJobExp,
  getRequiredMasteryExp,
  getJobUnlockStatus,
  isMasteryUnlocked
} from "../engine/growthEngine.js";

let activeMemberId = null;
let currentJobTierFilter = "all";
let currentMasteryCategory = "combat";
let lastJobFeedback = "";
let currentJobDetailsExpanded = false;
let jobTreeExpanded = false;
let reactionsExpanded = false;

const JOB_TIER_TABS = [
  { id: "all", label: "すべて" },
  { id: "1", label: "Tier 1 (基本)" },
  { id: "2", label: "Tier 2 (上位)" },
  { id: "3", label: "Tier 3 (複合)" }
];

const MASTERY_TABS = [
  { id: "combat", label: "戦闘（武器・魔法）" },
  { id: "hybrid", label: "上位・複合" },
  { id: "adventure", label: "冒険・生活" }
];

/**
 * ジョブ・熟練度画面を描画する
 * @param {HTMLElement} container
 * @param {object} state
 * @param {object} [handlers]
 */
export function renderJobView(container, state, handlers = {}) {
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
                <span class="hint-text">${j ? j.name : ""}</span>
              </button>
            `;
          })
          .join("")}</div>`
      : "";

  const currentJob = getJobById(selectedChar.jobId) || JOBS[0];
  const currentJobProg = selectedChar.jobLevels?.[currentJob.id] || { level: 1, exp: 0 };
  const reqJobExp = getRequiredJobExp(currentJobProg.level);
  const jobExpPct = Math.min(100, Math.floor((currentJobProg.exp / reqJobExp) * 100));

  const skillRows = (currentJob.fixed_skills || [])
    .map((skillId) => {
      const skill = getSkillById(skillId);
      if (!skill) return "";
      const typeLabel = skill.type === "passive" ? "パッシブ" : `MP:${skill.mp_cost}`;
      return `
        <div class="skill-row">
          <div class="skill-row-top">
            <strong>${skill.name}</strong>
            <span class="badge badge-subtle">${typeLabel}</span>
          </div>
          <p class="skill-desc">${skill.description || ""}</p>
        </div>
      `;
    })
    .join("");

  const multEntries = Object.entries(currentJob.stat_multipliers || {})
    .map(([k, v]) => `<span class="chip">${k} ×${v.toFixed(2)}</span>`)
    .join("");

  const unlockedJobCount = JOBS.filter(
    (j) => selectedChar.jobId === j.id || getJobUnlockStatus(selectedChar, j).unlocked
  ).length;

  const filteredJobs =
    currentJobTierFilter === "all"
      ? JOBS
      : JOBS.filter((j) => String(j.tier) === currentJobTierFilter);

  const jobTierButtons = JOB_TIER_TABS.map(
    (tab) => `
      <button
        type="button"
        class="subtab-btn job-tier-btn ${tab.id === currentJobTierFilter ? "active" : ""}"
        data-tier="${tab.id}"
      >
        ${tab.label}
      </button>
    `
  ).join("");

  const jobTreeCards = filteredJobs.map((jobDef) => {
    const isCurrent = selectedChar.jobId === jobDef.id;
    const jobProg = selectedChar.jobLevels?.[jobDef.id] || { level: 0, exp: 0 };
    const status = getJobUnlockStatus(selectedChar, jobDef);

    const reqHtml =
      status.requirements.length > 0
        ? `<div class="req-list">${status.requirements
            .map(
              (r) =>
                `<span class="req-chip ${r.met ? "req-met" : ""}">${r.label} (${r.current}/${r.target})</span>`
            )
            .join("")}</div>`
        : "";

    let actionHtml = "";
    if (isCurrent) {
      actionHtml = `<span class="badge">現在のジョブ</span>`;
    } else if (status.unlocked) {
      actionHtml = `<button type="button" class="btn btn-small btn-primary btn-change-job" data-job-id="${jobDef.id}">転職する</button>`;
    } else {
      actionHtml = `<span class="badge badge-paused">未解放</span>`;
    }

    return `
      <div class="job-tree-card ${isCurrent ? "job-tree-current" : ""} ${
        !status.unlocked ? "job-tree-locked" : ""
      }">
        <div class="job-tree-top">
          <div>
            <strong>${jobDef.name}</strong>
            <span class="badge badge-subtle">Tier ${jobDef.tier}</span>
            <span class="hint-text">ジョブLv.${jobProg.level}</span>
          </div>
          ${actionHtml}
        </div>
        <p class="skill-desc">${jobDef.role} — ${jobDef.description}</p>
        ${reqHtml}
      </div>
    `;
  }).join("");

  const filteredMasteries = MASTERIES.filter((m) => m.category === currentMasteryCategory);
  const masteryRows = filteredMasteries
    .map((m) => {
      const unlocked =
        selectedChar.masteries?.[m.id]?.rank >= 1 || isMasteryUnlocked(selectedChar, m);
      const progress = selectedChar.masteries?.[m.id] || { rank: 0, exp: 0 };
      const reqExp = getRequiredMasteryExp(Math.max(1, progress.rank));
      const expPct = unlocked ? Math.min(100, Math.floor((progress.exp / reqExp) * 100)) : 0;

      const statParts = Object.entries(m.stat_per_rank || {}).map(
        ([k, v]) => `${k}+${v * progress.rank}`
      );
      const passiveParts = Object.entries(m.passive_bonus_per_rank || {}).map(([pKey]) => {
        const meta = MASTERY_PASSIVE_META[pKey];
        const val = computeMasteryPassiveValue(m, pKey, progress.rank);
        if (!meta) return `${pKey}+${val}`;
        return `${meta.label} ${meta.sign}${val}${meta.unit}`;
      });
      const bonusText = [...statParts, ...passiveParts].join(" / ");

      let unlockHtml = "";
      if (!unlocked && m.unlock_conditions?.masteries) {
        const condChips = Object.entries(m.unlock_conditions.masteries)
          .map(([reqId, reqRank]) => {
            const reqDef = getMasteryById(reqId);
            const cur = selectedChar.masteries?.[reqId]?.rank || 0;
            return `<span class="req-chip ${cur >= reqRank ? "req-met" : ""}">${
              reqDef ? reqDef.name : reqId
            } Rank ${cur}/${reqRank}</span>`;
          })
          .join("");
        unlockHtml = `<div class="req-list">${condChips}</div>`;
      }

      return `
        <div class="mastery-row ${unlocked ? "" : "job-tree-locked"}">
          <div class="mastery-top">
            <strong>${m.name}</strong>
            <span class="badge ${unlocked ? "" : "badge-subtle"}">${
              unlocked ? `Rank ${progress.rank}` : "未解放"
            }</span>
          </div>
          <p class="skill-desc">${m.description}</p>
          ${
            unlocked
              ? `
                <div class="bar-wrap bar-compact" style="margin-top:6px;">
                  <div class="bar-label"><span>熟練度EXP</span><span>${progress.exp} / ${reqExp}</span></div>
                  <div class="bar-track bar-track-sm"><div class="bar-fill bar-exp" style="width:${expPct}%"></div></div>
                </div>
                <div class="mastery-bonus">現在の永続補正：${bonusText || "パッシブ効果"}</div>
              `
              : unlockHtml
          }
        </div>
      `;
    })
    .join("");

  const subTabButtons = MASTERY_TABS.map(
    (tab) => `
      <button
        type="button"
        class="subtab-btn ${tab.id === currentMasteryCategory ? "active" : ""}"
        data-category="${tab.id}"
      >
        ${tab.label}
      </button>
    `
  ).join("");

  container.innerHTML = `
    <div class="stack-layout">
      ${memberTabsHtml}
      ${lastJobFeedback ? `<div class="feedback-banner">${lastJobFeedback}</div>` : ""}

      <section class="card">
        <button
          type="button"
          class="collapsible-header-btn"
          id="btn-toggle-current-job"
          aria-expanded="${currentJobDetailsExpanded}"
        >
          <h2>現在のジョブ：${currentJob.name}（Lv.${currentJobProg.level}）</h2>
          <span class="collapsible-header-meta">
            <span class="badge">Tier ${currentJob.tier}</span>
            <span class="collapsible-caret">${currentJobDetailsExpanded ? "▴ 閉じる" : "▾ 詳細"}</span>
          </span>
        </button>
        <div class="bar-wrap" style="margin-top:8px;">
          <div class="bar-label">
            <span>ジョブEXP</span>
            <span>${currentJobProg.exp} / ${reqJobExp} (${jobExpPct}%)</span>
          </div>
          <div class="bar-track"><div class="bar-fill bar-ct" style="width:${jobExpPct}%"></div></div>
        </div>
        <div class="collapsible-body" ${currentJobDetailsExpanded ? "" : "hidden"}>
          <p class="spot-desc">${currentJob.role} — ${currentJob.description}</p>
          <div class="chip-wrap">${multEntries}</div>

          <h3 class="sub-heading">ジョブ固定スキル（4枠）</h3>
          <div class="skills-list">${skillRows}</div>
        </div>
      </section>

      <section class="card">
        <button
          type="button"
          class="collapsible-header-btn"
          id="btn-toggle-job-tree"
          aria-expanded="${jobTreeExpanded}"
        >
          <h2>ジョブツリー＆転職（${selectedChar.name}）</h2>
          <span class="collapsible-header-meta">
            <span class="badge badge-subtle">解放 ${unlockedJobCount}/${JOBS.length}</span>
            <span class="collapsible-caret">${jobTreeExpanded ? "▴ 閉じる" : "▾ 開く"}</span>
          </span>
        </button>
        <div class="collapsible-body" ${jobTreeExpanded ? "" : "hidden"}>
          <p class="hint-text">転職しても各ジョブのレベルや熟練度ボーナスは引き継がれます。</p>
          <div class="subtabs">${jobTierButtons}</div>
          <div class="mastery-list">${jobTreeCards}</div>
        </div>
      </section>

      <section class="card">
        <h2>行動タグ連動熟練度（${selectedChar.name}）</h2>
        <div class="subtabs">${subTabButtons}</div>
        <div class="mastery-list">${masteryRows}</div>
      </section>

      <section class="card">
        <button
          type="button"
          class="collapsible-header-btn"
          id="btn-toggle-reactions"
          aria-expanded="${reactionsExpanded}"
        >
          <h2>属性・状態異常連携一覧</h2>
          <span class="collapsible-header-meta">
            <span class="badge badge-subtle">全${REACTIONS.length}種</span>
            <span class="collapsible-caret">${reactionsExpanded ? "▴ 閉じる" : "▾ 開く"}</span>
          </span>
        </button>
        <div class="collapsible-body" ${reactionsExpanded ? "" : "hidden"}>
          <p class="hint-text">起点となる状態異常に、対応する属性・タグの攻撃を当てると連携が発動します。</p>
          <div class="mastery-list">
            ${REACTIONS.map(
              (r) => `
                <div class="reaction-row">
                  <div class="section-header-row">
                    <strong>${r.icon || "⚡"} ${r.name}</strong>
                    <span class="badge badge-subtle">${r.combo_label}</span>
                  </div>
                  <p class="skill-desc">${r.summary}</p>
                </div>
              `
            ).join("")}
          </div>
        </div>
      </section>
    </div>
  `;

  for (const btn of container.querySelectorAll(".member-tab-btn")) {
    btn.addEventListener("click", () => {
      activeMemberId = btn.dataset.memberId;
      lastJobFeedback = "";
      renderJobView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".job-tier-btn")) {
    btn.addEventListener("click", () => {
      currentJobTierFilter = btn.dataset.tier;
      renderJobView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".subtab-btn[data-category]")) {
    btn.addEventListener("click", () => {
      currentMasteryCategory = btn.dataset.category;
      renderJobView(container, state, handlers);
    });
  }

  for (const btn of container.querySelectorAll(".btn-change-job")) {
    btn.addEventListener("click", () => {
      if (handlers.onChangeJob) {
        const res = handlers.onChangeJob(selectedChar.id, btn.dataset.jobId);
        lastJobFeedback = res?.message || "";
      }
    });
  }

  const toggleCurrentJobBtn = container.querySelector("#btn-toggle-current-job");
  if (toggleCurrentJobBtn) {
    toggleCurrentJobBtn.addEventListener("click", () => {
      currentJobDetailsExpanded = !currentJobDetailsExpanded;
      renderJobView(container, state, handlers);
    });
  }

  const toggleJobTreeBtn = container.querySelector("#btn-toggle-job-tree");
  if (toggleJobTreeBtn) {
    toggleJobTreeBtn.addEventListener("click", () => {
      jobTreeExpanded = !jobTreeExpanded;
      renderJobView(container, state, handlers);
    });
  }

  const toggleReactionsBtn = container.querySelector("#btn-toggle-reactions");
  if (toggleReactionsBtn) {
    toggleReactionsBtn.addEventListener("click", () => {
      reactionsExpanded = !reactionsExpanded;
      renderJobView(container, state, handlers);
    });
  }
}
