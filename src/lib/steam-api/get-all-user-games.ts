"use server"

import { Game } from "@/types";
import { getAllUserGamesFromDB, insertOrUpdateGames, insertOrUpdateUserGames } from "@/lib/db/games";
import { logApiCall } from "@/lib/steam-api/utils";

interface SteamAPIResponseGetAllUserGames {
  response: {
    games: Game[];
  };
}

interface SteamAPIResponseGetRecentUserGames {
  response: {
    games: Game[];
  };
}

// Get a list of all owned user games in 1 steam api query. Includes cached games from db as well.
export const getAllUserGames = async (id: string): Promise<Game[]> => {
  const key = process.env.STEAM_KEY;
  const urlOwned = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${key}&steamid=${id}&format=json&include_appinfo=true&include_played_free_games=true`;
  const urlRecent = `https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v0001/?key=${key}&steamid=${id}&format=json`;

  try {
    const responseOwned = await fetch(urlOwned);
    logApiCall("getAllUserGames");

    const responseRecent = await fetch(urlRecent);
    logApiCall("getAllRecentGames");

    const dataOwned: SteamAPIResponseGetAllUserGames = await responseOwned.json();
    const dataBorrowed: SteamAPIResponseGetRecentUserGames = await responseRecent.json();

    console.log("dataBorrowed", dataBorrowed);

    const ownedGames: Game[] = dataOwned.response.games
      .map((game: Game) => ({ ...game, borrowed: false })) || [];
    const borrowedGames: Game[] = !dataBorrowed.response.games ? [] : dataBorrowed.response.games
      .filter((game: Game) => !ownedGames.some(og => og.appid === game.appid))
      .map((game: Game) => ({ ...game, borrowed: true })) || [];

    const allGames = ownedGames.concat(borrowedGames);

    insertOrUpdateGames(allGames);
    insertOrUpdateUserGames(allGames, id)

    return getAllUserGamesFromDB(id);
  } catch (e) {
    console.error(e);
    return [];
  }
}
