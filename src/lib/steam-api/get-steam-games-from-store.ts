"use server"

import { logApiCall } from "@/lib/steam-api/utils";
import { insertOrUpdateGames } from "@/lib/db/games";
import { logAction } from "@/lib/db/update-log";

interface SteamAPIResponseGetAllGamesOnSteamFiltered {
  response: {
    apps: {
      appid: number;
      name: string;
    }[];
  };
}

// Bundle of fetches to get name and id of all steam games for user searching
// Used url only returns limited amount of entries, BUT it can use pagination of sorts by supplying last obtained app id...
export const getSteamGamesFromStore = async (lastFetchedId?: number) => {
  const key = process.env.STEAM_KEY;
  const fetchCount: number = Number(process.env.STEAM_STORE_FETCH_COUNT) || 10000;
  const url = `https://api.steampowered.com/IStoreService/GetAppList/v1/?key=${key}&include_games=true&include_dlc=false&include_software=false&include_videos=false&include_hardware=false&max_results=${fetchCount}`;

  let lastAppId = lastFetchedId || 0;
  let fullFetch = false;

  try {
    while (!fullFetch) {
      const response = await fetch(`${url}&last_appid=${lastAppId}`);
      logApiCall(`getAllSteamGamesFromStore processed with id (${lastAppId})`);
      console.log(response.status, response.statusText);

      const data: SteamAPIResponseGetAllGamesOnSteamFiltered = await response.json();
      if (!data || !data.response) {
        console.error("response came back empty!! gotta eep.")
        await new Promise(r => setTimeout(r, 10000));
        continue;
      }

      const games = data.response.apps.map(g => {
        return { appid: g.appid, name: g.name }
      })

      insertOrUpdateGames(games);
      lastAppId = games[games.length - 1].appid;
      fullFetch = games.length === 0 && response.status === 200;
      logAction("storeGamesUpdate", lastAppId, fullFetch);
    }
  } catch (e) {
    console.error(e);
    return;
  }
}
