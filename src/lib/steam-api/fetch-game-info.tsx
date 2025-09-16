"use server"

import { CommonGameData, Game } from "@/types";
import { insertOrUpdateGames, insertOrUpdateUserGames } from "@/lib/db/games";
import { fetchFullAchievementsOfGame } from "@/lib/steam-api/fetch-full-achievements-of-game";
import { isStale } from "@/lib/evaluator";

export const fetchGameInfoAndMarkAsBorrowed = async (appid: number, steamid: string): Promise<Game | undefined> => {
  const key = process.env.STEAM_KEY;
  const url = `https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key=${key}&appid=${appid}`;

  try {
    const res = await fetch(`/api/games/game?appid=${appid}`);
    const data: { result: CommonGameData } = await res.json();

    if (isStale(data.result.last_updated_achievements)) {
      await fetchFullAchievementsOfGame(appid, 1, steamid, [])
    }

    const usergame: Game = {
      ...data.result,
      playtime_forever: 0,
      playtime_2weeks: 0,
      borrowed: true,
    }

    insertOrUpdateGames([data.result]);
    insertOrUpdateUserGames([usergame], steamid);
    return usergame;
  } catch {
    console.error("Error fetching game info");
  }
}
