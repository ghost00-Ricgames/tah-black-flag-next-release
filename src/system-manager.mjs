import { buildDefaults } from "./defaults.mjs";
import { registerSettings } from "./settings.mjs";
import { createActionHandler } from "./action-handler.mjs";
import { createRollHandler } from "./roll-handler.mjs";

/**
 * Construct the adapter classes from Core's exported API at runtime.
 * This avoids importing or bundling Token Action HUD Core's implementation.
 */
export function createSystemManager(api) {
  const ActionHandler = createActionHandler(api.ActionHandler);
  const RollHandler = createRollHandler(api.RollHandler);

  return class BlackFlagSystemManager extends api.SystemManager {
    getActionHandler() {
      return new ActionHandler();
    }

    getAvailableRollHandlers() {
      return { core: "Black Flag" };
    }

    getRollHandler() {
      return new RollHandler();
    }

    registerSettings() {
      registerSettings();
    }

    async registerDefaults() {
      return buildDefaults(label => game.i18n.localize(label));
    }

    registerStyles() {
      return {};
    }
  };
}

