/**
 * ハクスラ・トレハンエンジン
 * 接頭辞・接尾辞付き装備およびクレストのランダム生成、自動売却フィルター、装備着脱管理を担当
 */

import {
  BASE_ITEMS,
  CRESTS,
  AFFIXES,
  AFFIX_ROLL_RATES,
  EXTRA_OP_POOL,
  EQUIP_SLOTS,
  RARITY_META,
  RARITY_BASE_WEIGHTS,
  getItemById,
  getAffixById,
  getMaterialById,
  isSubWeaponCompatibleWithMain,
  getWeaponHandedness,
  getSubWeaponType
} from "../../data/items.js";
import { getJobById } from "../../data/jobs.js";
import { SECRET_DEPTH_CONFIG } from "../../data/regions.js";
import {
  appendBattleLog,
  findMemberById,
  getAllMembers,
  isMemberOnExpedition,
  saveState,
  recordItemDiscovered,
  recordMaterialDiscovered,
  recordStatIncrement,
  recordRecentDrop
} from "../state.js";
import { processPartyActionTags } from "./growthEngine.js";

/**
 * 一意な装備インスタンスIDを生成する
 * @returns {string}
 */
function generateEquipUid() {
  return `eq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * [min, max] の整数をランダムに引く
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function randInt(min, max) {
  return Math.floor(min + Math.random() * (max - min + 1));
}

/**
 * 数値または [min, max] 範囲からランダム幅の値を抽選する
 * @param {number|[number, number]} valOrRange
 * @param {boolean} [noVariance=false]
 * @returns {number}
 */
export function rollRangeOrVariance(valOrRange, noVariance = false) {
  if (Array.isArray(valOrRange)) {
    const [min, max] = valOrRange;
    return noVariance ? Math.round((min + max) / 2) : randInt(min, max);
  }
  const num = Number(valOrRange) || 0;
  if (noVariance || num === 0) return num;
  const factor = 0.85 + Math.random() * 0.3;
  const rolled = Math.round(num * factor);
  return num > 0 ? Math.max(1, rolled) : rolled;
}

/**
 * 指定OPキーの値を EXTRA_OP_POOL の範囲または ±15% バリエーションで再抽選する
 * @param {string} modKey
 * @param {number} [fallbackVal=5]
 * @returns {number}
 */
export function rollExtraOpValue(modKey, fallbackVal = 5) {
  const entry = EXTRA_OP_POOL.find((e) => e.type === "mod" && e.key === modKey);
  if (entry) {
    return rollRangeOrVariance(entry.range, false);
  }
  return rollRangeOrVariance(fallbackVal, false);
}

/**
 * EXTRA_OP_POOL から重み付きで1件抽選する
 * @returns {object}
 */
function pickWeightedExtraOp() {
  const total = EXTRA_OP_POOL.reduce((sum, e) => sum + (e.weight || 1), 0);
  let roll = Math.random() * total;
  for (const entry of EXTRA_OP_POOL) {
    roll -= entry.weight || 1;
    if (roll <= 0) return entry;
  }
  return EXTRA_OP_POOL[0];
}

/**
 * 地域重み付きで配列から1要素を抽選する
 * @param {Array<object>} list
 * @param {string} regionId
 * @returns {object|null}
 */
function pickWeightedByRegion(list, regionId) {
  if (!list || list.length === 0) return null;
  const total = list.reduce((sum, entry) => {
    const w = entry.weight_by_region?.[regionId] ?? entry.weight_by_region?.default ?? 1.0;
    return sum + w;
  }, 0);
  let roll = Math.random() * total;
  for (const entry of list) {
    const w = entry.weight_by_region?.[regionId] ?? entry.weight_by_region?.default ?? 1.0;
    roll -= w;
    if (roll <= 0) return entry;
  }
  return list[0];
}

/**
 * ベース装備・クレストから装備インスタンスを生成する
 * @param {string} baseId
 * @param {{ rarity?: string, prefix?: object|null, suffix?: object|null, extraBonus?: boolean }} [options]
 * @returns {object|null}
 */
export function createEquipmentInstance(baseId, options = {}) {
  const base = getItemById(baseId);
  if (!base) return null;

  const isCrest = base.slot === "crest";
  const rarity = options.rarity || base.rarity || "common";
  const rarityMeta = RARITY_META[rarity] || RARITY_META.common;
  const noVariance = Boolean(options.noVariance);
  const statBonusPct = Number(options.statBonusPct) || 0;
  const depthStatMult = statBonusPct > 0 ? 1 + statBonusPct / 100 : 1.0;

  const baseOnlyStats = {};
  const stats = {};
  for (const [k, v] of Object.entries(base.base_stats || {})) {
    const scaled = v * (isCrest ? 1.0 : rarityMeta.statMult) * depthStatMult;
    const variance = noVariance ? 1.0 : 0.85 + Math.random() * 0.3;
    const val = Math.max(1, Math.round(scaled * variance));
    baseOnlyStats[k] = val;
    stats[k] = val;
  }

  const baseOnlyMods = {};
  const modifiers = {};
  for (const [k, v] of Object.entries(base.modifiers || {})) {
    const val = rollRangeOrVariance(v, noVariance);
    baseOnlyMods[k] = val;
    modifiers[k] = val;
  }

  let prefixId = null;
  let suffixId = null;
  let prefixSource = null;
  let suffixSource = null;
  const extraOps = [];
  let displayName = base.name;

  if (!isCrest) {
    if (options.prefix) {
      prefixId = options.prefix.id;
      displayName = `${options.prefix.name}${displayName}`;
      const pStats = {};
      const pMods = {};
      for (const [k, range] of Object.entries(options.prefix.flat_stats || {})) {
        const val = rollRangeOrVariance(range, noVariance);
        pStats[k] = val;
        stats[k] = (stats[k] || 0) + val;
      }
      for (const [k, range] of Object.entries(options.prefix.modifiers || {})) {
        const val = rollRangeOrVariance(range, noVariance);
        pMods[k] = val;
        modifiers[k] = (modifiers[k] || 0) + val;
      }
      prefixSource = {
        id: options.prefix.id,
        name: options.prefix.name,
        stats: pStats,
        modifiers: pMods
      };
    }

    if (options.suffix) {
      suffixId = options.suffix.id;
      displayName = `${displayName}${options.suffix.name}`;
      const sStats = {};
      const sMods = {};
      for (const [k, range] of Object.entries(options.suffix.flat_stats || {})) {
        const val = rollRangeOrVariance(range, noVariance);
        sStats[k] = val;
        stats[k] = (stats[k] || 0) + val;
      }
      for (const [k, range] of Object.entries(options.suffix.modifiers || {})) {
        const val = rollRangeOrVariance(range, noVariance);
        sMods[k] = val;
        modifiers[k] = (modifiers[k] || 0) + val;
      }
      suffixSource = {
        id: options.suffix.id,
        name: options.suffix.name,
        stats: sStats,
        modifiers: sMods
      };
    }
  }

  // エピックは1〜2枠、レジェンダリーは2〜3枠の追加ランダムOPを付与（クレストは錬成炉で明示指定時のみ付与）
  const extraOpCount = isCrest
    ? Math.max(0, Number(options.extraOpCount) || 0)
    : options.extraOpCount ??
      (options.extraBonus ? (rarity === "legendary" ? randInt(2, 3) : randInt(1, 2)) : 0);
  for (let i = 0; i < extraOpCount; i++) {
    const pick = pickWeightedExtraOp();
    if (!pick) continue;
    const val = rollRangeOrVariance(pick.range, noVariance);
    extraOps.push({ type: pick.type, key: pick.key, value: val });
    if (pick.type === "stat") {
      stats[pick.key] = (stats[pick.key] || 0) + val;
    } else {
      modifiers[pick.key] = (modifiers[pick.key] || 0) + val;
    }
  }

  const sellPrice = Math.max(
    5,
    Math.round((base.base_price || 15) * rarityMeta.priceMult)
  );

  return {
    uid: generateEquipUid(),
    baseId: base.id,
    name: displayName,
    slot: base.slot,
    weapon_type: base.weapon_type || null,
    sub_weapon_type: base.sub_weapon_type || null,
    sub_category: base.sub_category || "その他",
    rarity,
    prefixId,
    suffixId,
    element:
      base.slot === "main_weapon"
        ? base.element || options.prefix?.grant_element || "none"
        : "none",
    enhanceLevel: 0,
    baseRolledStats: { ...stats },
    statSources: {
      base: { stats: baseOnlyStats, modifiers: baseOnlyMods },
      prefix: prefixSource,
      suffix: suffixSource,
      extra: extraOps
    },
    stats,
    modifiers,
    tags: [...(base.tags || [])],
    isUniqueDrop: Boolean(base.unique_drop || options.isUniqueDrop),
    isAlchemized: Boolean(options.isAlchemized),
    grant_skill_id: base.grant_skill_id || null,
    unique_effect: base.unique_effect || null,
    sellPrice
  };
}

/**
 * 戦闘ドロップ用にランダム装備またはクレストを生成する
 * @param {string} regionId
 * @param {number} enemyLevel
 * @param {number} [dropBonusPct=0]
 * @returns {object|null}
 */
/**
 * RARITY_BASE_WEIGHTS と「レア度UP（rarity_up_pct）」を用いてレアリティを抽選する
 * 将来の街ランク・バフ・ダンジョン補正などは rarityBonusPct に合算して渡せる
 * @param {number} [rarityBonusPct=0]
 * @param {string|null} [minRarity=null]
 * @returns {string}
 */
function rollRarity(rarityBonusPct = 0, minRarity = null) {
  const minOrder = minRarity && RARITY_META[minRarity] ? RARITY_META[minRarity].order : 0;
  const effectiveBonus = Math.max(0, rarityBonusPct);

  const entries = Object.entries(RARITY_BASE_WEIGHTS)
    .filter(([key]) => (RARITY_META[key]?.order ?? 0) >= minOrder)
    .map(([key, def]) => ({
      key,
      weight: def.weight * (1 + effectiveBonus * (def.bonusScale || 0))
    }));

  const total = entries.reduce((sum, e) => sum + e.weight, 0);
  let roll = Math.random() * total;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) return entry.key;
  }
  return entries[0]?.key || "common";
}

/**
 * レアリティと滞在地域重みに応じて接頭辞・接尾辞・追加OPフラグを抽選する（案C：確率付与型）
 * @param {string} rarity
 * @param {string} regionId
 * @param {{ guaranteeAtLeastOne?: boolean }} [options]
 * @returns {{ prefix: object|null, suffix: object|null, extraBonus: boolean }}
 */
export function rollAffixesForRegion(rarity, regionId, options = {}) {
  const prefixes = AFFIXES.filter((a) => a.type === "prefix");
  const suffixes = AFFIXES.filter((a) => a.type === "suffix");
  const rates = AFFIX_ROLL_RATES[rarity] || AFFIX_ROLL_RATES.common;

  const r = Math.random();
  let affixCount = 0;
  if (r < (rates.none || 0)) {
    affixCount = 0;
  } else if (r < (rates.none || 0) + (rates.one || 0)) {
    affixCount = 1;
  } else {
    affixCount = 2;
  }

  if (options?.guaranteeAtLeastOne && affixCount === 0 && (rates.one > 0 || rates.two > 0)) {
    affixCount = 1;
  }

  let prefix = null;
  let suffix = null;
  if (affixCount === 1) {
    if (Math.random() < 0.5) {
      prefix = pickWeightedByRegion(prefixes, regionId);
    } else {
      suffix = pickWeightedByRegion(suffixes, regionId);
    }
  } else if (affixCount >= 2) {
    prefix = pickWeightedByRegion(prefixes, regionId);
    suffix = pickWeightedByRegion(suffixes, regionId);
  }

  const extraBonus = rarity === "epic" || rarity === "legendary";
  return { prefix, suffix, extraBonus };
}

/**
 * 戦闘ドロップ用にランダム装備またはクレストを生成する
 * @param {string} regionId
 * @param {number} enemyLevel
 * @param {number|{ rarityBonusPct?: number, guaranteeMinRarity?: string|null, slotFilter?: string|null }} [options=0]
 * @returns {object|null}
 */
export function rollEquipmentDrop(regionId, enemyLevel, options = 0) {
  const opts =
    typeof options === "number" ? { rarityBonusPct: options } : options || {};
  const rarity = rollRarity(opts.rarityBonusPct || 0, opts.guaranteeMinRarity || null);
  const slotFilter = opts.slotFilter || null;

  // レジェンダリー（25%）またはレア/エピック（8%）でクレストを抽選（残り75%は武器・防具を排出）
  const regionCrests = CRESTS.filter(
    (c) => !c.craft_only && !c.fusion_only && (!c.region_origin || c.region_origin === regionId)
  );
  if (
    !slotFilter &&
    regionCrests.length > 0 &&
    ((rarity === "legendary" && Math.random() < 0.25) ||
      ((rarity === "rare" || rarity === "epic") && Math.random() < 0.08))
  ) {
    const crestPool =
      rarity === "legendary"
        ? regionCrests.filter((c) => c.rarity === "legendary")
        : regionCrests;
    const pickedCrest =
      (crestPool.length > 0 ? crestPool : regionCrests)[
        Math.floor(Math.random() * (crestPool.length > 0 ? crestPool.length : regionCrests.length))
      ];
    return createEquipmentInstance(pickedCrest.id, {
      rarity: pickedCrest.rarity,
      statBonusPct: opts.statBonusPct || 0
    });
  }

  // 敵レベル帯（min_level）に応じた通常ドロップ装備プールを抽出（クラフト限定品・固有ドロップ専用品は除外）
  const droppableBases = BASE_ITEMS.filter((item) => !item.craft_only && !item.drop_only);
  const filteredBases = slotFilter
    ? droppableBases.filter((item) => item.slot === slotFilter)
    : droppableBases;
  let sourceBases = filteredBases.length > 0 ? filteredBases : droppableBases;

  if (!slotFilter && opts.preferredDrops && Math.random() < (opts.preferredDrops.weightRatio ?? 0.6)) {
    const pref = opts.preferredDrops;
    const prefPool = sourceBases.filter((item) => {
      const matchSlot = Array.isArray(pref.slots) && pref.slots.includes(item.slot);
      const matchWeapon =
        Array.isArray(pref.weapon_types) &&
        item.weapon_type &&
        pref.weapon_types.includes(item.weapon_type);
      const matchSub =
        Array.isArray(pref.sub_categories) &&
        item.sub_category &&
        pref.sub_categories.includes(item.sub_category);
      return matchSlot || matchWeapon || matchSub;
    });
    if (prefPool.length > 0) {
      sourceBases = prefPool;
    }
  }

  const maxEquipLv = enemyLevel + 3;
  const minEquipLv = Math.max(1, enemyLevel - 20);
  let pool = sourceBases.filter((item) => {
    const lv = item.min_level || 1;
    return lv <= maxEquipLv && lv >= minEquipLv;
  });
  if (pool.length === 0) {
    pool = sourceBases.filter((item) => (item.min_level || 1) <= maxEquipLv);
  }
  if (pool.length === 0 && sourceBases !== droppableBases && !slotFilter) {
    pool = droppableBases.filter((item) => {
      const lv = item.min_level || 1;
      return lv <= maxEquipLv && lv >= minEquipLv;
    });
  }
  const basePool = pool.length > 0 ? pool : sourceBases;
  const pickedBase = basePool[Math.floor(Math.random() * basePool.length)];

  const { prefix, suffix, extraBonus } = rollAffixesForRegion(rarity, regionId);

  return createEquipmentInstance(pickedBase.id, {
    rarity,
    prefix,
    suffix,
    extraBonus,
    statBonusPct: opts.statBonusPct || 0
  });
}

/**
 * 敵固有レアドロップ装備をアフィックス厳選仕様（案A）で生成する
 * @param {string} itemId
 * @param {string} regionId
 * @param {{ rarityBonusPct?: number, minRarity?: string }} [options={}]
 * @returns {object|null}
 */
export function rollUniqueDropInstance(itemId, regionId, options = {}) {
  const rarity = rollRarity(options.rarityBonusPct || 0, options.minRarity || "magic");
  const { prefix, suffix, extraBonus } = rollAffixesForRegion(rarity, regionId);
  return createEquipmentInstance(itemId, {
    rarity,
    prefix,
    suffix,
    extraBonus,
    isUniqueDrop: true,
    statBonusPct: options.statBonusPct || 0
  });
}

/**
 * 勝利時の素材・装備ドロップ判定と自動売却フィルター・冒険熟練度処理を行う
 * @param {object} state
 * @param {Array<object>} defeatedEnemies
 * @param {object|undefined} spot
 * @param {{ dropRatePct: number, rareMaterialPct: number }} partyBonus
 */
export function processBattleLoot(state, defeatedEnemies, spot, partyBonus) {
  if (!state.inventory) {
    state.inventory = { equipment: [], materials: {}, affixShards: {}, keyItems: [] };
  }
  if (!state.inventory.affixShards) {
    state.inventory.affixShards = {};
  }
  const regionId = spot?.loot_region_id || state.currentRegionId || "arcadia";
  const dropRateMult = 1 + (partyBonus?.dropRatePct || 0) / 100;
  const rareMatBonus = (partyBonus?.rareMaterialPct || 0) / 100;
  const totalRarityUpPct = (partyBonus?.rarityUpPct || 0) + (spot?.rarity_bonus_pct || 0);
  const secretDepth = Math.max(0, Number(partyBonus?.secretDepth) || 0);
  const depthStatBonusPct =
    secretDepth > 0 ? secretDepth * (SECRET_DEPTH_CONFIG.equipStatBonusPctPerDepth || 3) : 0;
  const autoSellMax = state.settings?.autoSellMaxRarity || "none";
  const autoSellOrder = RARITY_META[autoSellMax] ? RARITY_META[autoSellMax].order : -1;
  let droppedCount = 0;

  for (const enemy of defeatedEnemies) {
    // 1. 素材ドロップ判定（通常敵は過剰蓄積を抑えるため基礎率×0.42＋レア素材率×0.25・上限38%、ボス・レア敵・迷宮限定素材は高確率維持）
    for (const matDrop of enemy.material_drops || []) {
      const matDef = getMaterialById(matDrop.material_id);
      const isGuaranteedOrRareSource = Boolean(
        enemy.isBoss || enemy.isRare || enemy.is_rare || matDef?.is_dungeon_exclusive
      );
      const chance = isGuaranteedOrRareSource
        ? Math.min(1.0, matDrop.chance * dropRateMult + rareMatBonus * 0.35)
        : Math.min(0.38, matDrop.chance * 0.42 * dropRateMult + rareMatBonus * 0.25);
      if (Math.random() < chance) {
        state.inventory.materials[matDrop.material_id] =
          (state.inventory.materials[matDrop.material_id] || 0) + 1;
        recordMaterialDiscovered(state, matDrop.material_id);
        appendBattleLog(
          state,
          `素材【${matDef ? matDef.name : matDrop.material_id}】を手に入れた！`,
          "loot"
        );
        processPartyActionTags(state, state.party || [], ["adventure:gather"], 1);
      }
    }

    // 1.5. 希少アイテム『星護の保護石』ドロップ判定（ボス高確率・通常敵低確率）
    const protectChance = enemy.isBoss
      ? Math.min(0.6, 0.25 * dropRateMult + rareMatBonus)
      : Math.min(0.05, 0.006 * dropRateMult);
    if (Math.random() < protectChance) {
      state.inventory.materials.mat_protect_stone =
        (state.inventory.materials.mat_protect_stone || 0) + 1;
      recordMaterialDiscovered(state, "mat_protect_stone");
      appendBattleLog(
        state,
        `🛡 希少アイテム【星護の保護石】を手に入れた！`,
        "loot"
      );
    }

    // 2. 装備ドロップ判定
    const equipChance = Math.min(0.95, (enemy.equip_drop_rate || 0.2) * dropRateMult);
    if (Math.random() < equipChance) {
      const dropped = rollEquipmentDrop(regionId, enemy.level || 1, {
        rarityBonusPct: totalRarityUpPct,
        preferredDrops: enemy.preferred_drops || null,
        statBonusPct: depthStatBonusPct
      });
      if (dropped) {
        recordItemDiscovered(state, dropped.baseId);
        const rMeta = RARITY_META[dropped.rarity] || RARITY_META.common;
        const autoLootMode = state.settings?.autoLootMode || "sell";
        const affixIds = [
          dropped.affixes?.prefix?.id,
          dropped.affixes?.suffix?.id
        ].filter(Boolean);
        if (autoSellOrder >= 0 && rMeta.order <= autoSellOrder) {
          if (autoLootMode === "dismantle_affixed" && affixIds.length > 0) {
            const names = [];
            for (const aid of affixIds) {
              state.inventory.affixShards[aid] = (state.inventory.affixShards[aid] || 0) + 1;
              const aDef = getAffixById(aid);
              names.push(aDef ? aDef.name : aid);
            }
            appendBattleLog(
              state,
              `[自動分解] ${rMeta.label}『${dropped.name}』を欠片化（${names.join("・")}）`,
              "system"
            );
          } else {
            state.gold += dropped.sellPrice;
            recordStatIncrement(state, "totalGoldEarned", dropped.sellPrice);
            appendBattleLog(
              state,
              `[自動売却] ${rMeta.label}『${dropped.name}』を ${dropped.sellPrice} G で売却した`,
              "system"
            );
          }
        } else {
          state.inventory.equipment.push(dropped);
          state.unreadLootCount = (state.unreadLootCount || 0) + 1;
          droppedCount += 1;
          if (rMeta.order >= RARITY_META.rare.order || dropped.slot === "crest") {
            recordRecentDrop(state, {
              name: dropped.name,
              rarity: dropped.rarity,
              slot: dropped.slot,
              isCrest: dropped.slot === "crest",
              sourceName: enemy.name || "",
              spotName: spot?.name || ""
            });
          }
          appendBattleLog(
            state,
            `【ドロップ】${rMeta.label}『${dropped.name}』を獲得した！`,
            "loot"
          );
        }

        if (rMeta.order >= RARITY_META.magic.order) {
          processPartyActionTags(state, state.party || [], ["adventure:appraise"], 1);
        }
      }
    }

    // 3. 敵固有レアドロップ判定（通常ドロップとは独立・自動売却対象外・ドロップ率補正のみ乗算・深度解放条件判定）
    for (const uDrop of enemy.unique_drops || []) {
      if ((uDrop.min_depth || 0) > secretDepth) continue;
      const uChance = Math.min(0.5, (uDrop.chance || 0.004) * dropRateMult);
      if (Math.random() < uChance) {
        const uItem = rollUniqueDropInstance(uDrop.item_id, regionId, {
          rarityBonusPct: totalRarityUpPct,
          minRarity: uDrop.min_rarity || "rare",
          statBonusPct: depthStatBonusPct
        });
        if (!uItem) continue;
        state.inventory.equipment.push(uItem);
        recordItemDiscovered(state, uItem.baseId);
        state.unreadLootCount = (state.unreadLootCount || 0) + 1;
        droppedCount += 1;
        if (!Array.isArray(state.discoveredUniqueDrops)) {
          state.discoveredUniqueDrops = [];
        }
        if (!state.discoveredUniqueDrops.includes(uDrop.item_id)) {
          state.discoveredUniqueDrops.push(uDrop.item_id);
        }
        const uMeta = RARITY_META[uItem.rarity] || RARITY_META.rare;
        recordRecentDrop(state, {
          name: uItem.name,
          rarity: uItem.rarity,
          slot: uItem.slot,
          isUnique: true,
          isCrest: uItem.slot === "crest",
          sourceName: enemy.name || "",
          spotName: spot?.name || ""
        });
        appendBattleLog(
          state,
          `💎【固有ドロップ！】★${uMeta.label}『${uItem.name}』を獲得した！（${enemy.name}）`,
          "special"
        );
        processPartyActionTags(state, state.party || [], ["adventure:appraise"], 1);
      }
    }
  }
  return { droppedCount };
}

/**
 * キャラクターが装備できない理由を返す（装備可能なら空文字）
 * @param {object} character
 * @param {object} item
 * @returns {string}
 */
export function getEquipIncompatibilityReason(character, item) {
  if (!item) return "装備が見つかりません。";
  if (item.slot === "main_weapon") {
    const job = getJobById(character.jobId);
    if (job && Array.isArray(job.equip_weapons) && !job.equip_weapons.includes(item.weapon_type)) {
      return `${job.name}はこの武器種を装備できません`;
    }
    return "";
  }
  if (item.slot === "sub_weapon") {
    const mainW = character.equipment?.main_weapon || null;
    if (!isSubWeaponCompatibleWithMain(mainW, item)) {
      const handed = getWeaponHandedness(mainW);
      if (handed === "two_hand") return "両手武器装備中はサブ不可";
      const subType = getSubWeaponType(item);
      if (subType === "quiver") return "弓装備時のみ可";
      if (subType === "magazine") return "魔導銃装備時のみ可";
      return "片手武器装備時のみ可";
    }
  }
  return "";
}

/**
 * キャラクターがそのアイテムを装備可能か判定する（ジョブ＆片手／両手互換ルール対応）
 * @param {object} character
 * @param {object} item
 * @returns {boolean}
 */
export function canEquipWeapon(character, item) {
  return Boolean(item && !getEquipIncompatibilityReason(character, item));
}

/**
 * キャラクターのジョブ傾向に基づき装備の評価スコアを算出する
 * @param {object} character
 * @param {object} item
 * @returns {number}
 */
export function scoreEquipmentForCharacter(character, item) {
  if (!item) return 0;
  const job = getJobById(character.jobId);
  const mults = job?.stat_multipliers || {};
  const baseWeights = {
    HP: 0.25,
    MP: 0.4,
    ATK: 2.2,
    DEF: 1.4,
    MATK: 2.2,
    MDEF: 1.3,
    SPD: 1.8,
    TEC: 1.6,
    LUK: 1.4
  };

  let score = 0;
  for (const [k, val] of Object.entries(item.stats || {})) {
    const jobWeight = Math.pow(mults[k] || 1.0, 2);
    score += (val || 0) * (baseWeights[k] || 1.0) * jobWeight;
  }

  for (const [modKey, val] of Object.entries(item.modifiers || {})) {
    if (modKey === "atk_pct") score += val * 1.4 * (mults.ATK || 1);
    else if (modKey === "matk_pct") score += val * 1.4 * (mults.MATK || 1);
    else if (modKey === "def_pct") score += val * 1.0 * (mults.DEF || 1);
    else if (modKey === "spd_pct") score += val * 1.2 * (mults.SPD || 1);
    else if (modKey === "hp_pct") score += val * 0.8 * (mults.HP || 1);
    else if (modKey === "crit_rate_pct") score += val * 1.6;
    else if (modKey === "crit_dmg_pct") score += val * 0.8;
    else if (modKey === "follow_up_pct") score += val * 1.4;
    else if (modKey === "luk_pct") score += val * 0.9 * (mults.LUK || 1);
    else if (modKey === "status_chance_pct") score += val * 1.1;
    else if (modKey === "drop_rate_pct" || modKey === "rarity_up_pct") score += val * 0.7;
    else if (modKey === "on_kill_heal_pct") score += val * 1.0;
    else if (modKey === "def_pen_pct") score += val * 1.3;
    else if (modKey === "reaction_dmg_pct") score += val * 1.0;
    else if (modKey === "lifesteal_pct") score += val * 1.6;
    else if (modKey === "dmg_cut_pct") score += val * 1.5;
    else if (modKey === "status_resist_pct") score += val * 0.7;
    else if (modKey === "mp_cost_cut_pct") score += val * 0.9;
    else if (modKey === "init_ct_pct") score += val * 0.8;
    else if (modKey === "hp_regen_pct") score += val * 1.5;
    else if (modKey === "mp_regen_flat") score += val * 3.5;
    else if (modKey === "counter_pct") score += val * 1.1;
    else if (modKey === "boss_dmg_pct") score += val * 0.9;
    else if (modKey === "heal_power_pct") score += val * 0.9;
    else if (modKey === "exp_gain_pct") score += val * 0.7;
    else if (modKey === "gold_gain_pct") score += val * 0.6;
    else score += val * 0.5;
  }

  if (item.grant_skill_id) {
    score += 12;
  }
  return score;
}

/**
 * 全9スロットについて所持品の中からジョブ適性最高の装備へ一括変更する
 * @param {object} state
 * @param {string} charId
 * @returns {{ changedCount: number, message: string }}
 */
/**
 * キャラクターの部位ごとの装備固定（おすすめ装備の対象外化）を切り替える
 * @param {object} state
 * @param {string} charId
 * @param {string} slotId
 * @returns {{ ok: boolean, pinned?: boolean, message: string }}
 */
export function toggleEquipSlotPin(state, charId, slotId) {
  const found = findMemberById(state, charId);
  const char = found?.char;
  if (!char) {
    return { ok: false, message: "キャラクターが見つかりません。" };
  }
  const slotMeta = EQUIP_SLOTS.find((s) => s.id === slotId);
  if (!slotMeta) {
    return { ok: false, message: "指定された部位が見つかりません。" };
  }
  if (!char.pinnedEquipSlots || typeof char.pinnedEquipSlots !== "object") {
    char.pinnedEquipSlots = {};
  }
  const nextPinned = !char.pinnedEquipSlots[slotId];
  if (nextPinned) {
    char.pinnedEquipSlots[slotId] = true;
  } else {
    delete char.pinnedEquipSlots[slotId];
  }
  saveState(state);
  return {
    ok: true,
    pinned: nextPinned,
    message: nextPinned
      ? `📌 ${char.name} の「${slotMeta.label}」を固定しました（おすすめ装備で変更されません）。`
      : `📍 ${char.name} の「${slotMeta.label}」の固定を解除しました。`
  };
}

export function autoEquipBest(state, charId) {
  const found = findMemberById(state, charId);
  const char = found?.char;
  if (!char) {
    return { changedCount: 0, message: "キャラクターが見つかりません。" };
  }
  if (isMemberOnExpedition(state, charId)) {
    return { changedCount: 0, message: "遠征中のメンバーは装備を変更できません。" };
  }
  if (!state.inventory) {
    state.inventory = { equipment: [], materials: {}, keyItems: [] };
  }

  const list = state.inventory.equipment;
  const pinned = char.pinnedEquipSlots || {};
  const mainPinned = Boolean(pinned.main_weapon);
  const subPinned = Boolean(pinned.sub_weapon);
  const pinnedCount = EQUIP_SLOTS.filter((s) => Boolean(pinned[s.id])).length;
  let changedCount = 0;

  // メイン武器＆サブ武器の最適互換ペアを探索（部位固定中は固定側を維持）
  const curMain = char.equipment?.main_weapon || null;
  const curSub = char.equipment?.sub_weapon || null;
  if (!(mainPinned && subPinned)) {
    const job = getJobById(char.jobId);
    const canJobEquipMain = (w) =>
      Boolean(w && (!job || !Array.isArray(job.equip_weapons) || job.equip_weapons.includes(w.weapon_type)));

    const mainCandidates = mainPinned ? [curMain] : [null];
    if (!mainPinned) {
      if (curMain && canJobEquipMain(curMain)) mainCandidates.push(curMain);
      for (const item of list) {
        if (item.slot === "main_weapon" && canJobEquipMain(item)) {
          mainCandidates.push(item);
        }
      }
    }
    const subCandidates = subPinned ? [curSub] : [null];
    if (!subPinned) {
      if (curSub) subCandidates.push(curSub);
      for (const item of list) {
        if (item.slot === "sub_weapon") {
          subCandidates.push(item);
        }
      }
    }

    let bestMain = curMain;
    let bestSub =
      subPinned || isSubWeaponCompatibleWithMain(curMain, curSub) ? curSub : null;
    let bestPairScore =
      (bestMain ? scoreEquipmentForCharacter(char, bestMain) : 0) +
      (bestSub ? scoreEquipmentForCharacter(char, bestSub) : 0);

    for (const m of mainCandidates) {
      if (subPinned && !isSubWeaponCompatibleWithMain(m, curSub)) continue;
      const mScore = m ? scoreEquipmentForCharacter(char, m) : 0;
      let localBestSub = subPinned ? curSub : null;
      let localBestSubScore = subPinned && curSub ? scoreEquipmentForCharacter(char, curSub) : 0;
      if (!subPinned) {
        for (const s of subCandidates) {
          if (!isSubWeaponCompatibleWithMain(m, s)) continue;
          const sScore = s ? scoreEquipmentForCharacter(char, s) : 0;
          if (sScore > localBestSubScore + 0.001) {
            localBestSubScore = sScore;
            localBestSub = s;
          }
        }
      }
      const pairScore = mScore + localBestSubScore;
      if (pairScore > bestPairScore + 0.001) {
        bestPairScore = pairScore;
        bestMain = m;
        bestSub = localBestSub;
      }
    }

    if (!mainPinned && bestMain !== curMain) {
      if (curMain) list.push(curMain);
      if (bestMain) {
        const mIdx = list.indexOf(bestMain);
        if (mIdx !== -1) list.splice(mIdx, 1);
      }
      char.equipment.main_weapon = bestMain || null;
      changedCount += 1;
    }
    if (!subPinned && bestSub !== curSub) {
      if (curSub) list.push(curSub);
      if (bestSub) {
        const sIdx = list.indexOf(bestSub);
        if (sIdx !== -1) list.splice(sIdx, 1);
      }
      char.equipment.sub_weapon = bestSub || null;
      changedCount += 1;
    }
  }

  for (const slot of EQUIP_SLOTS) {
    if (slot.id === "main_weapon" || slot.id === "sub_weapon") continue;
    if (pinned[slot.id]) continue;
    const currentItem = char.equipment?.[slot.id] || null;
    const currentScore = currentItem ? scoreEquipmentForCharacter(char, currentItem) : -1;

    let bestIndex = -1;
    let bestScore = currentScore;

    for (let i = 0; i < list.length; i++) {
      const candidate = list[i];
      if (candidate.slot !== slot.id) continue;
      if (!canEquipWeapon(char, candidate)) continue;
      const candScore = scoreEquipmentForCharacter(char, candidate);
      if (candScore > bestScore + 0.001) {
        bestScore = candScore;
        bestIndex = i;
      }
    }

    if (bestIndex !== -1) {
      const [chosen] = list.splice(bestIndex, 1);
      if (currentItem) {
        list.push(currentItem);
      }
      char.equipment[slot.id] = chosen;
      changedCount += 1;
    }
  }

  saveState(state);
  const pinnedNote = pinnedCount > 0 ? `（固定中 ${pinnedCount} 部位は維持）` : "";
  const message =
    changedCount > 0
      ? `${char.name} の装備を ${changedCount}箇所 おすすめに変更しました！${pinnedNote}`
      : `${char.name} は現在すでに最適な装備を装着しています。${pinnedNote}`;
  return { changedCount, message };
}

/**
 * インベントリの装備をキャラクターに装着する（元の装備があればインベントリへ戻す）
 * @param {object} state
 * @param {string} charId
 * @param {string} itemUid
 * @returns {{ ok: boolean, message: string }}
 */
export function equipItem(state, charId, itemUid) {
  const found = findMemberById(state, charId);
  const char = found?.char;
  if (!char) return { ok: false, message: "キャラクターが見つかりません。" };
  if (isMemberOnExpedition(state, charId)) {
    return { ok: false, message: "遠征中のメンバーは装備を変更できません。" };
  }

  const list = state.inventory?.equipment || [];
  const idx = list.findIndex((i) => i.uid === itemUid);
  if (idx === -1) return { ok: false, message: "装備が見つかりません。" };

  const item = list[idx];
  const reason = getEquipIncompatibilityReason(char, item);
  if (reason) {
    return { ok: false, message: `${reason}。` };
  }

  list.splice(idx, 1);
  const currentEquipped = char.equipment?.[item.slot];
  if (currentEquipped) {
    list.push(currentEquipped);
  }
  char.equipment[item.slot] = item;

  let unequippedSubNote = "";
  if (
    item.slot === "main_weapon" &&
    char.equipment.sub_weapon &&
    !isSubWeaponCompatibleWithMain(item, char.equipment.sub_weapon)
  ) {
    const removedSub = char.equipment.sub_weapon;
    char.equipment.sub_weapon = null;
    list.push(removedSub);
    unequippedSubNote = `（サブ装備『${removedSub.name}』を所持品へ戻しました）`;
  }

  saveState(state);
  return {
    ok: true,
    message: `${char.name} に『${item.name}』を装備しました。${unequippedSubNote}`
  };
}

/**
 * 指定スロットの装備を外してインベントリに戻す
 * @param {object} state
 * @param {string} charId
 * @param {string} slotId
 * @returns {{ ok: boolean }}
 */
export function unequipSlot(state, charId, slotId) {
  const found = findMemberById(state, charId);
  const char = found?.char;
  if (!char || !char.equipment?.[slotId]) return { ok: false };
  if (isMemberOnExpedition(state, charId)) {
    return { ok: false, message: "遠征中のメンバーは装備を外せません。" };
  }
  const item = char.equipment[slotId];
  char.equipment[slotId] = null;
  state.inventory.equipment.push(item);

  if (
    slotId === "main_weapon" &&
    char.equipment.sub_weapon &&
    !isSubWeaponCompatibleWithMain(null, char.equipment.sub_weapon)
  ) {
    const removedSub = char.equipment.sub_weapon;
    char.equipment.sub_weapon = null;
    state.inventory.equipment.push(removedSub);
  }

  saveState(state);
  return { ok: true };
}

/**
 * 装備の売却保護ロックを切り替える（所持品・装備中どちらにも対応）
 * @param {object} state
 * @param {string} itemUid
 * @returns {{ ok: boolean, locked?: boolean, message: string }}
 */
export function toggleEquipmentLock(state, itemUid) {
  let target = (state.inventory?.equipment || []).find((i) => i.uid === itemUid) || null;
  if (!target) {
    for (const char of getAllMembers(state)) {
      for (const eq of Object.values(char.equipment || {})) {
        if (eq && eq.uid === itemUid) {
          target = eq;
          break;
        }
      }
      if (target) break;
    }
  }
  if (!target) {
    return { ok: false, message: "対象の装備が見つかりません。" };
  }
  target.locked = !target.locked;
  saveState(state);
  return {
    ok: true,
    locked: target.locked,
    message: target.locked
      ? `🔒『${target.name}』を売却保護ロックしました。`
      : `🔓『${target.name}』のロックを解除しました。`
  };
}

/**
 * 指定レアリティ以下の一括売却対象件数・合計額・保護スキップ件数を集計する
 * @param {object} state
 * @param {string} maxRarity
 * @returns {{ count: number, gold: number, lockedSkipped: number }}
 */
export function getBulkSellCandidates(state, maxRarity) {
  const maxOrder = RARITY_META[maxRarity]?.order ?? 0;
  let count = 0;
  let gold = 0;
  let lockedSkipped = 0;
  for (const item of state.inventory?.equipment || []) {
    const order = RARITY_META[item.rarity]?.order ?? 0;
    if (order > maxOrder) continue;
    if (item.locked) {
      lockedSkipped += 1;
      continue;
    }
    if (item.isUniqueDrop) continue;
    count += 1;
    gold += item.sellPrice || 5;
  }
  return { count, gold, lockedSkipped };
}

/**
 * インベントリの装備を1つ売却する（ロック中は売却不可）
 * @param {object} state
 * @param {string} itemUid
 * @returns {number} 獲得ゴールド
 */
export function sellEquipment(state, itemUid) {
  const list = state.inventory?.equipment || [];
  const idx = list.findIndex((i) => i.uid === itemUid);
  if (idx === -1) return 0;
  if (list[idx].locked) return 0;
  const [item] = list.splice(idx, 1);
  const gold = item.sellPrice || 5;
  state.gold += gold;

  if ((RARITY_META[item.rarity]?.order || 0) >= RARITY_META.magic.order) {
    processPartyActionTags(state, state.party || [], ["adventure:appraise", "adventure:trade"], 1);
  } else {
    processPartyActionTags(state, state.party || [], ["adventure:trade"], 1);
  }
  saveState(state);
  return gold;
}

/**
 * 装備に付いている接頭辞・接尾辞IDの一覧を返す
 * @param {object|null|undefined} item
 * @returns {Array<string>}
 */
export function getEquipmentAffixIds(item) {
  if (!item?.affixes) return [];
  const ids = [];
  if (item.affixes.prefix?.id) ids.push(item.affixes.prefix.id);
  if (item.affixes.suffix?.id) ids.push(item.affixes.suffix.id);
  return ids;
}

/**
 * 銘付き未ロック装備を1つ分解してアフィックス欠片へ還元する
 * @param {object} state
 * @param {string} itemUid
 * @returns {{ ok: boolean, shards: Array<{id: string, name: string}>, message: string }}
 */
export function dismantleEquipment(state, itemUid) {
  const list = state.inventory?.equipment || [];
  const idx = list.findIndex((i) => i.uid === itemUid);
  if (idx === -1) {
    return { ok: false, shards: [], message: "対象の装備が見つかりません。" };
  }
  const target = list[idx];
  if (target.locked) {
    return { ok: false, shards: [], message: "🔒 ロック中の装備は分解できません。" };
  }
  const affixIds = getEquipmentAffixIds(target);
  if (affixIds.length === 0) {
    return { ok: false, shards: [], message: "銘（接頭辞・接尾辞）のない装備は分解できません。" };
  }
  if (!state.inventory.affixShards) {
    state.inventory.affixShards = {};
  }
  list.splice(idx, 1);
  const shards = [];
  for (const aid of affixIds) {
    state.inventory.affixShards[aid] = (state.inventory.affixShards[aid] || 0) + 1;
    const aDef = getAffixById(aid);
    shards.push({ id: aid, name: aDef ? aDef.name : aid });
  }
  processPartyActionTags(state, state.party || [], ["adventure:smith"], 1);
  const msg = `🔨『${target.name}』を分解し、欠片【${shards.map((s) => s.name).join("・")}】を獲得しました。`;
  appendBattleLog(state, msg, "system");
  saveState(state);
  return { ok: true, shards, message: msg };
}

/**
 * 一括分解の対象件数・獲得欠片数をプレビューする（ロック中・固有ドロップ・無銘は除外）
 * @param {object} state
 * @param {string} maxRarity
 * @returns {{ count: number, shardTotal: number, lockedSkipped: number }}
 */
export function getBulkDismantleCandidates(state, maxRarity) {
  const maxOrder = RARITY_META[maxRarity]?.order ?? 0;
  let count = 0;
  let shardTotal = 0;
  let lockedSkipped = 0;
  for (const item of state.inventory?.equipment || []) {
    const order = RARITY_META[item.rarity]?.order ?? 0;
    if (order > maxOrder) continue;
    if (item.locked) {
      lockedSkipped += 1;
      continue;
    }
    if (item.isUniqueDrop) continue;
    const affixIds = getEquipmentAffixIds(item);
    if (affixIds.length === 0) continue;
    count += 1;
    shardTotal += affixIds.length;
  }
  return { count, shardTotal, lockedSkipped };
}

/**
 * 指定レアリティ以下の銘付き装備を一括分解して欠片へ還元する（ロック中・固有ドロップ・無銘は保護）
 * @param {object} state
 * @param {string} maxRarity
 * @returns {{ count: number, shardTotal: number, lockedSkipped: number }}
 */
export function dismantleByMaxRarity(state, maxRarity) {
  const maxOrder = RARITY_META[maxRarity]?.order ?? 0;
  const list = state.inventory?.equipment || [];
  if (!state.inventory.affixShards) {
    state.inventory.affixShards = {};
  }
  const kept = [];
  let count = 0;
  let shardTotal = 0;
  let lockedSkipped = 0;

  for (const item of list) {
    const order = RARITY_META[item.rarity]?.order ?? 0;
    if (order <= maxOrder && item.locked) {
      lockedSkipped += 1;
      kept.push(item);
      continue;
    }
    if (order <= maxOrder && !item.isUniqueDrop) {
      const affixIds = getEquipmentAffixIds(item);
      if (affixIds.length > 0) {
        for (const aid of affixIds) {
          state.inventory.affixShards[aid] = (state.inventory.affixShards[aid] || 0) + 1;
          shardTotal += 1;
        }
        count += 1;
        continue;
      }
    }
    kept.push(item);
  }

  state.inventory.equipment = kept;
  if (count > 0) {
    processPartyActionTags(state, state.party || [], ["adventure:smith"], Math.min(5, count));
    appendBattleLog(
      state,
      `🔨 銘付き装備 ${count}個 を一括分解し、欠片 +${shardTotal}個 を獲得した！`,
      "system"
    );
  }
  saveState(state);
  return { count, shardTotal, lockedSkipped };
}

/**
 * 指定レアリティ以下の所持装備を一括売却する（ロック中・固有ドロップは自動保護）
 * @param {object} state
 * @param {string} maxRarity
 * @returns {{ count: number, gold: number, lockedSkipped: number }}
 */
export function sellByMaxRarity(state, maxRarity) {
  const maxOrder = RARITY_META[maxRarity]?.order ?? 0;
  const list = state.inventory?.equipment || [];
  const kept = [];
  let soldCount = 0;
  let soldGold = 0;
  let lockedSkipped = 0;
  let magicOrAboveCount = 0;

  for (const item of list) {
    const order = RARITY_META[item.rarity]?.order ?? 0;
    if (order <= maxOrder && item.locked) {
      lockedSkipped += 1;
      kept.push(item);
      continue;
    }
    if (!item.isUniqueDrop && order <= maxOrder) {
      soldCount += 1;
      soldGold += item.sellPrice || 5;
      if (order >= RARITY_META.magic.order) {
        magicOrAboveCount += 1;
      }
    } else {
      kept.push(item);
    }
  }

  state.inventory.equipment = kept;
  state.gold += soldGold;

  if (soldCount > 0) {
    processPartyActionTags(state, state.party || [], ["adventure:trade"], Math.min(15, soldCount));
    if (magicOrAboveCount > 0) {
      processPartyActionTags(
        state,
        state.party || [],
        ["adventure:appraise"],
        Math.min(10, magicOrAboveCount)
      );
    }
  }

  saveState(state);
  return { count: soldCount, gold: soldGold, lockedSkipped };
}

/**
 * アフィックスの補足名表示用ヘルパー（将来のリフォージ等でも再利用）
 * @param {object} item
 * @returns {string}
 */
export function getAffixSummary(item) {
  const parts = [];
  if (item.prefixId) {
    const p = getAffixById(item.prefixId);
    if (p) parts.push(`接頭:${p.name}`);
  }
  if (item.suffixId) {
    const s = getAffixById(item.suffixId);
    if (s) parts.push(`接尾:${s.name}`);
  }
  return parts.join(" / ");
}

/**
 * 装備の由来別ステータス・OP内訳（基礎／強化／接頭辞／接尾辞／追加ランダムOP）を返す
 * statSources が無い旧セーブ装備でも破綻しないようフォールバックする
 * @param {object} item
 * @returns {object}
 */
export function getEquipmentBreakdown(item) {
  if (!item) {
    return {
      hasExactSources: false,
      baseStats: {},
      baseMods: {},
      enhanceDiffStats: {},
      prefix: null,
      suffix: null,
      extraOps: []
    };
  }

  const enhanceDiffStats = {};
  if ((item.enhanceLevel || 0) > 0 && item.baseRolledStats) {
    for (const [k, finalVal] of Object.entries(item.stats || {})) {
      const baseVal = item.baseRolledStats[k] ?? finalVal;
      const diff = finalVal - baseVal;
      if (diff > 0) enhanceDiffStats[k] = diff;
    }
  }

  if (item.statSources) {
    const src = item.statSources;
    return {
      hasExactSources: true,
      baseStats: { ...(src.base?.stats || {}) },
      baseMods: { ...(src.base?.modifiers || {}) },
      enhanceDiffStats,
      prefix: src.prefix
        ? {
            id: src.prefix.id,
            name: src.prefix.name,
            stats: { ...(src.prefix.stats || {}) },
            modifiers: { ...(src.prefix.modifiers || {}) }
          }
        : null,
      suffix: src.suffix
        ? {
            id: src.suffix.id,
            name: src.suffix.name,
            stats: { ...(src.suffix.stats || {}) },
            modifiers: { ...(src.suffix.modifiers || {}) }
          }
        : null,
      extraOps: Array.isArray(src.extra) ? src.extra.map((op) => ({ ...op })) : []
    };
  }

  const prefixDef = item.prefixId ? getAffixById(item.prefixId) : null;
  const suffixDef = item.suffixId ? getAffixById(item.suffixId) : null;

  return {
    hasExactSources: false,
    baseStats: { ...(item.baseRolledStats || item.stats || {}) },
    baseMods: { ...(item.modifiers || {}) },
    enhanceDiffStats,
    prefix: prefixDef
      ? { id: prefixDef.id, name: prefixDef.name, stats: {}, modifiers: {} }
      : null,
    suffix: suffixDef
      ? { id: suffixDef.id, name: suffixDef.name, stats: {}, modifiers: {} }
      : null,
    extraOps: []
  };
}
