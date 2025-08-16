"use client";

import "./detailed-stats.css";
import { Achievement, AchievementData, Game } from "@/types";
import { useState } from "react";
import { FullBoxLoading } from "@/components/loading/loading";

export default function AchievementStats({ data, userid }: { data: AchievementData[], userid: string }) {
  return (
    <div className="section section--stats round-border">
      <div className="achievement-stats">
        {data.map(({ game, achievementStats }) => (
          <AchievementContainer
            key={game.appid}
            game={game}
            userid={userid}
            achievementStats={achievementStats}
          />
        ))}
      </div>
    </div>
  );
}

function AchievementContainer({ game, userid, achievementStats }: {
  game: Game,
  userid: string,
  achievementStats: { achieved: number; total: number; progress: number },
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="all-achievements-container">
      <div className="interesting clickable" onClick={() => setOpen((o) => !o)}>
        <span>{game.name}</span>
      </div>

      <div className="summary-achievements">
        <span>{achievementStats.achieved} / {achievementStats.total} achievements</span>
        <span>{achievementStats.progress}% completed</span>
        <span>Reflected in your global average: <span
          className="bold">{achievementStats.achieved !== 0 ? "Yes" : "No"}</span></span>
      </div>
      {open && <AchievementList game={game} userid={userid}/>}
    </div>
  );
}

function AchievementList({ game, userid }: { game: Game; userid: string }) {
  const [achievements, setAchievements] = useState<Achievement[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const loadAchievements = async () => {
    if (loaded) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/user-achievements?appid=${game.appid}&userId=${userid}`
      );
      const data = await res.json();
      setAchievements(data);
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  useState(() => {
    void loadAchievements();
  });

  if (loading) return <FullBoxLoading/>;
  if (!achievements || achievements.length === 0)
    return <div className="p-2 text-sm">No achievements found.</div>;

  const achievedList = achievements
    .filter((a) => a.achieved)
    .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
  const lockedList = achievements
    .filter((a) => !a.achieved)
    .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));

  return (
    <div className="achievement-list">
      {achievedList.length > 0 && (
        <div className="single-achievements-container">
          {achievedList.map((achievement) => (
            <div key={achievement.apiname} className="achievement">
              <div className="achievement--tick achievement--tick-achieved">
                <span>😊</span>
              </div>
              <div className="achievement--description">
                <span className="bold">{achievement.name}</span>
                <span className="lighter">: {achievement.description}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {lockedList.length > 0 && (
        <div className="single-achievements-container">
          {lockedList.map((achievement) => (
            <div key={achievement.apiname} className="achievement achievement-locked">
              <div className="achievement--tick achievement--tick-locked">
                <span>😔</span>
              </div>
              <div className="achievement--description">
                <span className="bold">{achievement.name}</span>
                <span className="lighter">: {achievement.description}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
