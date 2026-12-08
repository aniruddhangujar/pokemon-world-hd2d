import { describe, expect, it } from "vitest";
import { getTypeEffectiveness } from "@/data/typeChart";
import { createPokemonInstance, getSpeciesCatchRate } from "@/data/pokemonCatalog";
import { MOVES_DB } from "@/data/moves";
import {
  calculateCatchProbability,
  calculateDamage,
  evolvePokemon,
  getDynamaxMaxHp,
  getMaxMoveName,
  getStageMultiplier,
  applyEndOfTurnStatus,
} from "./battleEngine";

describe("Gen 9 Type Chart", () => {
  it("handles Fairy immunity to Dragon and super-effectiveness", () => {
    expect(getTypeEffectiveness("Dragon", ["Fairy"])).toBe(0);
    expect(getTypeEffectiveness("Fairy", ["Dragon", "Dark"])).toBe(4);
    expect(getTypeEffectiveness("Fire", ["Grass", "Steel"])).toBe(4);
  });
});

describe("Gen 9 Battle Engine", () => {
  it("applies Levitate immunity against Ground moves", () => {
    const attacker = createPokemonInstance(445, 50); // Garchomp
    const defender = createPokemonInstance(93, 50); // Haunter (Levitate)
    const res = calculateDamage(attacker, defender, MOVES_DB.earthquake, {
      weather: "none",
      terrain: "none",
      gimmickActive: "none",
    });
    expect(res.damage).toBe(0);
    expect(res.effectiveness).toBe(0);
  });

  it("applies Sturdy so defender survives with 1 HP from full", () => {
    const attacker = createPokemonInstance(376, 80); // Metagross
    const defender = createPokemonInstance(95, 5); // Onix (Sturdy)
    const res = calculateDamage(attacker, defender, MOVES_DB.earthquake, {
      weather: "none",
      terrain: "none",
      gimmickActive: "none",
    });
    expect(res.damage).toBe(defender.maxHp - 1);
  });

  it("evolves Haunter to Gengar using Linking Cord", () => {
    const haunter = createPokemonInstance(93, 25);
    const fail = evolvePokemon(haunter, false);
    expect(fail.evolved).toBe(false);

    const success = evolvePokemon(haunter, true);
    expect(success.evolved).toBe(true);
    expect(success.updated.dexId).toBe(94);
    expect(success.updated.speciesName).toBe("Gengar");
  });

  it("calculates stat stage multipliers from -6 to +6", () => {
    expect(getStageMultiplier(0)).toBe(1);
    expect(getStageMultiplier(2)).toBe(2);
    expect(getStageMultiplier(-2)).toBe(0.5);
    expect(getStageMultiplier(10)).toBe(4);
    expect(getStageMultiplier(-10)).toBe(0.25);
  });

  it("applies end-of-turn burn and poison damage", () => {
    const mon = createPokemonInstance(25, 50);
    mon.status = "burn";
    const burnRes = applyEndOfTurnStatus(mon);
    expect(burnRes.damage).toBe(Math.max(1, Math.floor(mon.maxHp / 16)));

    mon.status = "poison";
    const psnRes = applyEndOfTurnStatus(mon);
    expect(psnRes.damage).toBe(Math.max(1, Math.floor(mon.maxHp / 8)));
  });

  it("supports Dynamax Max Moves, HP scaling, and species-specific catch rates", () => {
    expect(getMaxMoveName("Fire")).toBe("Max Flare");
    expect(getMaxMoveName("Dragon")).toBe("Max Wyrmwind");
    expect(getDynamaxMaxHp(100)).toBe(150);

    const attacker = createPokemonInstance(6, 50); // Charizard
    const defender = createPokemonInstance(95, 50); // Onix
    const dmaxRes = calculateDamage(attacker, defender, MOVES_DB.ember, {
      weather: "none",
      terrain: "none",
      gimmickActive: "dynamax",
    });
    expect(dmaxRes.logs[0]).toContain("Max Flare");
    expect(dmaxRes.damage).toBeGreaterThan(0);

    const commonMon = createPokemonInstance(16, 5); // Pidgey (catchRate 255)
    const bossMon = createPokemonInstance(376, 50); // Metagross (catchRate 3)
    expect(getSpeciesCatchRate(16)).toBe(255);
    expect(getSpeciesCatchRate(376)).toBe(3);
    expect(calculateCatchProbability(commonMon, 1)).toBeGreaterThan(
      calculateCatchProbability(bossMon, 1)
    );
  });
});
