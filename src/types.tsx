// personal part of the game data returned from steam api when fetching all user games
export interface PersonalGameData {
  playtime_2weeks: number;
  playtime_forever: number;
  borrowed: boolean;
}

// common part of the game data returned from steam api when fetching all user games
export interface CommonGameData {
  appid: number;
  name: string;
  img_icon_url?: string; // used for fetch like "https://store.akamai.steamstatic.com/images/storepagebackground/app/{appid}?t={url}",
  last_updated_achievements?: number;
}

// whole per user game data returned from steam api when fetching all user games
export interface Game extends CommonGameData, PersonalGameData {
}

export interface AchievementUnlocks extends Achievement {
  unlocked: boolean;
}

export interface Achievement extends PartialAchievement, AchievementCompletion {
  key: string;
}

export interface PartialAchievement {
  name: string;
  description: string,
  hidden: boolean,
  icon: string
}

export interface AchievementCompletion {
  name: string;
  player_percent_unlocked: string;
}

export interface AchievementStats {
  total: number;
  achieved: number;
}

export interface AchievementData {
  game: Game,
  achievementStats: AchievementStats,
}
