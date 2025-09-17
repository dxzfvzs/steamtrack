"use server"

import { CommonGameData, Game } from "@/types";
import { insertOrUpdateGames, insertOrUpdateUserGames } from "@/lib/db/games";
import { fetchFullAchievementsOfGame } from "@/lib/steam-api/fetch-full-achievements-of-game";
import { isStale } from "@/lib/evaluator";

export const fetchGameInfoAndMarkAsBorrowed = async (appid: number, steamid: string): Promise<Game | undefined> => {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/games/game?appid=${appid}`);
    const data: { result: CommonGameData } = await res.json();

    const usergame: Game = {
      ...data.result,
      playtime_forever: 0,
      playtime_2weeks: 0,
      borrowed: true,
    }

    insertOrUpdateGames([data.result]);
    insertOrUpdateUserGames([usergame], steamid);
    return usergame;
  } catch (e){
    console.error(e);
  }
}
