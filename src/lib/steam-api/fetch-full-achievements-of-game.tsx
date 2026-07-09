"use server"

import { AchievementUnlocks, PartialAchievement } from "@/types";
import { logApiCall } from "@/lib/steam-api/utils";
import {
  fetchAllAchievementsOfGameWithUnlocks,
  updateGameAchievements,
  updateUserAchievements
} from "@/lib/db/achievements";
import { isStale } from "@/lib/evaluator";

interface SteamAPIResponseAchievementDetails {
  game: {
    gamename: string;
    gameVersion: number;
    availableGameStats: {
      achievements: {
        name: string; // key basically
        defaultvalue: number;
        "displayName": string,
        "hidden": number, // if hidden then no description field present
        "description": string,
        "icon": string, // full link
        "icongray": string, // full link
      }[];
    }
  };
}

interface SteamAPIResponseGlobalStats {
  achievementpercentages: {
    achievements: {
      name: string;
      percent: string;
    }[];
  }
}

export const fetchFullAchievementsOfGame = async (
  appid: number, total: number | undefined, userid: string,
  achieved: PartialAchievement[], lastUpdated: number | undefined, forceUpdateWhenStale?: boolean
) => {
  const key = process.env.STEAM_KEY;
  const urlAchievementDetails = `https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key=${key}&appid=${appid}`;
  const urlGlobalStats = `https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v0002/?format=json&gameid=${appid}`;

  if (total === 0) {
    updateGameAchievements([], appid);
    updateUserAchievements([], appid, userid);
    return;
  }

  if (!isStale(lastUpdated) && !forceUpdateWhenStale) {
    const dbAchievements = await fetchAllAchievementsOfGameWithUnlocks(appid, userid);
    const achievementUnlocks: AchievementUnlocks[] = dbAchievements.map(achievement => {
      const unlocked = achieved.some(x => x.name == achievement.name);

      return {
        name: achievement.name,
        hidden: achievement.hidden,
        icon: achievement.icon,
        key: achievement.key,
        description: achievement.description,
        player_percent_unlocked: achievement.player_percent_unlocked,
        unlocked: unlocked,
      }
    });

    updateUserAchievements(achievementUnlocks, appid, userid);
    return;
  }

  try {
    const responseDetails = await fetch(urlAchievementDetails);
    logApiCall("responseDetails");
    const responseGlobalStats = await fetch(urlGlobalStats);
    logApiCall("responseGlobalStats");

    const dataDetails: SteamAPIResponseAchievementDetails = await responseDetails.json();
    const dataGlobalStats: SteamAPIResponseGlobalStats = await responseGlobalStats.json();

    const details = dataDetails.game.availableGameStats.achievements;
    const globalStats = dataGlobalStats.achievementpercentages.achievements;

    const achievementUnlocks: AchievementUnlocks[] = details.map(achievement => {
      const percent = globalStats.find(x => x.name == achievement.name)?.percent || "0,0";
      const unlocked = achieved.some(x => x.name == achievement.displayName);

      return {
        name: achievement.displayName,
        hidden: achievement.hidden === 1,
        icon: achievement.icon,
        key: achievement.name,
        description: achievement.description,
        player_percent_unlocked: percent,
        unlocked: unlocked,
      }
    });

    updateGameAchievements(achievementUnlocks, appid);
    updateUserAchievements(achievementUnlocks, appid, userid);
  } catch (e) {
    console.error(`Failed to process appid ${appid}`, e)
  }
}
