"use server"

import { Achievement } from "@/types";
import { updateAchievements, syncUserAchievements } from "@/lib/db/achievements";
import { logApiCall } from "@/lib/steam-api/utils";


/**
 * Goal is to fetch as much info as possible in as little queries as possible.
 * For games, we need total number of achievements.
 *
 * Each achievement should ideally have the following, sorted by loose preference:
 * - unlock flag and or unlock time
 * - name
 * - key
 * - global % progress
 * - hidden
 * - description
 * - icon
 *
 * There is a number of APIs that are capable of fetching some or all achievements of a given game or games:
 *
 * API 1 - Cannot use reliably as it falsely claims long unplayed / not owned games have no stats at all
 * https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v0001/?appid=${appid}&key=${key}&steamid=${id}&l=eng
 * - each game needs separate fetch
 * - description is somehow missing on all entries of this game, as if broken or outdated
 *      {
 *         "apiname": "173", // key
 *         "achieved": 1,
 *         "unlocktime": 1635771848,
 *         "name": "Begotten Baby",
 *         "description": ""
 *       },
 *
 *
 * API 2 - Bonus is shared fetch for multiple games. Only returns achieved ones, the unachieved must be fetched somehow else.
 * https://api.steampowered.com/IPlayerService/GetTopAchievementsForGames/v1/?key=${key}&steamid=${id}&max_achievements=100000&appids[0]=${0}&appids[1]=${1}&appids[2]=${2}
 * - multiple games can share a single fetch
 * - lacks key
 * - only fetches achieved ones
 *       {
 *             "statid": 6, // not a key, no key here
 *             "bit": 14,
 *             "name": "Begotten Baby",
 *             "desc": "Unlocked a new co-player baby.",
 *             "icon": "8c2aec50c45fb4d0ea198c38778c45afbd998f17.jpg",
 *             "icon_gray": "fc5c40f3429120652211c9e95570752ba5810f22.jpg",
 *             "hidden": true,
 *             "player_percent_unlocked": "35.2"
 *           },
 *
 * API 3 - No description. No global nor personal unlock statistics.
 * https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key=${key}&appid=${id}
 * - each game needs separate fetch
 * - has name, key, hidden, icon, but lacks global percent (and description for hidden achievements. public ones have it).
 *        {
 *           "name": "173",
 *           "defaultvalue": 0,
 *           "displayName": "Begotten Baby",
 *           "hidden": 1,
 *           "icon": "https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/250900/8c2aec50c45fb4d0ea198c38778c45afbd998f17.jpg",
 *           "icongray": "https://steamcdn-a.akamaihd.net/steamcommunity/public/images/apps/250900/fc5c40f3429120652211c9e95570752ba5810f22.jpg"
 *         },
 *
 * API 4 - Low content
 * https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/?gameid=${id}&format=json&l=eng
 * - each game needs separate fetch
 * - only has key and global percent
 *      {
 *         "name": "173",
 *         "percent": "35.2"
 *       },
 *
 *
 * API 5
 * https://api.steampowered.com/ISteamUserStats/GetUserStatsForGame/v0002/?appid=${id}&key=${key}&steamid=${id}&l=eng
 * - only name and achieved flag
 * - lies about no achievements unlocked for ancient games
 *       {
 *         "name": "1",
 *         "achieved": 1
 *       },
 *
 * ----
 *
 * Approach:
 * - ignore existence of api 1 and 5
 * - use api 3 to get key, total_achievements, hidden, display name, partial description, and icon of all achievements
 * - use api 2 to get possible additional description and user unlock
 * - use api 4 to get global unlock stats
 *
 *
 * - In theory, full fetch will cost (2x + 1) where x is number of games fetched.
 *
 * Since api 2 supports batches, it would be nice to have all achievements populated first, and then to retrieve the unlocks.
 * But that is going to look a little silly on frontend.
 *
 * ----
 *
 * Approach 2: less clean, but time and rendering effective?
 * - use api 2 first, to get total achievement counts and unlocks for the sake of stats.
 * Each unlocked achievement will get either update existing OR populate the entry with name, desc, icon, hidden flag.
 * This query has no key, so thats a bummer. Mapping through name or icon seems to be the only plausible thing.
 *
 * - use api 3 to get key of all achievements and name, desc?, icon, and hidden flag of remaining achievements.
 * - use api 4 to retrieve global unlock stats.
 *
 * Still will cost (2x + 1) where x is number of games fetched.
 *
 *
 * --- Approach 3: dynamic *
 * use api 2 first and keep it in memory
 * use apis 3 and 4 to fetch the full stats.
 * Only then pair it with data from api 2 and show to user as dynamic loading progress
 * (or show stats right away, but keep progress bar for the full search).
 *
 *
 * **/


interface SteamAPIResponse {
  success: boolean;
  playerstats: {
    achievements: Achievement[];
  };
}

export const getAchievementsOfGame = async (id: string, appid: number): Promise<Achievement[]> => {
  const key = process.env.STEAM_KEY;
  const urlLang = `https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v0001/?appid=${appid}&key=${key}&steamid=${id}&l=eng`;

  try {
    const response = await fetch(urlLang);
    logApiCall("getAchievementOfGame");
    const data: SteamAPIResponse = await response.json();

    const achievements = (!data.playerstats || !data.playerstats.achievements) ? [] : data.playerstats.achievements;
    updateAchievements(achievements, appid);
    syncUserAchievements(achievements, appid, id);
    return achievements;
  } catch (e) {
    console.error(e);
    return [];
  }
}
