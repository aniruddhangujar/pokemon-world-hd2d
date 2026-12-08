"use client";

import React from "react";
import { REGION_LIST } from "@/data/regions";
import { getRegionZones } from "@/data/worldMaps";
import { RegionId } from "@/types/pokemon";
import { MapPin, Lock, Compass, X, Plane } from "lucide-react";

interface TownMapModalProps {
  currentRegionId: RegionId;
  unlockedRegions: RegionId[];
  badges: string[];
  onFastTravel: (regionId: RegionId, locationName: string, zoneId: string) => void;
  onClose: () => void;
}

export function TownMapModal({
  currentRegionId,
  unlockedRegions,
  badges,
  onFastTravel,
  onClose,
}: TownMapModalProps) {
  const currentRegion = REGION_LIST.find((r) => r.id === currentRegionId) ?? REGION_LIST[0];
  const zones = getRegionZones(currentRegion);

  const locations = [
    { zoneId: "starter_town", name: zones.starter_town.name, type: "Starter Town" },
    { zoneId: "route_1", name: zones.route_1.name, type: "Wild Route (Den)" },
    { zoneId: "forest_village", name: zones.forest_village.name, type: "Village & Arcade" },
    { zoneId: "cavern", name: zones.cavern.name, type: "Cave (4★ Den)" },
    { zoneId: "gym_city", name: zones.gym_city.name, type: `Gym (${currentRegion.gymLeader})` },
    { zoneId: "sea_route", name: zones.sea_route.name, type: "Azure Sea (Surf & Dive)" },
    { zoneId: "underwater_reef", name: zones.underwater_reef.name, type: "Underwater Reef" },
    { zoneId: "victory_road", name: zones.victory_road.name, type: "Victory Road (5★ Den)" },
    { zoneId: "league_plateau", name: zones.league_plateau.name, type: `Champion (${currentRegion.championName})` },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-emerald-400/30 bg-slate-900/95 text-slate-100 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-700 bg-slate-800/80 px-5 py-3">
          <div className="flex items-center gap-2 text-emerald-300 font-bold">
            <Compass className="h-5 w-5" />
            Town Map &amp; World Fast Travel
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-700 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Current Region: {currentRegion.name} (Gen {currentRegion.generation}) • Badges: {badges.length}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {locations.map((loc) => (
                <button
                  key={loc.name}
                  onClick={() => {
                    onFastTravel(currentRegion.id, loc.name, loc.zoneId);
                    onClose();
                  }}
                  className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-slate-800/70 p-3 text-left hover:border-emerald-400 hover:bg-emerald-500/10 transition"
                >
                  <div>
                    <div className="text-sm font-bold text-white">{loc.name}</div>
                    <div className="text-[11px] text-emerald-300">{loc.type}</div>
                  </div>
                  <Plane className="h-4 w-4 text-emerald-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              All 9 Regions (Unlock all 8 other regions upon becoming Champion!)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {REGION_LIST.map((region) => {
                const isUnlocked = unlockedRegions.includes(region.id);
                const isCurrent = region.id === currentRegionId;
                return (
                  <button
                    key={region.id}
                    disabled={!isUnlocked}
                    onClick={() => {
                      onFastTravel(region.id, region.starterTown, "starter_town");
                      onClose();
                    }}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      isCurrent
                        ? "border-amber-400 bg-amber-500/15"
                        : isUnlocked
                        ? "border-slate-700 bg-slate-800/60 hover:border-emerald-400"
                        : "border-slate-800 bg-slate-900/60 opacity-50 cursor-not-allowed"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{region.name}</span>
                      {isUnlocked ? (
                        <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-500" />
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Gen {region.generation}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
