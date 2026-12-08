export type PokemonType =
  | "Normal"
  | "Fire"
  | "Water"
  | "Grass"
  | "Electric"
  | "Ice"
  | "Fighting"
  | "Poison"
  | "Ground"
  | "Flying"
  | "Psychic"
  | "Bug"
  | "Rock"
  | "Ghost"
  | "Dragon"
  | "Dark"
  | "Steel"
  | "Fairy";

export type MoveCategory = "Physical" | "Special" | "Status";

export type StatusCondition = "none" | "burn" | "paralysis" | "poison" | "sleep" | "freeze";

export type WeatherType = "none" | "sun" | "rain" | "sandstorm" | "snow";
export type TerrainType = "none" | "electric" | "grassy" | "misty" | "psychic";
export type BattleGimmick = "none" | "mega" | "zmove" | "dynamax" | "tera";

export interface MoveData {
  id: string;
  name: string;
  type: PokemonType;
  category: MoveCategory;
  power: number;
  accuracy: number;
  pp: number;
  priority?: number;
  statusEffect?: {
    condition: StatusCondition;
    chance: number;
  };
  weatherEffect?: WeatherType;
  terrainEffect?: TerrainType;
  statChange?: {
    target: "self" | "foe";
    stat: "atk" | "def" | "spa" | "spd" | "spe";
    stages: number;
  };
  description: string;
}

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface PokemonCosmetics {
  ballSeal: "none" | "sparkle" | "flame" | "sakura" | "thunder" | "heart";
  ribbon: "none" | "champion" | "effort" | "footprint" | "royal";
  accessory: "none" | "crown" | "sunglasses" | "scarf" | "bowtie";
  teraAura: boolean;
}

export interface PokemonInstance {
  uid: string;
  dexId: number;
  speciesName: string;
  nickname: string;
  types: [PokemonType] | [PokemonType, PokemonType];
  teraType: PokemonType;
  level: number;
  exp: number;
  nextLevelExp: number;
  shiny: boolean;
  ability: string;
  heldItem: string;
  nature: string;
  baseStats: BaseStats;
  ivs: BaseStats;
  evs: BaseStats;
  currentHp: number;
  maxHp: number;
  status: StatusCondition;
  moves: MoveData[];
  cosmetics: PokemonCosmetics;
  friendship: number;
  catchRate?: number;
  fainted?: boolean;
}

export type RegionId =
  | "kanto"
  | "johto"
  | "hoenn"
  | "sinnoh"
  | "unova"
  | "kalos"
  | "alola"
  | "galar"
  | "paldea";

export type HMType = "Cut" | "Surf" | "Strength" | "Waterfall" | "Dive";

export interface GymInfo {
  id: string;
  name: string;
  leader: string;
  badge: string;
  type: PokemonType;
  aceDexId: number;
  level: number;
  hmUnlock?: HMType;
}

export interface EliteFourMember {
  name: string;
  type: PokemonType;
  aceDexId: number;
  level: number;
}

export interface RegionInfo {
  id: RegionId;
  name: string;
  generation: number;
  starterTown: string;
  routeName: string;
  gymName: string;
  gymLeader: string;
  gymBadge: string;
  gymAceDexId: number;
  championName: string;
  championAceDexId: number;
  starters: [number, number, number];
  wildPool: number[];
  gyms?: GymInfo[];
  eliteFour?: EliteFourMember[];
  theme: {
    skyColor: number;
    grassColor: number;
    accentColor: string;
    ambientParticle: string;
  };
}

export interface TrainerCustomization {
  name: string;
  skin: string;
  hairStyle: "spiky" | "bob" | "ponytail" | "cap_tuck";
  hairColor: string;
  hat: "none" | "red_cap" | "beanie" | "sunhat" | "crown";
  outfit: string;
  bag: "backpack" | "satchel" | "duffel";
  shoes: string;
}

export interface QoLSettings {
  expShare: boolean;
  portablePC: boolean;
  ivEvViewer: boolean;
  shinyCharm: boolean;
  randomizer: boolean;
  nuzlocke: boolean;
  battleGimmick: BattleGimmick;
  followingEnabled?: boolean;
}

export interface InventoryBag {
  pokeball: number;
  greatball: number;
  ultraball: number;
  potion: number;
  superPotion: number;
  linkingCord: number;
  rareCandy: number;
}
