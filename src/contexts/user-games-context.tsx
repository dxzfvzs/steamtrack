"use client";

import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { getAchievementStatsOfGames } from "@/lib/steam-api/get-achievement-stats-of-games";
import { AchievementData, CommonGameData, Game, PartialAchievement } from "@/types";
import { getAllUserGames } from "@/lib/steam-api/get-all-user-games";
import { fetchFullAchievementsOfGame } from "@/lib/steam-api/fetch-full-achievements-of-game";
import { isStale } from "@/lib/evaluator";

interface UserGamesContextValue {
  games: AchievementData[];
  initLoading: boolean;
  extrasLoading: boolean;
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
  const [initLoading, setInitLoading] = useState<boolean>(true);
  const [extrasLoading, setExtrasLoading] = useState<boolean>(true);
  const [games, setGames] = useState<AchievementData[]>([]);
  const [achieved, setAchieved] = useState<UnlockedAchievementStats[]>([]);
  const [userProgress, setUserProgress] = useState(0);

  const [processed, setProcessed] = useState<{ progress: number; total: number }>({ progress: 0, total: 0 });
  const limit = Number(process.env.NEXT_PUBLIC_BATCH_API_CALLS_LIMIT) || -1;

  // Fetch all user owned games
  useEffect(() => {
    if (!userId) return;

    const fetchUserGames = async () => {
      setInitLoading(true);
      try {
        const allGames = await getAllUserGames(userId);
        const achieved: UnlockedAchievementStats[] = await getAchievementStatsOfGames(userId, allGames.map(g => g.appid));

        const mergedData: AchievementData[] = allGames.map(g => {
          const stats = achieved.find(a => a.appid == g.appid);
          return {
            game: g,
            achievementStats: {
              achieved: stats?.unlocked.length || 0,
              total: stats?.total || 0,
            },
          }
        });

        if (limit != -1) {
          setGames(mergedData.slice(1, limit));
          setAchieved(achieved.slice(1, limit));
          return;
        }

        setGames(mergedData);
        setAchieved(achieved);
      } catch {
        console.error("Failed initial fetch of user games and achieved stuff");
      } finally {
        setInitLoading(false);
      }
    };

    void fetchUserGames();
  }, [userId]);

  // Once all first fetching is done, fetch achievements and save them to db
  useEffect(() => {
    if (!achieved || achieved.length == 0) return;

    const ensureDbUpToDate = async () => {
      setExtrasLoading(true);
      setProcessed({ progress: 0, total: achieved.length });
      try {
        for (const { appid, total, unlocked } of achieved) {
          const res = await fetch(`/api/games/game?appid=${appid}`);
          const data: { result: CommonGameData } = await res.json();

          if (isStale(data.result.last_updated_achievements)) {
            await fetchFullAchievementsOfGame(appid, total, userId, unlocked)
          }

          setProcessed(prev => ({
            ...prev, progress: prev.progress + 1,
          }))
        }
      } catch {
        console.error(`Failed to load game details. So far processed ${processed}`);
      } finally {
        setExtrasLoading(false);
      }
    };

    void ensureDbUpToDate();
  }, [achieved]);

  // Update percentage once games change
  useEffect(() => {
    if (!games || games.length == 0) setUserProgress(0);

    let validGames = 0;
    let total = 0;
    games.forEach((game) => {
      if (game.achievementStats.achieved > 0) {
        validGames++;
        total += game.achievementStats.achieved > 0 ? game.achievementStats.achieved / game.achievementStats.total * 100 : 0;
      }
    });
    setUserProgress(Math.round(validGames > 0 ? total / validGames : 0));
  }, [games]);


  const upsertGame = async (newGame: Game) => {
    if (!userId) return;
  };

  return (
    <UserGamesContext.Provider
      value={{ games, initLoading, extrasLoading, processed, userProgress, userId, upsertGame }}>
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
