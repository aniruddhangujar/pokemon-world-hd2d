export type ItemCategory = "pokeballs" | "medicine" | "status" | "evolution" | "tms" | "berries" | "key";

export interface ItemData {
  id: string;
  name: string;
  category: ItemCategory;
  price: number;
  description: string;
  catchRateMultiplier?: number;
  healHp?: number;
  revive?: boolean;
  curesStatus?: "all" | "burn" | "paralysis" | "poison" | "sleep" | "freeze";
  evolvesVia?: "fire-stone" | "water-stone" | "thunder-stone" | "leaf-stone" | "moon-stone" | "sun-stone" | "link-cable";
}

export const ITEM_CATALOG: ItemData[] = [
  // Poké Balls
  {
    id: "poke-ball",
    name: "Poké Ball",
    category: "pokeballs",
    price: 200,
    description: "A device for catching wild Pokémon. It's thrown like a ball at a Pokémon.",
    catchRateMultiplier: 1.0,
  },
  {
    id: "great-ball",
    name: "Great Ball",
    category: "pokeballs",
    price: 600,
    description: "A good, high-performance Poké Ball that provides a higher catch rate.",
    catchRateMultiplier: 1.5,
  },
  {
    id: "ultra-ball",
    name: "Ultra Ball",
    category: "pokeballs",
    price: 1200,
    description: "An ultra-high-performance Poké Ball that provides an even higher catch rate.",
    catchRateMultiplier: 2.0,
  },
  {
    id: "master-ball",
    name: "Master Ball",
    category: "pokeballs",
    price: 0,
    description: "The best Poké Ball with the ultimate level of performance. Catches any wild Pokémon without fail.",
    catchRateMultiplier: 255,
  },

  // Medicine
  {
    id: "potion",
    name: "Potion",
    category: "medicine",
    price: 300,
    description: "A spray-type medicine for treating wounds. Restores 20 HP to a single Pokémon.",
    healHp: 20,
  },
  {
    id: "super-potion",
    name: "Super Potion",
    category: "medicine",
    price: 700,
    description: "A spray-type medicine for treating wounds. Restores 50 HP to a single Pokémon.",
    healHp: 50,
  },
  {
    id: "hyper-potion",
    name: "Hyper Potion",
    category: "medicine",
    price: 1200,
    description: "A spray-type medicine for treating wounds. Restores 200 HP to a single Pokémon.",
    healHp: 200,
  },
  {
    id: "max-potion",
    name: "Max Potion",
    category: "medicine",
    price: 2500,
    description: "A spray-type medicine that fully restores the HP of a single Pokémon.",
    healHp: 9999,
  },
  {
    id: "revive",
    name: "Revive",
    category: "medicine",
    price: 1500,
    description: "A medicine that revives a fainted Pokémon, restoring half its max HP.",
    revive: true,
  },

  // Status Healers
  {
    id: "antidote",
    name: "Antidote",
    category: "status",
    price: 100,
    description: "A spray-type medicine that lifts the effect of poison from one Pokémon.",
    curesStatus: "poison",
  },
  {
    id: "paralyze-heal",
    name: "Paralyze Heal",
    category: "status",
    price: 200,
    description: "A spray-type medicine that eliminates paralysis from a single Pokémon.",
    curesStatus: "paralysis",
  },
  {
    id: "awakening",
    name: "Awakening",
    category: "status",
    price: 250,
    description: "A spray-type medicine that awakens a Pokémon from the clutches of sleep.",
    curesStatus: "sleep",
  },
  {
    id: "burn-heal",
    name: "Burn Heal",
    category: "status",
    price: 250,
    description: "A spray-type medicine that heals a single Pokémon of a burn.",
    curesStatus: "burn",
  },
  {
    id: "ice-heal",
    name: "Ice Heal",
    category: "status",
    price: 250,
    description: "A spray-type medicine that defrosts a frozen Pokémon.",
    curesStatus: "freeze",
  },
  {
    id: "full-heal",
    name: "Full Heal",
    category: "status",
    price: 600,
    description: "A spray-type medicine that cures all status problems of a single Pokémon.",
    curesStatus: "all",
  },

  // Evolution Items & Link Cable
  {
    id: "link-cable",
    name: "Link Cable",
    category: "evolution",
    price: 2100,
    description: "A mysterious cable that triggers trade evolutions (Haunter, Kadabra, Machoke, Graveler) solo!",
    evolvesVia: "link-cable",
  },
  {
    id: "fire-stone",
    name: "Fire Stone",
    category: "evolution",
    price: 2100,
    description: "A peculiar stone that makes certain species of Pokémon evolve. It has a fiery orange heart.",
    evolvesVia: "fire-stone",
  },
  {
    id: "water-stone",
    name: "Water Stone",
    category: "evolution",
    price: 2100,
    description: "A peculiar stone that makes certain species of Pokémon evolve. It is a clear, light blue.",
    evolvesVia: "water-stone",
  },
  {
    id: "thunder-stone",
    name: "Thunder Stone",
    category: "evolution",
    price: 2100,
    description: "A peculiar stone that makes certain species of Pokémon evolve. It has a thunderbolt pattern.",
    evolvesVia: "thunder-stone",
  },
  {
    id: "leaf-stone",
    name: "Leaf Stone",
    category: "evolution",
    price: 2100,
    description: "A peculiar stone that makes certain species of Pokémon evolve. It has an unmistakable leaf pattern.",
    evolvesVia: "leaf-stone",
  },
  {
    id: "moon-stone",
    name: "Moon Stone",
    category: "evolution",
    price: 2100,
    description: "A peculiar stone that makes certain species of Pokémon evolve. It is as black as the night sky.",
    evolvesVia: "moon-stone",
  },

  // Berries
  {
    id: "oran-berry",
    name: "Oran Berry",
    category: "berries",
    price: 100,
    description: "A nutritious Berry that restores 10 HP when held or used.",
    healHp: 10,
  },
  {
    id: "sitrus-berry",
    name: "Sitrus Berry",
    category: "berries",
    price: 500,
    description: "A Berry that restores 30 HP when held or used.",
    healHp: 30,
  },
  {
    id: "lum-berry",
    name: "Lum Berry",
    category: "berries",
    price: 800,
    description: "A Berry that cures any status condition.",
    curesStatus: "all",
  },

  // Key Items
  {
    id: "town-map",
    name: "Town Map",
    category: "key",
    price: 0,
    description: "A very convenient map that can be viewed anytime. Shows all regions and fast-travel points.",
  },
  {
    id: "shiny-charm",
    name: "Shiny Charm",
    category: "key",
    price: 0,
    description: "A mysterious charm said to increase the chance of finding Shiny Pokémon in the wild.",
  },
];

export const ITEM_BY_ID: Record<string, ItemData> = Object.fromEntries(
  ITEM_CATALOG.map((item) => [item.id, item])
);

export type BagInventory = Record<string, number>;

export const DEFAULT_BAG: BagInventory = {
  "poke-ball": 10,
  "great-ball": 3,
  "potion": 5,
  "antidote": 2,
  "full-heal": 1,
  "link-cable": 1,
  "town-map": 1,
};
