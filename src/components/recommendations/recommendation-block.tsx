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
        <div className="next-game-suggestion-headline round-border interesting">{title}</div>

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
                <div className="recommendation-name">
                  <span>{item.game.name}</span>
                </div>
                <div className="recommendation-percent round-border">{item.impact >= 0 ? "+" : ""}<span
                  className="bold">{(item.impact * 100).toFixed(2)}% </span>for 1
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
