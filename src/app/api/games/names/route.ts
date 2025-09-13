import { NextResponse } from 'next/server';
import { getAllGameNames } from "@/lib/db/games";
import { getSteamGamesFromStore } from "@/lib/steam-api/get-steam-games-from-store";
import { isStale } from "@/lib/evaluator";

// Retrieves all possible steam games as name and its appid
// If the cache is outdated or missing, it will fetch the games from steam, save in db and return to user
export async function GET() {
  let lastUpdate = 0;
  let lastId = 0;
  let full_sync = 0;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const fetchCount: number = Number(process.env.STEAM_STORE_FETCH_COUNT) || 10000;

  // ask for last log about steam store games update
  const res = await fetch(`${baseUrl}/api/update-log?target=storeGamesUpdate`, {
    cache: "no-store",
  });

  if (res.ok) {
    const data = await res.json();
    if (data.log) {
      lastUpdate = data.log.last_updated;
      lastId = data.log.id_metadata;
      full_sync = data.log.full_sync;
    }
  }

  if (isStale(lastUpdate)) {
    await getSteamGamesFromStore();
  } else if (full_sync !== 1) {
    await getSteamGamesFromStore(lastId);
  }

  const games = getAllGameNames();
  return NextResponse.json(games);
}
