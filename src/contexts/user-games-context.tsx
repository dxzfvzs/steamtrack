"use client";

import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { getAchievementsOfGame } from "@/lib/steam-api/get-achievements-of-game";
import { Achievement, AchievementData, Game } from "@/types";
import { getAllUserGames } from "@/lib/steam-api/get-all-user-games";

interface UserGamesContextValue {
  games: AchievementData[];
  loading: boolean;
  processed: { progress: number; total: number } | null;
  userProgress: number;
  userId: string | null;
  upsertGame?: (game: Game) => void;
}

const UserGamesContext = createContext<UserGamesContextValue | undefined>(undefined);

export function UserGamesProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [loading, setLoading] = useState<boolean>(true);
  const [games, setGames] = useState<AchievementData[]>([]);
  const [processed, setProcessed] = useState<{ progress: number; total: number } | null>({ progress: 0, total: 0 });
  const [userProgress, setUserProgress] = useState(0);

  const resetState = () => {
    setGames([]);
    setLoading(false);
  };

  // Fetch all user games
  useEffect(() => {
    if (!userId) {
      resetState();
      return;
    }

    const fetchUserGames = async () => {
      setLoading(true);
      try {
        const allGameData = await getAllUserGames(userId);
        const limitEnv = process.env.NEXT_PUBLIC_BATCH_API_CALLS_LIMIT;
        const limit = limitEnv ? Number(limitEnv) : -1;
        const data = limit === -1 ? allGameData : allGameData.slice(0, limit);

        setGames(data);
      } catch {
        resetState();
      }
    };

    void fetchUserGames();
  }, [userId]);

  // Update global achievement progress after games get loaded
  useEffect(() => {
    if (!loading && games) {
      let validGames = 0;
      let total = 0;
      games.forEach((game) => {
        if (game.achievementStats.achieved > 0) {
          validGames++;
          total += game.achievementStats.progress;
        }
      });
      setUserProgress(Math.round(validGames > 0 ? total / validGames : 0));
    }
  }, [loading, games]);

  // Heavy on API calls, fetch achievement for each game.
  // Skips games with has_community_visible_stats =
  // Skips games with tag fully_loaded in achievements
  useEffect(() => {
    if (!userId || games.length === 0) return;

    const fetchAchievements = async () => {
      setLoading(true);

      const gamesWithStats = games.filter((g) => g.game.has_community_visible_stats);
      setProcessed({ progress: 0, total: gamesWithStats.length });

      for (const g of gamesWithStats) {
        if (g.achievementStats.fullyLoaded) {
          setProcessed((prevState) => ({
            progress: (prevState?.progress ?? 0) + 1,
            total: gamesWithStats.length,
          }));
          continue;
        }

        const achievements = await getAchievementsOfGame(userId, g.game.appid);

        const total = achievements.length;
        const achieved = achievements.filter((a) => a.achieved).length;
        const progress = total > 0 ? (achieved / total) * 100 : 0;

        setGames((prevGames) => {
          const idx = prevGames.findIndex((game) => game.game.appid === g.game.appid);
          if (idx === -1) return prevGames;

          const updatedGame = {
            ...prevGames[idx],
            achievementStats: { total, achieved, progress, fullyLoaded: true },
            achievements,
          };

          const newGames = [...prevGames];
          newGames[idx] = updatedGame;
          return newGames;
        });

        setProcessed((prevState) => ({
          progress: (prevState?.progress ?? 0) + 1,
          total: gamesWithStats.length,
        }));
      }

      setProcessed(null);
      setLoading(false);
    };

    void fetchAchievements();
  }, [userId, games.length]);

  const upsertGame = async (newGame: Game) => {
    if (!userId) return;

    let achievements: Achievement[] = [];
    let achievementStats = { total: 0, achieved: 0, progress: 0, fullyLoaded: true };

    try {
      achievements = await getAchievementsOfGame(userId, newGame.appid);
      const total = achievements.length;
      const achieved = achievements.filter(a => a.achieved).length;
      const progress = total > 0 ? (achieved / total) * 100 : 0;
      achievementStats = { total, achieved, progress, fullyLoaded: true };
    } catch (err) {
      console.error("Failed to fetch achievements for new game", err);
    }

    const achievementData: AchievementData = {
      game: newGame,
      achievementStats,
    };

    setGames(prevGames => {
      const idx = prevGames.findIndex(g => g.game.appid === newGame.appid);
      if (idx === -1) return [...prevGames, achievementData];
      const updated = [...prevGames];
      updated[idx] = achievementData;
      return updated;
    });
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
