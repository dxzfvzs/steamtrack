"use client"
import "../table.css";

interface AchievementCellProps {
  achievements: number | undefined
}

export default function AchievementCell({ achievements }: AchievementCellProps) {
  return (
    <td>
      <span className={`boring center ${achievements == 0 ? "empty" : ""}`}>
        {achievements}
      </span>
    </td>
  )
}
