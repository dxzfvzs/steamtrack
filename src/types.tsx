// personal part of the game data returned from steam api when fetching all user games
export interface PersonalGameData {
  playtime_2weeks: number;
  playtime_forever: number;
}

// common part of the game data returned from steam api when fetching all user games
export interface CommonGameData {
  appid: number;
  name: string;
  img_icon_url?: string; // used for fetch like "https://store.akamai.steamstatic.com/images/storepagebackground/app/{appid}?t={url}",
  has_community_visible_stats?: boolean;
}

// whole per user game data returned from steam api when fetching all user games
export interface Game extends CommonGameData, PersonalGameData {
}

// list of achievements withing a context of a specific game and specific user
export interface Achievement {
  apiname: string;
  achieved: boolean,
  name?: string,
  description?: string,
}

export interface AchievementStats {
  total: number;
  achieved: number;
  progress: number;
  fullyLoaded: boolean;
}

export interface AchievementData {
  game: Game,
  achievementStats: AchievementStats,
}
