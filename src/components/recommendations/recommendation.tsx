"use client";

import "./recommendation.css";
import { useUserGamesContext } from "@/contexts/user-games-context";
import { Game } from "@/types";
import { useEffect, useState } from "react";

type GameImpact = {
  game: Game;
  achievementStats: {
    achieved: number;
    total: number;
  };
  impact: number;
};


export default function Recommendation() {
  const { games, userProgress } = useUserGamesContext();
  const [impacts, setImpacts] = useState<GameImpact[]>([]);

  useEffect(() => {
    if (!games || games.length === 0) {
      setImpacts([]);
      return;
    }

    const validGames = games.filter(
      g => g.achievementStats.achieved > 0 && g.achievementStats.achieved < g.achievementStats.total
    );

    const n = validGames.length;

    const impacts: GameImpact[] = validGames
      .map(g => {
        const oneAchievementImpact = 1 / (n * g.achievementStats.total);
        return { game: g.game, achievementStats: g.achievementStats, impact: oneAchievementImpact };
      })
      .sort((a, b) => b.impact - a.impact); // biggest single-achievement impact first

    setImpacts(impacts);
  }, [games, userProgress]);

  return (
    <div className="generic-stats">
      <div className="round-border recommendation-box">

        <div className="flex-gap">
          <div className="next-game-suggestion-headline round-border interesting">Next most impactful single achievement</div>
          <div className="flex flex-gap">
            {impacts.slice(0, 10).map((item, index) => (
              <div key={index} className="recommendation round-border">
                <span className="bold">{item.game.name}</span>
                <span className="italic"> ({(item.impact * 100).toFixed(2)}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
