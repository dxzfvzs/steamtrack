"use client";

import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { getAchievementStatsOfGames } from "@/lib/steam-api/get-achievement-stats-of-games";
import { AchievementData, Game, PartialAchievement } from "@/types";
import { getAllUserGames } from "@/lib/steam-api/get-all-user-games";

interface UserGamesContextValue {
  games: AchievementData[];
  loading: boolean;
  processed: { progress: number; total: number } | null;
  userProgress: number;
  userId: string | null;
  upsertGame?: (game: Game) => void;
}

interface UnlockedAchievementStats {
  appid: number,
  total: number,
  unlocked: PartialAchievement[]
}

const UserGamesContext = createContext<UserGamesContextValue | undefined>(undefined);

export function UserGamesProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [loading, setLoading] = useState<boolean>(true);
  const [games, setGames] = useState<AchievementData[]>([]);
  const [processed, setProcessed] = useState<{ progress: number; total: number } | null>({ progress: 0, total: 0 });
  const [userProgress, setUserProgress] = useState(0);

  /**
   * Step 1: Get all owned game ids + those cached and saved from db (1 call)
   * Step 2: fetch user achievements for these games, and display the stats to user (1 call)
   * Step 3: for each game, fetch all other info and show this loading as progress bar (2 for normal game and 3 calls for borrowed game)
   * **/

  const resetState = () => {
    setGames([]);
    setLoading(false);
  };

  // Fetch all user owned games
  useEffect(() => {
    if (!userId) return resetState();

    let achieved: UnlockedAchievementStats[] = [];

    const fetchUserGames = async () => {
      setLoading(true);
      try {
        const allGames = await getAllUserGames(userId);
        achieved = await getAchievementStatsOfGames(userId, allGames.map(g => g.appid));

        const mergedData: AchievementData[] = allGames.map(g => {
          const stats = achieved.find(a => a.appid == g.appid);
          const countAchieved: number = stats?.unlocked.length || 0;
          const countTotal: number = stats?.total || 0;
          return {
            game: g,
            achievementStats: {
              achieved: countAchieved,
              total: countTotal,
            },
          }
        });

        setGames(mergedData);
        setProcessed({ progress: allGames.length, total: allGames.length });
        setLoading(false);
      } catch {
        resetState();
      }
    };

    const fetchGameDetailsAndUpdateDb = async () => {
      setLoading(true);
      try {
        const allGames = await getAllUserGames(userId);
        achieved = await getAchievementStatsOfGames(userId, allGames.map(g => g.appid));

        const mergedData: AchievementData[] = allGames.map(g => {
          const stats = achieved.find(a => a.appid == g.appid);
          const countAchieved: number = stats?.unlocked.length || 0;
          const countTotal: number = stats?.total || 0;
          return {
            game: g,
            achievementStats: {
              achieved: countAchieved,
              total: countTotal,
            },
          }
        });

        setGames(mergedData);
        setProcessed({ progress: allGames.length, total: allGames.length });
        setLoading(false);
      } catch {
        resetState();
      }
    };

    void fetchUserGames();
    //void fetchGameDetailsAndUpdateDb();
  }, [userId]);

  // Update global achievement progress after games get loaded
  useEffect(() => {
    if (!loading && games) {
      let validGames = 0;
      let total = 0;
      games.forEach((game) => {
        if (game.achievementStats.achieved > 0) {
          validGames++;
          total += game.achievementStats.achieved > 0 ? game.achievementStats.achieved / game.achievementStats.total * 100 : 0;
        }
      });
      setUserProgress(Math.round(validGames > 0 ? total / validGames : 0));
    }
  }, [loading, games]);

  const upsertGame = async (newGame: Game) => {
    if (!userId) return;
  };

  return (
    <UserGamesContext.Provider value={{ games, loading, processed, userProgress, userId, upsertGame }}>
      {children}
    </UserGamesContext.Provider>
  );
}

export function useUserGamesContext() {
  const context = useContext(UserGamesContext);
  if (!context) {
    throw new Error("useUserGamesContext must be used within a UserGamesProvider");
  }
  return context;
}
