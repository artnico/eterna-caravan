/**
 * 総合図鑑・冒険記録帳のマスター設定および逆引きインデックス・解析段階算出ヘルパー
 */

import { REGIONS, getSpotById } from "./regions.js";
import { CARAVAN_ROUTE_REGION } from "./caravan.js";
import { isCaravanSpotUnlocked } from "../js/engine/caravanEngine.js";
import { ENEMIES } from "./enemies.js";
import { calculateCharacterStats, getAchievementBonuses } from "../js/state.js";

/**
 * 討伐数に応じたモンスター解析の3段階しきい値
 * - normal: 1体(基本/装備率/素材名) -> 5体(ステ/弱点耐性/素材率/固有ドロップ名) -> 15体(固有率/使用スキル/★完全解析)
 * - boss:   1体(基本/ステ/装備率/素材＆確率) -> 2体(弱点耐性/固有＆確率) -> 5体(使用スキル/予兆/★完全解析)
 * - rare:   1体(基本/ステ/装備率/素材＆確率) -> 2体(弱点耐性/固有＆確率) -> 3体(使用スキル/★完全解析)
 */
export const MONSTER_ANALYSIS_THRESHOLDS = {
  normal: [1, 5, 15],
  boss: [1, 2, 5],
  rare: [1, 2, 3]
};

/**
 * 敵定義からカテゴリ（boss / rare / normal）を判定する
 * @param {object} enemy
 * @returns {"boss"|"rare"|"normal"}
 */
export function getEnemyCategory(enemy) {
  if (enemy?.is_boss || enemy?.is_boss_escort) return "boss";
  if (enemy?.is_rare) return "rare";
  return "normal";
}

/**
 * 敵と討伐数から現在の解析段階（0〜3）を返す
 * @param {object} enemy
 * @param {number} killCount
 * @returns {{ stage: number, nextThreshold: number|null, thresholds: Array<number>, isComplete: boolean }}
 */
export function getMonsterAnalysisStage(enemy, killCount) {
  const category = getEnemyCategory(enemy);
  const thresholds = MONSTER_ANALYSIS_THRESHOLDS[category] || MONSTER_ANALYSIS_THRESHOLDS.normal;
  const count = Math.max(0, Number(killCount) || 0);
  let stage = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (count >= thresholds[i]) {
      stage = i + 1;
    }
  }
  return {
    stage,
    nextThreshold: stage < thresholds.length ? thresholds[stage] : null,
    thresholds,
    isComplete: stage >= thresholds.length
  };
}

/**
 * REGIONS定義から各 enemyId の出現国・出現スポットを逆引きするマップを構築する
 * @returns {Map<string, { regionIds: Array<string>, spotNames: Array<string> }>}
 */
export function buildEnemyRegionIndex() {
  const map = new Map();
  const ensure = (enemyId) => {
    if (!map.has(enemyId)) {
      map.set(enemyId, { regionIds: [], spotNames: [], spots: [] });
    }
    return map.get(enemyId);
  };

  for (const region of [...REGIONS, CARAVAN_ROUTE_REGION]) {
    for (const spot of region.spots || []) {
      const addEntry = (enemyId) => {
        if (!enemyId) return;
        const entry = ensure(enemyId);
        if (!entry.regionIds.includes(region.id)) {
          entry.regionIds.push(region.id);
        }
        if (spot.name && !entry.spotNames.includes(spot.name)) {
          entry.spotNames.push(spot.name);
        }
        if (spot.id && !entry.spots.some((s) => s.spotId === spot.id)) {
          entry.spots.push({
            regionId: region.id,
            regionName: region.name,
            spotId: spot.id,
            spotName: spot.name || spot.id,
            spotType: spot.type || "field",
            isSecretRealm: Boolean(spot.is_secret_realm)
          });
        }
      };

      for (const p of spot.enemy_pool || []) {
        addEntry(p.enemy_id);
      }
      if (spot.boss_id) {
        addEntry(spot.boss_id);
      }
      if (Array.isArray(spot.boss_escorts)) {
        for (const escId of spot.boss_escorts) {
          addEntry(escId);
        }
      }
      if (spot.strong_enemy_id) {
        addEntry(spot.strong_enemy_id);
      }
    }
  }
  return map;
}

/**
 * 指定モンスターが出現する解放済みスポットのうち、ワンタップ移動先（フィールド優先）を返す
 * @param {object} state
 * @param {string} enemyId
 * @param {Map<string, object>} [regionIndex]
 * @returns {{ regionId: string, regionName: string, spotId: string, spotName: string, spotType: string, isSecretRealm: boolean } | null}
 */
export function getJumpTargetForEnemy(state, enemyId, regionIndex = buildEnemyRegionIndex()) {
  if (!enemyId) return null;
  const entry = regionIndex.get(enemyId);
  if (!entry?.spots?.length) return null;
  const unlockedRegions = new Set(state?.unlockedRegions || ["arcadia"]);
  const unlockedSpots = new Set(state?.unlockedSpots || []);
  const avail = entry.spots.filter((s) => {
    if (s.regionId === CARAVAN_ROUTE_REGION.id) {
      return isCaravanSpotUnlocked(state, getSpotById(s.spotId));
    }
    return unlockedRegions.has(s.regionId) && unlockedSpots.has(s.spotId);
  });
  if (avail.length === 0) return null;
  return avail.find((s) => s.spotType === "field") || avail[0];
}

/**
 * ENEMIES定義から各固有ドロップ itemId の入手元リストを逆引きするマップを構築する
 * @returns {Map<string, Array<{ enemy: object, chance: number }>>}
 */
export function buildUniqueDropSourceIndex() {
  const map = new Map();
  for (const enemy of ENEMIES) {
    for (const u of enemy.unique_drops || []) {
      if (!u.item_id) continue;
      if (!map.has(u.item_id)) {
        map.set(u.item_id, []);
      }
      map.get(u.item_id).push({
        enemy,
        chance: Number(u.chance) || 0.008
      });
    }
  }
  return map;
}

/**
 * 現在の一軍パーティ・街ランクボーナス・探索祝福から実効ドロップ率倍率を算出する
 * （lootEngine.js の計算式と一致）
 * @param {object} state
 * @returns {{ dropRatePct: number, rareMaterialPct: number, dropRateMult: number, rareMatBonus: number }}
 */
export function computePartyDropRates(state) {
  const blessing =
    state?.exploreBlessing?.remainingBattles > 0 && state.exploreBlessing.effects
      ? state.exploreBlessing.effects
      : {};
  const regionId = state?.currentRegionId || "arcadia";
  const townRank = state?.regionContrib?.[regionId]?.rank || 1;
  const townDropPct = Math.max(0, Math.min(5, townRank - 5)) * 2;

  const achBonus = getAchievementBonuses(state);
  let dropRatePct = (blessing.dropRatePct || 0) + townDropPct + (achBonus.dropRatePct || 0);
  let rareMaterialPct = blessing.rareMaterialPct || 0;

  for (const char of state?.party || []) {
    const derived = calculateCharacterStats(char);
    dropRatePct += derived.dropRatePct || 0;
    rareMaterialPct += derived.rareMaterialPct || 0;
  }

  return {
    dropRatePct: Math.round(dropRatePct * 10) / 10,
    rareMaterialPct: Math.round(rareMaterialPct * 10) / 10,
    dropRateMult: 1 + dropRatePct / 100,
    rareMatBonus: rareMaterialPct / 100
  };
}

/**
 * スポットIDからダンジョンボスIDを取得するヘルパー（バックフィル等用）
 * @param {string} spotId
 * @returns {string|null}
 */
export function getSpotBossId(spotId) {
  const spot = getSpotById(spotId);
  return spot?.boss_id || null;
}
