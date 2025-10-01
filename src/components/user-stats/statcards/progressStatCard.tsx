import "../user-stats.css";
import { Loading } from "@/components/loading/loading";

export default function ProgressStatCard({ progress, loading }: { progress: number, loading: boolean }) {
  const progressTier = loading ? "neutral" : (progress <= 35 ? "bad" : (progress >= 70 ? "good" : "neutral"));

  return (
    <div className={`statbox statbox-static progress-${progressTier}`}>
      <span className="stat-summary--main-text">
        {loading ? <Loading/> : <span className="stat-summary--main-text">{progress.toFixed(2)}%</span>}
      </span>
    </div>
  );
}
