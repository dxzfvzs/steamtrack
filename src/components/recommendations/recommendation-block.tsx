"use client";

import { GameImpact } from "@/components/recommendations/recommendation";
import Image from "next/image";

interface Props {
  games: GameImpact[];
  title: string;
}

export default function RecommendationBlock({ games, title }: Props) {

  return (
    <div className="generic-stats">
      <div className="round-border recommendation-section">
        <div className="next-game-suggestion-headline round-border interesting">{title}</div>

        <div className="recommendation-box">
          {games.map((item, index) => (
            <div key={index} className="recommendation round-border">
              <div className="bold">{item.game.name}</div>
              <Image
                src={`https://store.akamai.steamstatic.com/images/storepagebackground/app/${item.game.appid}?t=${item.game.img_icon_url}`}
                alt={item.game.name}
                width={100} height={100}/>
              <div className="">{item.game.img_icon_url}</div>
              <div className="italic"> ({(item.impact * 100).toFixed(2)}%
                for {item.achievementsInImpact} achievement{item.achievementsInImpact > 1 ? "s " : " "}
                ({item.unlocked}/{item.total}))
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
