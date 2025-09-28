"use client";

import "./recommendation.css";
import { useUserGamesContext } from "@/contexts/user-games-context";
import { AchievementData, Game } from "@/types";
import { useEffect, useState } from "react";
import RecommendationBlock from "@/components/recommendations/recommendation-block";

const limit = 5;

export type GameImpact = {
  game: Game;
  impact: number;
  achievementsInImpact: number;
};

export default function Recommendation() {
  const { games, userProgress } = useUserGamesContext();
  const [validGames, setValidGames] = useState<AchievementData[]>([]);
  const [simpleImpacts, setSimpleImpacts] = useState<GameImpact[]>([]);

  useEffect(() => {
    if (!games || games.length === 0) return;
    const validGames = games.filter(
      g => g.achievementStats.achieved > 0 && g.achievementStats.achieved < g.achievementStats.total
    );

    setValidGames(validGames);
  }, [games, userProgress]);

  useEffect(() => {
    if (!validGames || validGames.length === 0) return;
    const n = validGames.length;

    const impacts: GameImpact[] = validGames
      .map(g => {
        return { game: g.game, impact: 1 / (n * g.achievementStats.total), achievementsInImpact: 1 };
      })
      .sort((a, b) => b.impact - a.impact)
      .slice(0, limit);

    setSimpleImpacts(impacts);
  }, [validGames]);

  return (
    <RecommendationBlock title={"Next most impactful single achievement"} games={simpleImpacts}/>
  );
}
