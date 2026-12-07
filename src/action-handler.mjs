import {
  availableActivities, groupForItem, isVisibleSpell, modifierLabel,
  slotLabel, stableAction
} from "./model.mjs";
import { getSetting } from "./settings.mjs";

/**
 * Creates a Core-compatible action handler without importing Core's bundled files.
 */
export function createActionHandler(CoreActionHandler) {
  return class BlackFlagActionHandler extends CoreActionHandler {
    async buildSystemActions() {
      const actor = this.actor ?? (Array.isArray(this.actors) ? this.actors[0] : null);
      if (!actor) return;
      const isSingle = Boolean(this.actor);

      this.#checks(actor, isSingle);
      if (!isSingle) return; // A multi-selection exposes checks, not actor-specific items.
      this.#items(actor);
      this.#conditions(actor);
      this.#effects(actor);
      this.#utility(actor);
    }

    #add(group, actions) {
      if (actions?.length) this.addActions(actions, { id: group, type: "system" });
    }

    #checks(actor, showNumbers) {
      const abilities = Object.entries(actor.system?.abilities ?? {});
      const checks = [];
      const saves = [];

      for (const [id, data] of abilities) {
        if (data?.valid === false) continue;
        const def = CONFIG.BlackFlag?.abilities?.[id];
        const title = game.i18n.localize(def?.labels?.full ?? id);
        const check = stableAction("ability", id, title);
        const save = stableAction("save", id, title);
        if (showNumbers) {
          const c = data?.check?.mod ?? data?.mod;
          const s = data?.save?.mod ?? data?.mod;
          if (c != null) check.info1 = { text: modifierLabel(c) };
          if (s != null) save.info1 = { text: modifierLabel(s) };
        }
        checks.push(check);
        saves.push(save);
      }
      this.#add("abilities", checks);
      this.#add("saves", saves);

      const skills = Object.entries(actor.system?.proficiencies?.skills ?? {});
      this.#add("skills", skills.map(([id, data]) => {
        const title = game.i18n.localize(CONFIG.BlackFlag?.skills?.[id]?.label ?? id);
        const action = stableAction("skill", id, title);
        if (showNumbers && data?.mod != null) action.info1 = { text: modifierLabel(data.mod) };
        return action;
      }));

      for (const [key, kind, group] of [
        ["tools", "tool", "toolChecks"], ["vehicles", "vehicle", "vehicleChecks"]
      ]) {
        const data = actor.system?.proficiencies?.[key] ?? {};
        this.#add(group, Object.entries(data).map(([id, entry]) =>
          stableAction(kind, id, game.i18n.localize(entry?.label ?? id))
        ));
      }
    }

    #items(actor) {
      const groups = new Map();
      const direct = [];
      const showUnequipped = getSetting("showUnequipped");
      const directActivities = getSetting("directActivities");

      for (const item of actor.items ?? []) {
        const group = groupForItem(item);
        if (!group) continue;

        if (item.type === "spell" && !isVisibleSpell(item, getSetting("preparedOnly"))) continue;
        if (item.system?.isPhysical && !showUnequipped && item.system?.equipped === false) continue;

        const info = item.system?.uses;
        const info1 = info?.hasUses && info?.max != null
          ? { text: String(info.value ?? 0) + "/" + String(info.max) }
          : item.system?.quantity > 1 ? { text: String(item.system.quantity) } : null;
        const action = stableAction("item", item.id, item.name, {
          img: item.img, info1, isItem: true
        });
        if (!groups.has(group)) groups.set(group, []);
        groups.get(group).push(action);

        if (directActivities) {
          const activities = availableActivities(item);
          // Single-activity items already work through item.activate().
          if (activities.length > 1) {
            for (const activity of activities) {
              direct.push(stableAction("activity", item.id, item.name + ": " + activity.name, {
                img: activity.img ?? item.img, activityId: activity.id,
                listName: item.name + " — " + activity.name
              }));
            }
          }
        }
      }

      for (const [id, actions] of groups) {
        actions.sort((a, b) => a.name.localeCompare(b.name));
        this.#add(id, actions);
      }
      this.#add("activities", direct.sort((a, b) => a.name.localeCompare(b.name)));
      for (const [id, slot] of Object.entries(actor.system?.spellcasting?.slots ?? {})) {
        const label = slotLabel(slot);
        if (label && ["pact", ...Array.from({length: 9}, (_, n) => "circle-" + (n + 1))].includes(id)) {
          this.addGroupInfo({
            id: id === "pact" ? "pactSpells" : id,
            info: { info1: { text: label } }
          });
        }
      }
    }

    #conditions(actor) {
      const statuses = actor.statuses ?? new Set();
      const actions = (CONFIG.statusEffects ?? [])
        .filter(effect => effect.id)
        .map(effect => stableAction("condition", effect.id,
          game.i18n.localize(effect.name ?? effect.label ?? effect.id), {
            img: effect.img, cssClass: statuses.has(effect.id) ? "toggle active" : "toggle"
          }));
      this.#add("conditions", actions);
    }

    #effects(actor) {
      const active = [];
      const inactive = [];
      const effects = actor.allApplicableEffects?.() ?? actor.effects ?? [];
      for (const effect of effects) {
        if (effect.statuses?.size) continue; // Statuses have their own group.
        const action = stableAction("effect", effect.id, effect.name, {
          img: effect.img, cssClass: effect.disabled ? "toggle" : "toggle active"
        });
        (effect.disabled ? inactive : active).push(action);
      }
      this.#add("activeEffects", active);
      this.#add("inactiveEffects", inactive);
    }

    #utility(actor) {
      const combat = [stableAction("utility", "initiative", "Roll Initiative")];
      const controlled = this.token;
      if (game.combat && controlled?.id === game.combat.current?.tokenId) {
        combat.push(stableAction("utility", "endTurn", "End Turn"));
      }
      this.#add("combatUtility", combat);
      if (typeof actor.rest === "function") {
        this.#add("restUtility", [
          stableAction("utility", "shortRest", "Short Rest"),
          stableAction("utility", "longRest", "Long Rest")
        ]);
      }
    }
  };
}

