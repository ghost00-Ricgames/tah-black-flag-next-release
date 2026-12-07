import { MODULE_ID, CORE_COMPATIBILITY_SERIES } from "./model.mjs";
import { createSystemManager } from "./system-manager.mjs";

Hooks.once("tokenActionHudCoreApiReady", coreModule => {
  if (game.system.id !== "black-flag") return;
  const module = game.modules.get(MODULE_ID);
  if (!module || !coreModule?.api?.SystemManager ||
      !coreModule.api.ActionHandler || !coreModule.api.RollHandler) {
    console.error("Black Flag Next | Token Action HUD Core API is unavailable.");
    return;
  }

  module.api = {
    requiredCoreModuleVersion: CORE_COMPATIBILITY_SERIES,
    SystemManager: createSystemManager(coreModule.api)
  };
  Hooks.callAll("tokenActionHudSystemReady", module);
});

