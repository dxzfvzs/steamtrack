import { AchievementData } from "@/types";
import { useEffect } from "react";

const STALENESS = 60 * 60 * 24 * 30 * 2; // two months

// Checks a given timestamp against staleness limit
export const isStale = (last_updated?: number,) => {
  const now = Math.floor(Date.now() / 1000);
  return now - (last_updated || 0) > STALENESS;
}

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

export const calculateAverage = (validGames: number, total: number) => {
  return validGames > 0 ? total / validGames : 0;
}

export const calculateGameAverage = (achieved: number, total: number) => {
  return achieved > 0 ? achieved / total * 100 : 0;
}
