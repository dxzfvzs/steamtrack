"use client"

import "./detailed-stats.css";
import { Achievement, AchievementData, Game } from "@/types";

export default function AchievementStats({ data }: { data: AchievementData[] }) {
  return (
    <div className="section section--stats round-border ">
      <div className="achievement-stats">
        {data.map(({ achievements, game }, index) => (
          <AchievementList achievements={achievements} game={game} index={index} key={index}/>
        ))}
      </div>
    </div>
  )
}

interface AchievementListProps {
  achievements: Achievement[];
  game: Game;
  index: number;
}

function AchievementList({ achievements, game, index }: AchievementListProps) {
  if (achievements.length == 0) return <></>;

  const achievedList = achievements
    .filter(a => a.achieved)
    .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));

  const lockedList = achievements
    .filter(a => !a.achieved)
    .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));

  return (
    <div key={index} className="all-achievements-container">
      <div className="interesting">{game.name}</div>

      <div className="single-achievements-container">
        {achievedList.map((achievement, index) => (
          <div key={index} className="achievement">
            <div className="achievement--tick achievement--tick-achieved"><span>😊</span></div>
            <div className="achievement--description">
              <span className="bold">{achievement.name}</span>
              <span className="lighter">: {achievement.description}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="single-achievements-container">
        {lockedList.map((achievement, index) => (
          <div key={index} className="achievement achievement-locked">
            <div className="achievement--tick achievement--tick-locked"><span>😔</span></div>

            <div className="achievement--description">
              <span className="bold">{achievement.name}</span>
              <span className="lighter">: {achievement.description}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}