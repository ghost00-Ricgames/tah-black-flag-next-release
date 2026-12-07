import { MODULE_ID } from "./model.mjs";

const OPTIONS = [
  ["showUnequipped", "Show unequipped items", true],
  ["preparedOnly", "Show only prepared leveled spells", false],
  ["directActivities", "Expose usable activities as direct buttons", true]
];

export function getSetting(key) {
  return game.settings.get(MODULE_ID, key);
}

export function registerSettings() {
  for (const [id, label, defaultValue] of OPTIONS) {
    game.settings.register(MODULE_ID, id, {
      name: label,
      hint: "Black Flag Next: " + label,
      scope: "client", config: true, type: Boolean,
      default: defaultValue,
      onChange: () => Hooks.callAll("forceUpdateTokenActionHud")
    });
  }
}

