import { NextResponse } from 'next/server';
import { getAllGameNames } from "@/lib/db/games";
import { isStale } from "@/evaluator";
import { getSteamGamesFromStore } from "@/api/games-fetcher";

// Retrieves all possible steam games from store as name and its appid
// If the cache is outdated or missing, it will fetch the games from steam, save in db and return to user
export async function GET() {
  let lastUpdate = 0;
  let lastId = 0;
  let lastFetched = 0;

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const fetchCount: number = Number(process.env.STEAM_STORE_FETCH_COUNT) || 10000;

  const res = await fetch(`${baseUrl}/api/update-log?target=storeGamesUpdate`, {
    cache: "no-store",
  });

  if (res.ok) {
    const data = await res.json();
    lastUpdate = data.log.last_updated;
    lastId = data.log.id_metadata;
    lastFetched = data.log.affected_entries;
  }

  if (isStale(lastUpdate)) {
    await getSteamGamesFromStore();
  } else if (lastFetched % fetchCount === 0) {
    await getSteamGamesFromStore(lastId);
  }

  const games = getAllGameNames();
  return NextResponse.json(games);
}
