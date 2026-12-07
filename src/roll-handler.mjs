/**
 * Delegate resolution to the official Black Flag actor, item, and activity APIs.
 * No game calculations, resource edits, or custom item activation are implemented here.
 */
export function createRollHandler(CoreRollHandler) {
  return class BlackFlagRollHandler extends CoreRollHandler {
    async handleActionClick(event) {
      const action = this.action?.system;
      if (!action?.kind) return;

      try {
        const actors = this.actor ? [this.actor] : (this.actors ?? []);
        for (const actor of actors) {
          if (!actor || actor.isOwner === false) continue;
          await this.#dispatch(actor, action, event);
        }
      } catch (error) {
        console.error("Black Flag Next | Action failed", error);
        ui.notifications.error("Black Flag Next: action failed; see console.");
      } finally {
        Hooks.callAll("forceUpdateTokenActionHud");
      }
    }

    async #dispatch(actor, action, event) {
      switch (action.kind) {
        case "ability":
          return actor.rollAbilityCheck({ ability: action.id });
        case "save":
          return actor.rollAbilitySave({ ability: action.id });
        case "skill":
          return actor.rollSkill({ skill: action.id });
        case "tool":
          return actor.rollTool({ tool: action.id });
        case "vehicle":
          return actor.rollVehicle({ vehicle: action.id });
        case "item":
        case "activity":
          return this.#useItem(actor, action, event);
        case "condition":
          return actor.toggleStatusEffect(action.id, { overlay: false });
        case "effect": {
          const effect = [...(actor.allApplicableEffects?.() ?? actor.effects ?? [])]
            .find(entry => entry.id === action.id);
          if (!effect || effect.isOwner === false) return;
          return effect.update({ disabled: !effect.disabled });
        }
        case "utility":
          return this.#utility(actor, action.id);
        default:
          return;
      }
    }

    async #useItem(actor, action, event) {
      const item = actor.items?.get(action.id);
      if (!item) return;

      // Token Action HUD Core convention: unmodified right-click opens the item sheet.
      if (this.isRenderItem?.()) return item.sheet?.render(true);
      if (action.kind === "activity") {
        const activity = item.system?.activities?.get?.(action.activityId);
        if (activity && activity.canUse !== false) {
          return activity.activate({ event: this.#activationEvent(event) });
        }
        return;
      }
      return item.activate({ event: this.#activationEvent(event) });
    }

    #activationEvent(event) {
      // Preserve the DOM event: Black Flag 3.0.079 uses event.target.closest()
      // when completing attack and damage rolls after item activation.
      if (typeof event?.target?.closest === "function") return event;

      // Core and synthetic callers may omit a DOM target. Supply a harmless
      // closest() fallback while keeping the modifier keys used by Black Flag.
      return {
        target: { closest: () => null },
        shiftKey: Boolean(event?.shiftKey),
        altKey: Boolean(event?.altKey),
        ctrlKey: Boolean(event?.ctrlKey),
        metaKey: Boolean(event?.metaKey)
      };
    }

    async #utility(actor, actionId) {
      switch (actionId) {
        case "initiative":
          return actor.configureInitiativeRoll();
        case "shortRest":
          return actor.rest({ type: "short" });
        case "longRest":
          return actor.rest({ type: "long" });
        case "endTurn":
          if (!game.combat || !this.token) return;
          if (game.combat.current?.tokenId !== this.token.id) return;
          return game.combat.nextTurn();
      }
    }
  };
}

