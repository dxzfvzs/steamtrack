"use server"

import { Achievement } from "@/types";
import { insertOrUpdateAchievements, syncUserAchievements } from "@/lib/db/achievements";
import { logApiCall } from "@/api/globalApiCounter";

interface SteamAPIResponse {
  success: boolean;
  playerstats: {
    achievements: Achievement[];
  };
}

export const getAchievementOfGame = async (id: string, appid: number): Promise<Achievement[]> => {
  const key = process.env.STEAM_KEY;
  const urlLang = `https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v0001/?appid=${appid}&key=${key}&steamid=${id}&l=eng`;

  try {
    const response = await fetch(urlLang);
    logApiCall("getAchievementOfGame");
    const data: SteamAPIResponse = await response.json();

    const achievements = (!data.playerstats || !data.playerstats.achievements) ? [] : data.playerstats.achievements;
    insertOrUpdateAchievements(achievements, appid);
    syncUserAchievements(achievements, appid, id);
    return achievements;
  } catch (e) {
    console.error(e);
    return [];
  }
}
