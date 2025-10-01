"use client";

import "./recommendation.css";
import { useUserGamesContext } from "@/contexts/user-games-context";
import { AchievementData, Game } from "@/types";
import { useEffect, useState } from "react";
import RecommendationBlock from "@/components/recommendations/recommendation-block";
import { hasNoProgress, isCompleted, isInProgress } from "@/lib/evaluator";

const limit = 5;
const easyThreshold = 70;
const superEasyThreshold = 85;

export type GameImpact = {
  game: Game;
  total: number;             // total achievements in the game
  unlocked: number;          // already unlocked achievements
  impact: {
    single: number;          // impact of 1 achievement
    allRemaining: number;    // impact of all remaining achievements
    easy?: number;           // impact of achievements <= easyThreshold
    superEasy?: number;      // impact of achievements <= superEasyThreshold
  };
  achievementsInImpact: {
    single: number;
    allRemaining: number;
    easy?: number;
    superEasy?: number;
  };
};

export default function Recommendation() {
  const { games, userProgress } = useUserGamesContext();

  const [inProgress, setInProgress] = useState<AchievementData[]>([]);
  const [noProgress, setNoProgress] = useState<AchievementData[]>([]);
  const [countsTowardsGlobal, setCountsTowardsGlobal] = useState<number>(0);

  const [simple, setSimple] = useState<GameImpact[]>([]);
  const [simpleUnstarted, setSimpleUnstarted] = useState<GameImpact[]>([]);

  useEffect(() => {
    setInProgress(games.filter(g => isInProgress(g)));
    setNoProgress(games.filter(g => hasNoProgress(g)));
    setCountsTowardsGlobal(games.filter(g => isInProgress(g) || isCompleted(g)).length)
  }, [games, userProgress]);

  // for started games
  useEffect(() => {
    const impacts: GameImpact[] = inProgress.map(g => {
      const total = g.achievementStats.total;
      const unlocked = g.achievementStats.achieved;
      const remaining = total - unlocked;
      const gameAvg = unlocked / total;

      return {
        game: g.game,
        total,
        unlocked,
        impact: {
          single: (((userProgress / 100) * countsTowardsGlobal - gameAvg + ((unlocked + 1) / total)) / countsTowardsGlobal) - (userProgress / 100),
          allRemaining: (((userProgress / 100) * countsTowardsGlobal - gameAvg + (1)) / countsTowardsGlobal) - (userProgress / 100),
          easy: 0,
          superEasy: 0,
        },
        achievementsInImpact: {
          single: 1,
          allRemaining: remaining,
          easy: 0,
          superEasy: 0,
        },
      };
    })

    setSimple(impacts);
  }, [inProgress]);

  // for unstarted games
  useEffect(() => {
    const impacts: GameImpact[] = noProgress.map(g => {
      const total = g.achievementStats.total;
      const unlocked = 0;

      return {
        game: g.game,
        total,
        unlocked,
        impact: {
          single: ((userProgress / 100) * countsTowardsGlobal + ((unlocked + 1) / total)) / (countsTowardsGlobal + 1) - (userProgress / 100),
          allRemaining: ((userProgress / 100) * countsTowardsGlobal + (1)) / (countsTowardsGlobal + 1) - (userProgress / 100),
          easy: 0,
          superEasy: 0,
        },
        achievementsInImpact: {
          single: 1,
          allRemaining: total,
          easy: 0,
          superEasy: 0,
        },
      };
    })

    setSimpleUnstarted(impacts);
  }, [noProgress, inProgress]);

  return (
    <>
      <RecommendationBlock title={"Next most impactful single achievement"}
                           games={simple.sort((a, b) => b.impact.single - a.impact.single).slice(0, limit)}/>
      <RecommendationBlock title={"Next most impactful fully completed game"}
                           games={simple.sort((a, b) => b.impact.allRemaining - a.impact.allRemaining).slice(0, limit)}/>
      <RecommendationBlock title={"Next most positively impactful single achievement of unstarted games"}
                           games={simpleUnstarted.sort((a, b) => b.impact.single - a.impact.single).slice(0, limit)}/>
    </>
  );
}
