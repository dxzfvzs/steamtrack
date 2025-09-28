"use client";

import { GameImpact } from "@/components/recommendations/recommendation";

interface Props {
  games: GameImpact[];
  title: string;
}

export default function RecommendationBlock({ games, title }: Props) {

  return (
    <div className="generic-stats">
      <div className="round-border recommendation-box">

        <div className="flex-gap">
          <div className="next-game-suggestion-headline round-border interesting">{title}</div>
          <div className="flex flex-gap">
            {games.map((item, index) => (
              <div key={index} className="recommendation round-border">
                <span className="bold">{item.game.name}</span>
                <span className="italic">   ({(item.impact * 100).toFixed(2)}% for {item.achievementsInImpact} achievement{item.achievementsInImpact > 1 ? "s " : " "}
                  ({item.unlocked}/{item.total}))
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
