"use server"

import { AchievementData, Game } from "@/types";
import { getAllUserGamesFromDB, insertOrUpdateGames, insertOrUpdateUserGames } from "@/lib/db/games";
import { logApiCall } from "@/lib/steam-api/utils";

interface SteamAPIResponseGetAllUserGames {
  response: {
    games: Game[];
  };
}

// Get a list of all owned user games in 1 steam api query. Includes cached games from db as well.
export const getAllUserGames = async (id: string): Promise<AchievementData[]> => {
  const key = process.env.STEAM_KEY;
  const urlOwned = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${key}&steamid=${id}&format=json&include_appinfo=true&include_played_free_games=true`;

  try {
    const responseOwned = await fetch(urlOwned);
    logApiCall("getAllUserGames");
    const dataOwned: SteamAPIResponseGetAllUserGames = await responseOwned.json();
    const ownedGames = dataOwned.response.games || [];

    insertOrUpdateGames(ownedGames);
    insertOrUpdateUserGames(ownedGames, id)

    return getAllUserGamesFromDB(id);
  } catch (e) {
    console.error(e);
    return [];
  }
}
