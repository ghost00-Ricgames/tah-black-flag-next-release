/**
 * Data-only helpers. Keep them independent of Foundry so they can be unit-tested.
 * Black Flag 3.x data is the source of truth; do not persist derived fields here.
 */
export const MODULE_ID = "tah-black-flag-next";
// Core 2.1.x matches the major/minor API series; its version check treats a
// supplied patch as an exact match. The Foundry manifest separately enforces
// the minimum installed Core version of 2.1.2.
export const CORE_COMPATIBILITY_SERIES = "2.1";

export const ITEM_GROUPS = Object.freeze({
  weapon: "weapons", ammunition: "ammunition", armor: "armor",
  consumable: "consumables", container: "containers", gear: "gear",
  sundry: "sundries", tool: "tools", currency: "currency"
});

export function groupForItem(item) {
  if (!item) return null;
  if (item.type === "spell") return groupForSpell(item);
  if (item.type === "talent") return "talents";
  if (item.type === "feature") {
    const category = item.system?.type?.category ?? item.system?.category;
    const mapping = {
      class: "classFeatures", lineage: "lineageFeatures",
      heritage: "heritageFeatures", monster: "monsterFeatures",
      vehicle: "vehicleFeatures"
    };
    return mapping[category] ?? "features";
  }
  return ITEM_GROUPS[item.type] ?? null;
}

export function groupForSpell(item) {
  const spell = item?.system;
  if (!spell) return "otherSpells";
  const mode = item.getFlag?.("black-flag", "relationship.mode");
  if (spell.linkedActivity?.displayInSpellbook) return "additionalSpells";
  if (spell.tags?.has?.("ritual")) return "ritualSpells";
  if (mode === "atWill") return "atWillSpells";
  if (mode === "innate") return "innateSpells";
  if (mode === "pact") return "pactSpells";
  const circle = Number(spell.circle?.base);
  if (Number.isInteger(circle) && circle >= 0 && circle <= 9) {
    return circle === 0 ? "cantrips" : "circle-" + circle;
  }
  return "otherSpells";
}

export function isVisibleSpell(item, preparedOnly) {
  if (!preparedOnly) return true;
  const mode = item.getFlag?.("black-flag", "relationship.mode");
  const base = Number(item.system?.circle?.base ?? 0);
  if (base === 0 || item.system?.tags?.has?.("ritual")) return true;
  if (["atWill", "innate"].includes(mode)) return true;
  return item.system?.prepared === true;
}

export function availableActivities(item) {
  const source = item?.system?.activities;
  if (!source) return [];
  const values = typeof source.values === "function" ? [...source.values()] : Object.values(source);
  return values.filter(activity => activity && activity.canUse !== false);
}

export function slotsRemaining(slot) {
  if (!slot) return null;
  const maximum = Number(slot.max);
  if (!Number.isFinite(maximum)) return null;
  if (Number.isFinite(Number(slot.value))) return Math.max(0, Number(slot.value));
  return Math.max(0, maximum - Number(slot.spent ?? 0));
}

export function slotLabel(slot) {
  if (!slot) return null;
  const maximum = Number(slot.max);
  if (!Number.isFinite(maximum)) return "∞";
  return String(slotsRemaining(slot)) + "/" + String(maximum);
}

export function modifierLabel(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "";
  return (amount >= 0 ? "+" : "") + amount;
}

export function stableAction(kind, id, name, extras = {}) {
  return {
    id: kind + ":" + id,
    name: String(name ?? id),
    listName: String(extras.listName ?? name ?? id),
    ...(extras.img ? { img: extras.img } : {}),
    ...(extras.info1 ? { info1: extras.info1 } : {}),
    ...(extras.cssClass ? { cssClass: extras.cssClass } : {}),
    ...(extras.tooltip ? { tooltip: extras.tooltip } : {}),
    ...(extras.isItem ? { isItem: true } : {}),
    system: { kind, id: String(id), ...(extras.activityId ? { activityId: extras.activityId } : {}) }
  };
}

