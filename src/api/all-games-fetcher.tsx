"use server"

import { AchievementData } from "@/types";
import { insertOrUpdateGames } from "@/lib/db/games";

export interface SteamGame {
  appid: number;
  name: string;
  playtime_2weeks: number;
  playtime_forever: number;
  img_icon_url: string;
  has_community_visible_stats: boolean;
}

interface SteamAPIResponse {
  response: {
    games: SteamGame[];
  };
}

const initAchievementStats = (visibleStats: boolean) => ({
  total: 0, achieved: 0, progress: 0, fullyLoaded: !visibleStats
});

// Get a list of all user games and all easily detectable borrowed games within two steam api queries.
// Info about games is very limited from this query though.
// Result object Games are also decorated with custom borrowed tag to distinguish them.
export const getAllUserGames = async (id: string): Promise<AchievementData[]> => {
  const key = process.env.STEAM_KEY;
  const urlOwned = `https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/?key=${key}&steamid=${id}&format=json&include_appinfo=true&include_played_free_games=true`;
  const urlRecent = `https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v0001/?key=${key}&steamid=${id}`;

  try {
    const responseOwned = await fetch(urlOwned);
    const responseRecent = await fetch(urlRecent);

    const dataOwned: SteamAPIResponse = await responseOwned.json();
    const dataRecent: SteamAPIResponse = await responseRecent.json();

    const ownedGames = dataOwned.response.games || [];
    const recentGames = dataRecent.response.games || [];
    const borrowedGames = recentGames.filter((game) => ownedGames.every(owned => owned.appid !== game.appid));

    const ownedGamesDecorated: AchievementData[] = ownedGames.map(game => ({
      game: { ...game, borrowed: false },
      achievementStats: initAchievementStats(game.has_community_visible_stats),
      achievements: []
    }));

    // for some reason the recent ones do not have the has_community_visible_stats ever, even when they should have them visible,
    // and its used later to know whether to attempt achievement fetching or not. Better false positive than false negative.
    const borrowedGamesDecorated: AchievementData[] = borrowedGames.map(game => ({
      game: { ...game, borrowed: true },
      has_community_visible_stats: true,
      achievementStats: initAchievementStats(true),
      achievements: []
    }));

    console.log('Number of games to insert:', ownedGames.length);
    console.log('Number of games to insert:', borrowedGames.length);

    insertOrUpdateGames(ownedGames);
    insertOrUpdateGames(borrowedGames, false);

    return ownedGamesDecorated.concat(borrowedGamesDecorated);
  } catch (e) {
    console.error(e);
    return [];
  }
}
