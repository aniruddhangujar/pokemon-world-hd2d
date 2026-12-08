"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { REGIONS, REGION_LIST, getRegionGyms, getRegionEliteFour } from "@/data/regions";
import { createPokemonInstance } from "@/data/pokemonCatalog";
import {
  DiveSpot,
  DynamaxDen,
  getRegionZones,
  rollWildEncounter,
  WorldBuilding,
  WorldNpc,
  WorldTreasure,
} from "@/data/worldMaps";
import { chiptune } from "@/audio/chiptune";
import {
  PokemonInstance,
  QoLSettings,
  RegionId,
  RegionInfo,
  TrainerCustomization,
} from "@/types/pokemon";
import RegionSelector from "@/components/RegionSelector";
import PhaserOverworld, { OnlinePlayer } from "@/components/PhaserOverworld";
import TrainerCustomizer from "@/components/TrainerCustomizer";
import BattleModal from "@/components/BattleModal";
import PartyAndPCModal from "@/components/PartyAndPCModal";
import PokedexModal from "@/components/PokedexModal";
import { BagAndMartModal } from "@/components/BagAndMartModal";
import { TownMapModal } from "@/components/TownMapModal";
import { DaycareAndMiniGamesModal } from "@/components/DaycareAndMiniGamesModal";
import { PauseAction, PauseMenuModal } from "@/components/PauseMenuModal";
import { ChatMessage, YCommModal } from "@/components/YCommModal";
import { DEFAULT_BAG, BagInventory } from "@/data/items";
import { Menu, Radio, Award, Sparkles, MessageSquare } from "lucide-react";

const SAVE_KEY = "pokemon_world_save_v1";

type ActiveModal =
  | "none"
  | "pause"
  | "trainer"
  | "party"
  | "pokedex"
  | "bag"
  | "mart"
  | "map"
  | "daycare"
  | "ycomm";

export default function HomePage() {
  const [started, setStarted] = useState(false);
  const [hasSavedGame, setHasSavedGame] = useState(false);
  const [region, setRegion] = useState<RegionInfo>(REGIONS.kanto);
  const [zoneId, setZoneId] = useState<string>("starter_town");
  const [spawnPos, setSpawnPos] = useState<{ x: number; y: number }>({ x: 560, y: 420 });
  const [returnPortal, setReturnPortal] = useState<{ zoneId: string; x: number; y: number } | null>(null);

  const [isChampion, setIsChampion] = useState(false);
  const [party, setParty] = useState<PokemonInstance[]>([]);
  const [pcBox, setPcBox] = useState<PokemonInstance[]>([]);
  const [muted, setMuted] = useState(false);

  const [trainer, setTrainer] = useState<TrainerCustomization>({
    name: "Red",
    skin: "#fde68a",
    hairStyle: "spiky",
    hairColor: "#1e293b",
    hat: "red_cap",
    outfit: "#2563eb",
    bag: "backpack",
    shoes: "#ef4444",
  });

  const [qol, setQol] = useState<QoLSettings>({
    expShare: true,
    portablePC: true,
    ivEvViewer: true,
    shinyCharm: true,
    randomizer: false,
    nuzlocke: false,
    battleGimmick: "tera",
    followingEnabled: true,
  });

  const [modal, setModal] = useState<ActiveModal>("none");
  const [bag, setBag] = useState<BagInventory>(DEFAULT_BAG);
  const [money, setMoney] = useState<number>(3000);
  const [badges, setBadges] = useState<string[]>([]);
  const [defeatedTrainers, setDefeatedTrainers] = useState<string[]>([]);
  const [collectedTreasures, setCollectedTreasures] = useState<string[]>([]);
  const [battle, setBattle] = useState<{
    title: string;
    isWild: boolean;
    isRaidBoss?: boolean;
    enemy: PokemonInstance;
    enemyTeam?: PokemonInstance[];
    prizeMoney?: number;
    trainerId?: string;
    gymBadge?: string;
    gymHm?: string;
    isGymMatch?: boolean;
    isChampionMatch?: boolean;
  } | null>(null);

  const [onlinePlayers, setOnlinePlayers] = useState<OnlinePlayer[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [toast, setToast] = useState<string>("");
  const [dialogue, setDialogue] = useState<string>("");
  const [titleCard, setTitleCard] = useState<{ name: string; subtitle: string } | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const latestPlayerPosRef = useRef<{ x: number; y: number }>({ x: 560, y: 420 });

  const zones = useMemo(() => getRegionZones(region), [region]);
  const currentZone = zones[zoneId] ?? zones.starter_town;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? "" : curr)), 3500);
  }, []);

  const triggerTitleCard = useCallback((name: string, subtitle: string) => {
    setTitleCard({ name, subtitle });
    setTimeout(() => {
      setTitleCard((curr) => (curr?.name === name ? null : curr));
    }, 2600);
  }, []);

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && localStorage.getItem(SAVE_KEY)) {
        setHasSavedGame(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Socket.IO Multiplayer (persistent connection while started)
  useEffect(() => {
    if (!started) return;
    const socket = io();
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("player:join", {
        name: trainer.name,
        region: region.id,
        zoneId,
        x: latestPlayerPosRef.current.x,
        y: latestPlayerPosRef.current.y,
        outfit: trainer.outfit,
        hat: trainer.hat,
      });
    });

    socket.on("players:sync", (list: OnlinePlayer[]) => setOnlinePlayers(list));
    socket.on("player:moved", (movedPlayer: OnlinePlayer) => {
      setOnlinePlayers((prev) => {
        const exists = prev.some((p) => p.id === movedPlayer.id);
        return exists
          ? prev.map((p) => (p.id === movedPlayer.id ? movedPlayer : p))
          : [...prev, movedPlayer];
      });
    });
    socket.on("pvp:incoming", (data: { fromId: string; fromName: string }) => {
      showToast(`${data.fromName} challenged you to a PvP Battle!`);
    });
    socket.on("chat:message", (msg: ChatMessage) => {
      setChatMessages((prev) => [...prev.slice(-39), msg]);
    });

    return () => {
      socketRef.current = null;
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, showToast]);

  // Sync trainer appearance / region / zone changes without reconnecting Socket.IO
  useEffect(() => {
    if (!started || !socketRef.current?.connected) return;
    socketRef.current.emit("player:join", {
      name: trainer.name,
      region: region.id,
      zoneId,
      x: latestPlayerPosRef.current.x,
      y: latestPlayerPosRef.current.y,
      outfit: trainer.outfit,
      hat: trainer.hat,
    });
  }, [started, region.id, zoneId, trainer.name, trainer.outfit, trainer.hat]);

  // Global Keyboard Shortcuts (X / Esc for Pause Menu, Y for Y-Comm, M for Map)
  useEffect(() => {
    if (!started) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      if (dialogue && (e.key === "Escape" || e.key === " " || e.key === "Enter")) {
        setDialogue("");
        return;
      }

      if (battle) return;

      if (e.key === "Escape" || e.key === "x" || e.key === "X") {
        e.preventDefault();
        setModal((prev) => (prev === "none" ? "pause" : "none"));
      } else if (e.key === "y" || e.key === "Y") {
        e.preventDefault();
        setModal((prev) => (prev === "ycomm" ? "none" : "ycomm"));
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        setModal((prev) => (prev === "map" ? "none" : "map"));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [started, battle, dialogue]);

  const handleStart = (
    chosenRegion: RegionInfo,
    starterDexId: number,
    chosenTrainer: TrainerCustomization,
    options: { randomizer: boolean; nuzlocke: boolean }
  ) => {
    setRegion(chosenRegion);
    setTrainer(chosenTrainer);
    setQol((prev) => ({ ...prev, randomizer: options.randomizer, nuzlocke: options.nuzlocke }));
    const starter = createPokemonInstance(starterDexId, 5, { shinyCharm: qol.shinyCharm });
    const haunterGift = createPokemonInstance(93, 15, { shinyCharm: qol.shinyCharm });
    setParty([starter, haunterGift]);
    const nextZones = getRegionZones(chosenRegion);
    setZoneId("starter_town");
    setSpawnPos(nextZones.starter_town.defaultSpawn);
    latestPlayerPosRef.current = nextZones.starter_town.defaultSpawn;
    setReturnPortal(null);
    setStarted(true);
    chiptune.playHeal();
    triggerTitleCard(nextZones.starter_town.name, nextZones.starter_town.subtitle);
  };

  const handleSave = () => {
    try {
      const payload = {
        regionId: region.id,
        zoneId,
        spawnPos: latestPlayerPosRef.current,
        returnPortal,
        isChampion,
        party,
        pcBox,
        bag,
        money,
        badges,
        defeatedTrainers,
        collectedTreasures,
        trainer,
        qol,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      setHasSavedGame(true);
      chiptune.playHeal();
      showToast("Adventure saved!");
      setModal("none");
    } catch {
      showToast("Could not save to browser storage.");
    }
  };

  const handleLoadSave = () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      const loadedRegion = REGIONS[data.regionId as RegionId] ?? REGIONS.kanto;
      const loadedZones = getRegionZones(loadedRegion);
      const loadedZoneId = loadedZones[data.zoneId] ? data.zoneId : "starter_town";
      const loadedSpawn = data.spawnPos ?? loadedZones[loadedZoneId].defaultSpawn;
      setRegion(loadedRegion);
      setZoneId(loadedZoneId);
      setSpawnPos(loadedSpawn);
      latestPlayerPosRef.current = loadedSpawn;
      setReturnPortal(data.returnPortal ?? null);
      setIsChampion(Boolean(data.isChampion));
      setParty(Array.isArray(data.party) ? data.party : []);
      setPcBox(Array.isArray(data.pcBox) ? data.pcBox : []);
      setBag(data.bag ?? DEFAULT_BAG);
      setMoney(typeof data.money === "number" ? data.money : 3000);
      setBadges(Array.isArray(data.badges) ? data.badges : []);
      setDefeatedTrainers(Array.isArray(data.defeatedTrainers) ? data.defeatedTrainers : []);
      setCollectedTreasures(Array.isArray(data.collectedTreasures) ? data.collectedTreasures : []);
      if (data.trainer) setTrainer(data.trainer);
      if (data.qol) setQol(data.qol);
      setStarted(true);
      triggerTitleCard(loadedZones[loadedZoneId].name, loadedZones[loadedZoneId].subtitle);
      showToast("Welcome back, Trainer!");
    } catch {
      showToast("Saved data was corrupted.");
    }
  };

  const handleZoneTransition = useCallback(
    (targetZoneId: string, targetX: number, targetY: number) => {
      if (currentZone.type === "interior" && returnPortal) {
        const dest = zones[returnPortal.zoneId] ?? zones.starter_town;
        const pos = { x: returnPortal.x, y: returnPortal.y };
        setZoneId(dest.id);
        setSpawnPos(pos);
        latestPlayerPosRef.current = pos;
        setReturnPortal(null);
        triggerTitleCard(dest.name, dest.subtitle);
        return;
      }
      const next = zones[targetZoneId];
      if (!next) return;
      const pos = { x: targetX, y: targetY };
      setZoneId(next.id);
      setSpawnPos(pos);
      latestPlayerPosRef.current = pos;
      triggerTitleCard(next.name, next.subtitle);
    },
    [currentZone.type, returnPortal, zones, triggerTitleCard]
  );

  const handleEnterBuilding = useCallback(
    (building: WorldBuilding) => {
      const next = zones[building.targetZoneId];
      if (!next) return;
      setReturnPortal({
        zoneId: currentZone.id,
        x: building.doorRect.x + building.doorRect.w / 2,
        y: building.doorRect.y + building.doorRect.h + 26,
      });
      const pos = { x: building.targetX, y: building.targetY };
      setZoneId(next.id);
      setSpawnPos(pos);
      latestPlayerPosRef.current = pos;
      triggerTitleCard(next.name, next.subtitle);
    },
    [currentZone.id, zones, triggerTitleCard]
  );

  const handleHeal = useCallback(() => {
    chiptune.playHeal();
    setParty((prev) => prev.map((p) => ({ ...p, currentHp: p.maxHp, fainted: false, status: "none" })));
    showToast("Nurse Joy restored your party to full HP!");
  }, [showToast]);

  const handleWildEncounter = useCallback(() => {
    if (battle) return;
    const rolled = rollWildEncounter(currentZone, region, currentZone.type === "sea");
    const dexId = qol.randomizer ? Math.floor(Math.random() * 1025) + 1 : rolled.dexId;
    const enemy = createPokemonInstance(dexId, rolled.level, {
      shinyCharm: qol.shinyCharm,
    });
    setBattle({ title: `${currentZone.name} Wild Encounter`, isWild: true, enemy });
  }, [battle, currentZone, region, qol.randomizer, qol.shinyCharm]);

  const handleRoamingEncounter = useCallback(
    (rawDexId: number, level: number, shiny: boolean) => {
      if (battle) return;
      const dexId = qol.randomizer ? Math.floor(Math.random() * 1025) + 1 : rawDexId;
      const enemy = createPokemonInstance(dexId, level, {
        shinyCharm: qol.shinyCharm,
        forceShiny: shiny,
      });
      setBattle({
        title: `${currentZone.name} — Wild ${enemy.speciesName}${enemy.shiny ? " ★" : ""}`,
        isWild: true,
        enemy,
      });
    },
    [battle, currentZone.name, qol.randomizer, qol.shinyCharm]
  );

  const handleDynamaxDenInteract = useCallback(
    (den: DynamaxDen) => {
      if (battle) return;
      const boss = createPokemonInstance(den.bossDexId, den.bossLevel, {
        shinyCharm: qol.shinyCharm,
      });
      setBattle({
        title: `★${den.stars} Max Raid — ${den.bossName}`,
        isWild: true,
        isRaidBoss: true,
        enemy: boss,
        prizeMoney: den.stars * 500,
      });
    },
    [battle, qol.shinyCharm]
  );

  const handleDiveSpotInteract = useCallback(
    (spot: DiveSpot) => {
      const dest = zones[spot.targetZoneId];
      if (!dest) return;
      chiptune.playHeal();
      const pos = { x: spot.targetX, y: spot.targetY };
      setZoneId(dest.id);
      setSpawnPos(pos);
      latestPlayerPosRef.current = pos;
      setReturnPortal(null);
      triggerTitleCard(dest.name, dest.subtitle);
      showToast(spot.isSurface ? "Surfacing back up to Azure Sea!" : "Diving deep beneath the waves!");
    },
    [zones, triggerTitleCard, showToast]
  );

  const handleTreasureCollect = useCallback(
    (treasure: WorldTreasure) => {
      if (collectedTreasures.includes(treasure.id)) return;
      chiptune.playHeal();
      setCollectedTreasures((prev) => [...prev, treasure.id]);
      if (treasure.rewardMoney) {
        setMoney((m) => m + treasure.rewardMoney!);
      }
      if (treasure.itemId) {
        setBag((prev) => ({ ...prev, [treasure.itemId!]: (prev[treasure.itemId!] ?? 0) + 1 }));
      }
      showToast(`Found ${treasure.label}!`);
    },
    [collectedTreasures, showToast]
  );

  const handleGymBattle = useCallback(() => {
    const gyms = getRegionGyms(region.id);
    const nextGym = gyms.find((g) => !badges.includes(g.badge)) || gyms[gyms.length - 1];
    const team = [
      createPokemonInstance(region.wildPool[0] || nextGym.aceDexId, Math.max(5, nextGym.level - 2), { shinyCharm: false }),
      createPokemonInstance(nextGym.aceDexId, nextGym.level, { shinyCharm: false }),
    ];
    setBattle({
      title: `${nextGym.name} — Leader ${nextGym.leader}`,
      isWild: false,
      enemy: team[0],
      enemyTeam: team,
      prizeMoney: nextGym.level * 100,
      gymBadge: nextGym.badge,
      gymHm: nextGym.hmUnlock,
      isGymMatch: true,
    });
  }, [region, badges]);

  const handleChampionBattle = useCallback(() => {
    const e4 = getRegionEliteFour(region.id);
    const team = [
      ...e4.map((m) => createPokemonInstance(m.aceDexId, m.level, { shinyCharm: false })),
      createPokemonInstance(region.championAceDexId, 66, { shinyCharm: false }),
    ];
    setBattle({
      title: `${region.name} League — Elite Four & Champion ${region.championName}`,
      isWild: false,
      enemy: team[0],
      enemyTeam: team,
      prizeMoney: 5000,
      isChampionMatch: true,
    });
  }, [region]);

  const handleNpcInteract = useCallback(
    (npc: WorldNpc) => {
      switch (npc.action.type) {
        case "heal":
          handleHeal();
          break;
        case "pc":
          setModal("party");
          break;
        case "link_cable":
          setModal("ycomm");
          break;
        case "mart":
          setModal("mart");
          break;
        case "gym":
          handleGymBattle();
          break;
        case "boutique":
          setModal("trainer");
          break;
        case "daycare":
          setModal("daycare");
          break;
        case "champion":
          handleChampionBattle();
          break;
        case "trainer": {
          if (defeatedTrainers.includes(npc.id)) {
            setDialogue(npc.action.defeatedText);
            break;
          }
          const team = npc.action.team.map((t) =>
            createPokemonInstance(t.dexId, t.level, { shinyCharm: false })
          );
          setBattle({
            title: `${npc.name} (${npc.role})`,
            isWild: false,
            enemy: team[0],
            enemyTeam: team,
            prizeMoney: npc.action.prizeMoney,
            trainerId: npc.id,
          });
          break;
        }
        case "dialogue":
          setDialogue(npc.action.text);
          break;
      }
    },
    [handleHeal, handleGymBattle, handleChampionBattle]
  );

  const handleBattleWin = (prizeMoney?: number) => {
    const wasChamp = battle?.isChampionMatch;
    const wasGym = battle?.isGymMatch;
    const earnedBadge = battle?.gymBadge || region.gymBadge;
    const earnedHm = battle?.gymHm;
    const defeatedId = battle?.trainerId;
    setBattle(null);
    if (defeatedId) {
      setDefeatedTrainers((prev) => (prev.includes(defeatedId) ? prev : [...prev, defeatedId]));
    }
    setParty((prev) =>
      prev.map((p, i) => {
        if (!qol.expShare && i > 0) return p;
        const newLevel = p.level + 1;
        return { ...p, level: newLevel, maxHp: p.maxHp + 3, currentHp: Math.min(p.maxHp + 3, p.currentHp + 3) };
      })
    );

    if (wasChamp) {
      setIsChampion(true);
      setMoney((m) => m + (prizeMoney || 5000));
      showToast(`🏆 You defeated Champion ${region.championName}! All 9 Regions are now UNLOCKED!`);
    } else if (wasGym) {
      const reward = prizeMoney || 1500;
      setMoney((m) => m + reward);
      setBadges((prev) => (prev.includes(earnedBadge) ? prev : [...prev, earnedBadge]));
      showToast(
        `🏅 Earned the ${earnedBadge}${earnedHm ? ` + HM ${earnedHm}` : ""} and ₽${reward}!`
      );
    } else {
      const reward = prizeMoney || 150;
      setMoney((m) => m + reward);
      showToast(`Victory! Your party gained EXP & ₽${reward}!`);
    }
  };

  const handlePauseSelect = (action: PauseAction) => {
    if (action === "wardrobe") setModal("trainer");
    else setModal(action);
  };

  if (!started) {
    return (
      <RegionSelector
        initialTrainer={trainer}
        hasSavedGame={hasSavedGame}
        onLoadSave={handleLoadSave}
        onStart={handleStart}
      />
    );
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950 select-none">
      {/* Full-Screen HD-2D World Viewport (95%+ of screen) */}
      <div className="absolute inset-0">
        <PhaserOverworld
          region={region}
          zone={currentZone}
          spawnPos={spawnPos}
          trainer={trainer}
          isChampion={isChampion}
          leadPokemon={party[0] ?? null}
          followingEnabled={qol.followingEnabled !== false}
          paused={modal !== "none" || Boolean(battle) || Boolean(dialogue)}
          badgesCount={badges.length}
          shinyCharm={qol.shinyCharm}
          defeatedTrainers={defeatedTrainers}
          collectedTreasures={collectedTreasures}
          onlinePlayers={onlinePlayers}
          onMove={(x, y) => {
            latestPlayerPosRef.current = { x, y };
            socketRef.current?.emit("player:move", { x, y, region: region.id, zoneId: currentZone.id });
          }}
          onWildEncounter={handleWildEncounter}
          onRoamingEncounter={handleRoamingEncounter}
          onDynamaxDenInteract={handleDynamaxDenInteract}
          onDiveSpotInteract={handleDiveSpotInteract}
          onTreasureCollect={handleTreasureCollect}
          onZoneTransition={handleZoneTransition}
          onBlockedExit={showToast}
          onEnterBuilding={handleEnterBuilding}
          onNpcInteract={handleNpcInteract}
          onFollowerTalk={(msg) => setDialogue(msg)}
          onOnlinePlayerClick={(p) => {
            if (p.name !== trainer.name) setModal("ycomm");
          }}
        />
      </div>

      {/* Minimal Top-Left Corner HUD: Location Banner */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-col gap-1.5">
        <div className="pointer-events-auto pixel-frame rounded-xl px-3.5 py-2 flex items-center gap-2.5 bg-slate-950/85 backdrop-blur-sm">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <div>
            <div className="text-xs md:text-sm font-bold text-amber-300 leading-tight">{currentZone.name}</div>
            <div className="text-[10px] text-slate-300">
              {region.name} Region {isChampion && "• ★ Champion"}
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Top-Right Corner HUD: ₽ / Badges / Y-Comm / Menu */}
      <div className="pointer-events-none absolute top-3 right-3 z-20 flex items-center gap-2">
        <div className="pointer-events-auto pixel-frame rounded-xl px-3 py-1.5 flex items-center gap-3 text-xs bg-slate-950/85 backdrop-blur-sm">
          <span className="font-bold text-amber-300">₽{money.toLocaleString()}</span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1 text-emerald-300 font-bold">
            <Award className="w-3.5 h-3.5" /> {badges.length}
          </span>
        </div>

        <button
          onClick={() => setModal("ycomm")}
          className="pointer-events-auto pixel-btn bg-cyan-600/90 hover:bg-cyan-500 text-white px-2.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
          title="Pokégear / Y-Comm (Y)"
        >
          <Radio className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Y-Comm ({onlinePlayers.length})</span>
        </button>

        <button
          onClick={() => setModal(modal === "pause" ? "none" : "pause")}
          className="pointer-events-auto pixel-btn bg-slate-900/95 hover:bg-slate-800 text-amber-300 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
          title="Pause Menu (X / Esc)"
        >
          <Menu className="w-4 h-4" />
          <span>Menu</span>
          <span className="hidden md:inline text-[10px] text-slate-400">[X]</span>
        </button>
      </div>

      {/* Classic Location Title Card */}
      {titleCard && (
        <div className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 z-20 animate-fade-in">
          <div className="pixel-frame rounded-xl px-6 py-3 bg-slate-950/90 text-center min-w-[260px]">
            <div className="text-sm md:text-base font-bold text-amber-300 tracking-widest uppercase flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              {titleCard.name}
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">{titleCard.subtitle}</div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none absolute bottom-14 left-1/2 -translate-x-1/2 z-30">
          <div className="bg-slate-950/95 border border-amber-400/70 text-amber-200 px-4 py-2 rounded-xl text-xs font-bold shadow-xl">
            {toast}
          </div>
        </div>
      )}

      {/* Classic NPC / Follower Dialogue Box */}
      {dialogue && (
        <div
          className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[92%] max-w-2xl z-30 cursor-pointer"
          onClick={() => setDialogue("")}
        >
          <div className="pixel-frame rounded-2xl p-4 bg-slate-950/95 text-slate-100 shadow-2xl">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs md:text-sm leading-relaxed">{dialogue}</div>
            </div>
            <div className="text-right text-[10px] text-amber-300 mt-2 animate-pulse">
              Click or press [Space / Esc] ▼
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom-Left Controls Hint */}
      {!dialogue && modal === "none" && !battle && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 bg-slate-950/75 border border-slate-700/70 px-2.5 py-1 rounded-lg text-[10px] text-slate-300">
          Move: WASD / Arrows (Shift: Sprint) • Talk / Raid / Dive: Space / V / Click • Follower: F • Map: M • Menu: X
        </div>
      )}

      {/* Pause Menu (X / Esc) */}
      {modal === "pause" && (
        <PauseMenuModal
          partyCount={party.length}
          badgesCount={badges.length}
          money={money}
          qol={qol}
          muted={muted}
          onUpdateQoL={setQol}
          onToggleMute={() => {
            chiptune.muted = !muted;
            setMuted(!muted);
          }}
          onSelect={handlePauseSelect}
          onSave={handleSave}
          onClose={() => setModal("none")}
        />
      )}

      {/* Sub-Modals */}
      {modal === "trainer" && (
        <TrainerCustomizer
          trainer={trainer}
          onChange={setTrainer}
          party={party}
          onUpdateParty={setParty}
          onClose={() => setModal("none")}
        />
      )}

      {modal === "party" && (
        <PartyAndPCModal
          party={party}
          pcBox={pcBox}
          linkingCords={bag["link-cable"] ?? 0}
          ivEvViewer={qol.ivEvViewer}
          onUpdateParty={setParty}
          onUpdatePcBox={setPcBox}
          onUseLinkingCord={() =>
            setBag((prev) => ({ ...prev, "link-cable": Math.max(0, (prev["link-cable"] ?? 0) - 1) }))
          }
          onClose={() => setModal("none")}
        />
      )}

      {modal === "pokedex" && <PokedexModal onClose={() => setModal("none")} />}

      {(modal === "bag" || modal === "mart") && (
        <BagAndMartModal
          initialTab={modal}
          bag={bag}
          money={money}
          party={party}
          onClose={() => setModal("none")}
          onUpdateBag={setBag}
          onUpdateMoney={setMoney}
          onUpdateParty={setParty}
        />
      )}

      {modal === "map" && (
        <TownMapModal
          currentRegionId={region.id}
          unlockedRegions={isChampion ? REGION_LIST.map((r) => r.id) : [region.id]}
          badges={badges}
          onFastTravel={(regionId, locationName, targetZoneId) => {
            const targetRegion = REGIONS[regionId];
            const targetZones = getRegionZones(targetRegion);
            const destZone = targetZones[targetZoneId] ?? targetZones.starter_town;
            setRegion(targetRegion);
            setZoneId(destZone.id);
            setSpawnPos(destZone.defaultSpawn);
            latestPlayerPosRef.current = destZone.defaultSpawn;
            setReturnPortal(null);
            triggerTitleCard(destZone.name, destZone.subtitle);
            showToast(`Flew to ${locationName} in ${targetRegion.name}!`);
          }}
          onClose={() => setModal("none")}
        />
      )}

      {modal === "daycare" && (
        <DaycareAndMiniGamesModal
          party={party}
          money={money}
          onUpdateMoney={setMoney}
          onAddPokemon={(mon) => {
            if (party.length < 6) setParty([...party, mon]);
            else setPcBox([...pcBox, mon]);
          }}
          onUpdateParty={setParty}
          onClose={() => setModal("none")}
        />
      )}

      {modal === "ycomm" && (
        <YCommModal
          onlinePlayers={onlinePlayers}
          selfName={trainer.name}
          leadPokemon={party[0] ?? null}
          chatMessages={chatMessages}
          onChallengePvP={(id, name) => {
            socketRef.current?.emit("pvp:challenge", id);
            showToast(`Sent PvP challenge to ${name}!`);
          }}
          onOfferTrade={(id, name, mon) => {
            socketRef.current?.emit("trade:offer", {
              targetId: id,
              pokemonName: mon.speciesName,
              dexId: mon.dexId,
            });
            showToast(`Offered ${mon.nickname} to ${name} for trade!`);
          }}
          onSendChat={(text) => {
            socketRef.current?.emit("chat:send", { name: trainer.name, text });
          }}
          onClose={() => setModal("none")}
        />
      )}

      {battle && (
        <BattleModal
          title={battle.title}
          isWild={battle.isWild}
          isRaidBoss={battle.isRaidBoss}
          party={party}
          enemy={battle.enemy}
          enemyTeam={battle.enemyTeam}
          prizeMoney={battle.prizeMoney}
          gimmickMode={qol.battleGimmick}
          pokeballs={
            (bag["poke-ball"] ?? 0) +
            (bag["great-ball"] ?? 0) +
            (bag["ultra-ball"] ?? 0) +
            (bag["master-ball"] ?? 0)
          }
          potions={(bag.potion ?? 0) + (bag["super-potion"] ?? 0)}
          onUpdateParty={setParty}
          onCatchPokemon={(caught) => {
            if (party.length < 6) setParty([...party, caught]);
            else setPcBox([...pcBox, caught]);
            showToast(`${caught.speciesName} was added to your ${party.length < 6 ? "Party" : "Portable PC"}!`);
          }}
          onUsePokeball={() => {
            setBag((prev) => {
              const order = ["poke-ball", "great-ball", "ultra-ball", "master-ball"] as const;
              const ballKey = order.find((k) => (prev[k] ?? 0) > 0);
              if (!ballKey) return prev;
              return { ...prev, [ballKey]: (prev[ballKey] ?? 1) - 1 };
            });
          }}
          onUsePotion={() => {
            setBag((prev) => {
              const key = (prev.potion ?? 0) > 0 ? "potion" : "super-potion";
              return { ...prev, [key]: Math.max(0, (prev[key] ?? 1) - 1) };
            });
          }}
          onWin={handleBattleWin}
          onClose={() => setBattle(null)}
        />
      )}
    </main>
  );
}
