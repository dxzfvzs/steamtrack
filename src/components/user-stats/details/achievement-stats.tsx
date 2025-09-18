"use client";

import "./detailed-stats.css";
import { AchievementData, AchievementUnlocks, Game } from "@/types";
import { useEffect, useState } from "react";
import { FullBoxLoading } from "@/components/loading/loading";
import Recommendation from "@/components/recommendations/recommendation";

export default function AchievementStats({ data, userid }: { data: AchievementData[], userid: string }) {
  return (
    <div className="section section--stats round-border flex-gap flex-col">
      <Recommendation/>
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
  achievementStats: { achieved: number; total: number },
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="all-achievements-container">
      <div className="interesting clickable" onClick={() => setOpen((o) => !o)}>
        <span>{game.name}</span>
      </div>

      <div className="summary-achievements">
        <span>{achievementStats.achieved} / {achievementStats.total} achievements</span>
        <span>{Math.round(achievementStats.achieved / achievementStats.total * 100) || 0}% completed</span>
        <span>Reflected in your global average: <span
          className="bold">{achievementStats.achieved !== 0 ? "Yes" : "No"}</span></span>
      </div>
      {open && <AchievementList game={game} userid={userid}/>}
    </div>
  );
}


function AchievementList({ game, userid }: { game: Game; userid: string }) {
  const [achievements, setAchievements] = useState<AchievementUnlocks[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/user-achievements/all?appid=${game.appid}&userId=${userid}`);
        if (!res.ok) throw new Error(`Failed: ${res.status}`);
        const data: AchievementUnlocks[] = await res.json();
        if (isMounted) setAchievements(data);
      } catch (err: any) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    void load();
    return () => {
      isMounted = false;
    };
  }, [game.appid, userid]);

  if (loading) return <FullBoxLoading/>;
  if (error) return <div className="error">{error}</div>;
  if (!achievements || achievements.length === 0)
    return <div className="no-achievements">No achievement details found.</div>;

  const achievedList = achievements
    .filter((a) => a.unlocked)
    .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
  const lockedList = achievements
    .filter((a) => !a.unlocked)
    .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));

  return (
    <div className="achievement-list">
      {achievedList.length > 0 && (
        <div className="single-achievements-container">
          {achievedList.map((a) => (
            <div key={a.key} className="achievement">
              <div className="achievement--tick achievement--tick-achieved">😊</div>
              <div className="achievement--description">
                <span className="bold">{a.name}</span>
                <span className="lighter">{a.description && `: ${a.description}`}</span>
              </div>
              <div className="achievement--percent">
                <span className="lighter">{a.player_percent_unlocked} %</span>
              </div>
            </div>
          ))}
        </div>
      )}
      {lockedList.length > 0 && (
        <div className="single-achievements-container">
          {lockedList.map((a) => (
            <div key={a.key} className="achievement achievement-locked">
              <div className="achievement--tick achievement--tick-locked">😔</div>
              <div className="achievement--description">
                <span className="bold">{a.name}</span>
                <span className="lighter">: {a.description}</span>
              </div>
              <div className="achievement--percent">
                <span className="lighter">{a.player_percent_unlocked} %</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

