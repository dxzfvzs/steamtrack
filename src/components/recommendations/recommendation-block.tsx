"use client";

import { GameImpact } from "@/components/recommendations/recommendation";
import FallbackImage from "@/components/imageWithFallback/image";

interface Props {
  games: GameImpact[];
  title: string;
}

export default function RecommendationBlock({ games, title }: Props) {
  const url = (id: number) => `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`

  return (
    <div className="generic-stats">
      <div className="round-border recommendation-section">
        <div className="next-game-suggestion-headline ">{title}</div>

        <div className="recommendation-box">
          {games.map((item, index) => (
            <div key={index} className="recommendation round-border">
              <FallbackImage
                src={url(item.game.appid)}
                alt={item.game.name}
                height={460}
                width={215}
                className="recommendation-image round-border"
                fallbackSrc="fallback.jpg"
              />
              <div className="recommendation-stats">
                <div className="flex flex-gap">
                  <div className="recommendation-percent recommendation-percent-current round-border">
                    Progress: <span className="bold">{item.unlocked}/{item.total}</span>
                  </div>
                  <div className="recommendation-percent recommendation-percent-good round-border">
                    Next: <span className="bold">{(item.impact.single * 100).toFixed(2)}% </span>
                  </div>
                  <div className="recommendation-percent round-border ">
                    Super easy: <span className="bold">{(item.impact.superEasy * 100).toFixed(2)}%</span>
                  </div>
                  <div className="recommendation-percent round-border">
                    Easy: <span className="bold">{(item.impact.easy * 100).toFixed(2)}%</span>
                  </div>
                  <div className="recommendation-percent round-border">
                   Full complete: <span className="bold">{(item.impact.allRemaining * 100).toFixed(2)}% </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
