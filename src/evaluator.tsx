import { AchievementData } from "@/types";

// Takes AchievementData and returns true if the game has any achievements at all
export const hasAchievements = (data: AchievementData): boolean => {
  return data.achievementStats.total > 0;
};

// Takes AchievementData and returns true if the game has absolutely no achievements
export const hasNoAchievements = (data: AchievementData): boolean => {
  return data.achievementStats.total == 0;
};

// Takes AchievementData and returns true if the user unlocked anything = whether it counts to global average
export const hasAtLeastOneAchieved = (data: AchievementData): boolean => {
  return data.achievementStats.achieved > 0;
};

// Takes AchievementData and returns true if the game has achievements but user gained 0 of them
export const noProgress = (data: AchievementData): boolean => {
  return hasAchievements(data) && data.achievementStats.achieved == 0;
};

// Takes AchievementData and returns true if the game has achievements and user completed all of them
export const isCompleted = (data: AchievementData): boolean => {
  return hasAchievements(data) && data.achievementStats.achieved == data.achievementStats.total;
};

// Takes AchievementData and returns true if the game has achievements and user completed some of them but not all of them
export const isInProgress = (data: AchievementData): boolean => {
  return hasAchievements(data) && data.achievementStats.achieved > 0 && (data.achievementStats.achieved < data.achievementStats.total);
};

// Approximates whether given string can possibly be in the steam id format
export const isSteamId = (id: string) => {
  return id.length == 17 && /^[0-9]+$/.test(id);
}

export const STALENESS = 60 * 60 * 24 * 30 * 2; // staleness limit of two months

export const shouldFetchGameAchievements = (gameLastUpdated: number) => {
  const now = Math.floor(Date.now() / 1000);
  return now - gameLastUpdated > STALENESS;
}

export const shouldFetchUserAchievements = (userGame: {
  last_updated_stats: number,
  last_updated_achievements: number
}) => {
  const now = Math.floor(Date.now() / 1000);
  const staleLimitAgo = now - STALENESS;

  return (
    userGame.last_updated_achievements < staleLimitAgo ||
    userGame.last_updated_achievements < userGame.last_updated_stats
  );
}