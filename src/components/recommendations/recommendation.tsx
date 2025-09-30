"use client";

import "./recommendation.css";
import { useUserGamesContext } from "@/contexts/user-games-context";
import { AchievementData, Game } from "@/types";
import { useEffect, useState } from "react";
import RecommendationBlock from "@/components/recommendations/recommendation-block";
import { hasNoProgress, isInProgress } from "@/lib/evaluator";

const limit = 200;
const easyThreshold = 70;
const superEasyThreshold = 85;

export type GameImpact = {
  game: Game;
  impact: number;
  total: number;
  unlocked: number;
  achievementsInImpact: number;
};

export default function Recommendation() {
  const { games, userProgress } = useUserGamesContext();

  const [inProgress, setInProgress] = useState<AchievementData[]>([]);
  const [noProgress, setNoProgress] = useState<AchievementData[]>([]);

  const [simple, setSimple] = useState<GameImpact[]>([]);
  const [simpleUnstarted, setSimpleUnstarted] = useState<GameImpact[]>([]);
  const [complex, setComplex] = useState<GameImpact[]>([]);
  const [complexUnstarted, setComplexUnstarted] = useState<GameImpact[]>([]);
  const [complexUnstartedSuperEasy, setComplexUnstartedSuperEasy] = useState<GameImpact[]>([]);

  useEffect(() => {
    setInProgress(games.filter(g => isInProgress(g)));
    setNoProgress(games.filter(g => hasNoProgress(g)));
  }, [games, userProgress]);

  // single achievement difference (relative to global avg)
  useEffect(() => {
    const impacts: GameImpact[] = inProgress
      .map(g => ({
        game: g.game, achievementsInImpact: 1, total: g.achievementStats.total, unlocked: g.achievementStats.achieved,
        impact: (1 / (g.achievementStats.total * inProgress.length))
      }))
      .sort((a, b) => b.impact - a.impact);

    setSimple(impacts);
  }, [inProgress]);

  // single achievement difference in unstarted games (relative to global avg)
  useEffect(() => {
    const impacts: GameImpact[] = noProgress
      .map(g => ({
        game: g.game, achievementsInImpact: 1, total: g.achievementStats.total, unlocked: g.achievementStats.achieved,
        impact: ((userProgress / 100) * inProgress.length + (1 / g.achievementStats.total)) / (inProgress.length + 1) - (userProgress / 100),
      }))
      .sort((a, b) => b.impact - a.impact);

    setSimpleUnstarted(impacts);
  }, [noProgress]);

  // biggest difference for x of the easiest achievements of already in-progress game
  useEffect(() => {
  }, [inProgress]);


  return (
    <>
      <RecommendationBlock title={"Next most impactful single achievement"}
                           games={simple.slice(0, limit)}/>
      <RecommendationBlock title={"Next most positively impactful single achievement of unstarted games"}
                           games={simpleUnstarted.slice(0, limit)}/>
    </>
  );
}
