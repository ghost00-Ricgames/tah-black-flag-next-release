/**
 * Fresh default layout. Group IDs are deliberately stable for TAH customization.
 */
const categories = [
  ["checks", "Checks & Saves", [
    ["abilities", "Ability Checks"], ["saves", "Saving Throws"],
    ["skills", "Skills"], ["toolChecks", "Tool Checks"], ["vehicleChecks", "Vehicle Checks"]
  ]],
  ["combat", "Combat", [
    ["activities", "Direct Activities"]
  ]],
  ["features", "Features", [
    ["classFeatures", "Class Features"], ["lineageFeatures", "Lineage Features"],
    ["heritageFeatures", "Heritage Features"], ["talents", "Talents"],
    ["monsterFeatures", "Monster Features"], ["vehicleFeatures", "Vehicle Features"],
    ["features", "Other Features"]
  ]],
  ["spells", "Spells", [
    ["cantrips", "Cantrips"], ...Array.from({ length: 9 }, (_, n) =>
      ["circle-" + (n + 1), "Circle " + (n + 1)]),
    ["pactSpells", "Pact Spells"], ["ritualSpells", "Rituals"],
    ["atWillSpells", "At-Will"], ["innateSpells", "Innate"],
    ["additionalSpells", "Granted Spells"], ["otherSpells", "Other Spells"]
  ]],
  ["inventory", "Inventory", [
    ["weapons", "Weapons"], ["ammunition", "Ammunition"], ["armor", "Armor"],
    ["consumables", "Consumables"], ["gear", "Gear"], ["tools", "Tools"],
    ["sundries", "Sundries"], ["containers", "Containers"], ["currency", "Currency"]
  ]],
  ["effects", "Effects", [
    ["conditions", "Conditions"], ["activeEffects", "Active Effects"],
    ["inactiveEffects", "Inactive Effects"]
  ]],
  ["utility", "Utility", [
    ["combatUtility", "Combat"], ["restUtility", "Rest"]
  ]]
];

export function buildDefaults(localize = value => value) {
  const groups = [];
  const layout = categories.map(([categoryId, categoryName, children]) => ({
    id: "category-" + categoryId,
    nestId: "category-" + categoryId,
    name: localize(categoryName),
    groups: children.map(([id, name]) => {
      const group = {
        id, nestId: "category-" + categoryId + "_" + id,
        name: localize(name), type: "system"
      };
      groups.push({ id, name: group.name, type: group.type });
      return group;
    })
  }));
  return { layout, groups };
}

