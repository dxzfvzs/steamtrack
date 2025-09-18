"use client";

import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { getAchievementStatsOfGame, getAchievementStatsOfGames } from "@/lib/steam-api/get-achievement-stats-of-games";
import { AchievementData, CommonGameData, Game, PartialAchievement } from "@/types";
import { getAllUserGames } from "@/lib/steam-api/get-all-user-games";
import { fetchFullAchievementsOfGame } from "@/lib/steam-api/fetch-full-achievements-of-game";
import { sleep } from "@/lib/sleep";
import { calculateAverage, calculateGameAverage } from "@/lib/evaluator";

interface UserGamesContextValue {
  games: AchievementData[];
  initLoading: boolean;
  extrasLoading: boolean;
  processed: { progress: number; total: number } | null;
  userProgress: number;
  userId: string | null;
  upsertGame: (game: Game) => void;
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
    if (!achieved || achieved.length === 0 || (extrasLoading && processed.progress > 0)) return;
    const currentIndexRef = { current: processed.progress };

    const ensureDbUpToDate = async () => {
      setExtrasLoading(true);
      setProcessed(prev => ({ total: achieved.length, progress: prev.progress }));

      try {
        for (let i = currentIndexRef.current; i < achieved.length; i++) {
          const { appid, total, unlocked } = achieved[i];
          const res = await fetch(`/api/games/game?appid=${appid}`);
          const data: { result: CommonGameData } = await res.json();

          await fetchFullAchievementsOfGame(appid, total, userId, unlocked, data.result.last_updated_achievements);

          setProcessed(prev => {
            const nextProgress = prev.progress + 1;
            currentIndexRef.current = nextProgress;
            return { ...prev, progress: nextProgress };
          });
        }
      } catch (err) {
        console.error(`Failed to load game details. So far processed ${processed.progress}`, err);
      } finally {
        await sleep(1000);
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
        total += calculateGameAverage(game.achievementStats.achieved, game.achievementStats.total);
      }
    });
    setUserProgress(Number((calculateAverage(validGames, total)).toFixed(2)));
  }, [games]);


  const upsertGame = async (game: Game) => {
    const upsertAchieved: UnlockedAchievementStats = await getAchievementStatsOfGame(userId, game.appid);
    const upsertGame = {
      game: game,
      achievementStats: {
        achieved: upsertAchieved.unlocked.length || 0,
        total: upsertAchieved.total || 0,
      }
    }

    setAchieved(prevState => [...prevState, upsertAchieved]);
    setGames(prevState => [...prevState, upsertGame]);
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
