"use client"

import { useEffect, useState } from "react";
import { getAllUserGames } from "@/api/all-games-fetcher";
import { getAchievementOfGame } from "@/api/achievement-fetcher";
import { AchievementData } from "@/types";

export function useUserGames(userId: string) {
  const [loading, setLoading] = useState<boolean>(true);
  const [games, setGames] = useState<AchievementData[]>([]);
  const [processed, setProcessed] = useState<{ progress: number, total: number } | null>({progress: 0, total: 0});
  const [userProgress, setUserProgress] = useState(0);

  const resetState = () => {
    setGames([]);
    setLoading(false);
  }

  // Fetch user games and initialize empty achievement data stats.
  // Should only cost 2 api calls and run once on mount/id change.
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

  // Updates global achievement progress of the user once all games data are loaded in.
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
  }, [userId]);

  // Heavy on API calls, one by one adds achievement data to the games object.
  useEffect(() => {
    if (!userId || games.length === 0) return;

    const fetchAchievements = async () => {
      setLoading(true);

      const gamesWithStats = games.filter(g => g.game.has_community_visible_stats);
      setProcessed({ progress: 0, total: gamesWithStats.length });

      for (const g of gamesWithStats) {
        const achievements = await getAchievementOfGame(userId, g.game.appid);

        const total = achievements.length;
        const achieved = achievements.filter(a => a.achieved).length;
        const progress = total > 0 ? (achieved / total) * 100 : 0;

        // Only update achievements inside that game object to avoid replacing entire array
        setGames(prevGames => {
          const idx = prevGames.findIndex(game => game.game.appid === g.game.appid);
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

        setProcessed(prevState => ({
          progress: (prevState?.progress ?? 0) + 1,
          total: gamesWithStats.length,
        }));
      }

      setProcessed(null);
      setLoading(false);
    };

    void fetchAchievements();
  }, [userId, games.length]);

  return { games, loading, processed, userProgress };
}
