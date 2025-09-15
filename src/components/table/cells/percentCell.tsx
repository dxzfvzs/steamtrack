"use client"
import "../table.css";

interface AchievementProgressCellProps {
  progress: number,
  achieved: number,
}

const getAchievementClassname = (achieved: number, progress: number) => {
  const base = "boring center";
  const empty = achieved == 0 ? "empty" : "";
  const progressGood = progress > 70 ? "progress-good-text" : (progress > 35 ? "progress-neutral-text" : "progress-bad-text");
  return `${base} ${empty || progressGood}`;
}

export default function AchievementProgressCell({ progress, achieved }: AchievementProgressCellProps) {
  return (
    <td>
      <span className={getAchievementClassname(achieved, progress)}>
          {`${Math.round(progress)}%`}
      </span>
    </td>
  )
}
