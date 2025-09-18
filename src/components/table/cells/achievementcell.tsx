"use client"
import "../table.css";

interface AchievementCellProps {
  achievements: number | undefined,
  className?: string,
}

export default function AchievementCell({ achievements, className }: AchievementCellProps) {
  return (
    <td className={className}>
      <span className={`boring center ${achievements == 0 ? "empty" : ""}`}>
        {achievements}
      </span>
    </td>
  )
}
