"use server"

import { CommonGameData, Game } from "@/types";
import { insertOrUpdateGames, insertOrUpdateUserGames } from "@/lib/db/games";
import { logApiCall } from "@/lib/steam-api/utils";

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

// Fetches app details of given app and inserts it as borrowed app into db for given user
export const fetchAndSaveAsBorrowed = async (id: number, userId: string): Promise<Game | undefined> => {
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

      // TODO: research API for being able to fetch play times.
      // Partially working option on caching this can be from recently played games query, but that only affects games played in last 2 weeks.
      // https://partner.steam-api.com/IPlayerService/GetSingleGamePlaytime/v1/?key=${key}&steamid=${id}&appid=${appid}
      // http://api.steampowered.com/ISteamUserStats/GetUserStatsForGame/v2/?appid=${appid}&key=${key}&steamid=${id}
      const userGame = {
        ...game,
        playtime_2weeks: 0,
        playtime_forever: 0,
      }

      insertOrUpdateGames([game]);
      insertOrUpdateUserGames([userGame], userId, true);

      return userGame;
    }
  } catch (e) {
    console.error(e);
  }
}
