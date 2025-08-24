"use server"

import { AchievementData, CommonGameData, Game } from "@/types";
import { getAllUserGamesFromDB, insertOrUpdateGames, insertOrUpdateUserGames } from "@/lib/db/games";
import { logApiCall } from "@/api/globalApiCounter";
import { logAction } from "@/lib/db/update-log";

// https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${key}&steamid=${id}&format=json&include_appinfo=true&include_played_free_games=true
interface SteamAPIResponseGetAllUserGames {
  response: {
    games: Game[];
  };
}

// https://store.steampowered.com/api/appdetails?appids=50`;
interface SteamAPIResponseGetInfoSingleGame {
  [appId: string]: {
    success: boolean;
    data: {
      name: string;
      steam_appid: number;
      achievements?: {
        total: number;
      };
      "background": string, // like "https://store.akamai.steamstatic.com/images/storepagebackground/app/730?t=1749053861",
    };
  };
}

// http://api.steampowered.com/ISteamApps/GetAppList/v0002/?format=json
interface SteamAPIResponseGetAllGamesOnSteam {
  applist: {
    apps: {
      appid: number;
      name: string;
    }[];
  };
}

// https://api.steampowered.com/IStoreService/GetAppList/v1/?key=${key}&include_games=true&include_dlc=false&include_software=false&include_videos=false&include_hardware=false
interface SteamAPIResponseGetAllGamesOnSteamFiltered {
  response: {
    apps: {
      appid: number;
      name: string;
    }[];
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

// https://store.steampowered.com/api/appdetails?appids=240
export const insertBorrowedGame = async (id: number, userId: string): Promise<CommonGameData | undefined> => {
  const url = `https://store.steampowered.com/api/appdetails?appids=${id}`;

  try {
    const response = await fetch(url);
    logApiCall(`getInfoOfGame ${id}`);
    const data: SteamAPIResponseGetInfoSingleGame = await response.json();
    const gameInfo = data[id];

    if (gameInfo?.success) {
      const data = gameInfo.data;
      const game: CommonGameData = {
        appid: data.steam_appid,
        name: data.name,
        has_community_visible_stats: (data.achievements?.total || 0) > 0,
        img_icon_url: data.background,
      }
      const userGame = {
        ...game,
        playtime_2weeks: 0,
        playtime_forever: 0,
      }

      insertOrUpdateGames([game]);
      insertOrUpdateUserGames([userGame], userId, true);

      return game;
    }
  } catch (e) {
    console.error(e);
  }
}

// Single generic fetch to get name and id of all steam games for user searching
// this url only returns limited amount of entries, BUT it can use pagination of sorts by supplying last obtained app id...
export const getSteamGamesFromStore = async (lastFetchedId?: number) => {
  const key = process.env.STEAM_KEY;
  const fetchCount: number = Number(process.env.STEAM_STORE_FETCH_COUNT) || 10000;
  const url = `https://api.steampowered.com/IStoreService/GetAppList/v1/?key=${key}&include_games=true&include_dlc=false&include_software=false&include_videos=false&include_hardware=false&max_results=${fetchCount}`;

  let lastAppId = lastFetchedId || 0;
  let fetchedGames = 0;

  try {
    while (fetchedGames % fetchCount === 0) {
      const response = await fetch(`${url}&last_appid=${lastAppId}`);
      logApiCall(`getAllSteamGamesFromStore after ${fetchedGames} processed with id (${lastAppId})`);

      const data: SteamAPIResponseGetAllGamesOnSteamFiltered = await response.json();

      if (!data || !data.response || !data.response.apps) {
        console.error("response came back empty!! gotta eep.")
        await new Promise(r => setTimeout(r, 10000));
        continue;
      }

      const games = data.response.apps.map(g => {
        return { appid: g.appid, name: g.name }
      })

      insertOrUpdateGames(games);
      lastAppId = games[games.length - 1].appid;
      fetchedGames += games.length;
      logAction("storeGamesUpdate", lastAppId, fetchedGames);
      await new Promise(r => setTimeout(r, 500));
    }
  } catch (e) {
    console.error(e);
    return;
  }
}
