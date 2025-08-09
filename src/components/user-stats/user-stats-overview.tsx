"use client";

import "./user-stats.css";
import ExtendedStats from "@/components/user-stats/details/extended-stats-caller";
import ClickableStatCard from "@/components/user-stats/statcards/clickableStatCard";
import ProgressStatCard from "@/components/user-stats/statcards/progressStatCard";
import { useUserGames } from "@/hooks/useUserGames";
import { hasAchievements, hasAtLeastOneAchieved, isCompleted, isInProgress, noProgress } from "@/evaluator";
import { useState } from "react";
import { ExtraUserInfo } from "@/api/extra-user-info-fetcher";
import { ProgressBar } from "@/components/loading/loading";

export enum Tabs {
  USER,
  ALL_GAMES,
  GAMES_WITH_ACHIEVEMENTS,
  GAMES_WITHOUT_ACHIEVEMENTS,
  COUNTS_TOWARD_GLOBAL,
  NO_PROGRESS,
  IN_PROGRESS,
  COMPLETED_GAMES,
  ACHIEVEMENTS,
}

interface Props {
  user: ExtraUserInfo;
}

export default function UserStatsOverview({ user }: Props) {
  const [selectedCard, setSelectedCard] = useState(Tabs.USER);

  const { steamid, personaname } = user;
  const { games, loading, processed, userProgress } = useUserGames(steamid);

  return (
    <>
      {loading && processed && (
        <ProgressBar processed={processed.progress} total={processed.total}/>
      )}

      <div className="stat-summary-container">
        <ProgressStatCard progress={userProgress} loading={loading}/>

        <ClickableStatCard
          cardType={Tabs.USER}
          cardUseState={{ selectedCard, setSelectedCard }}
          hint={personaname ? "User: " : "SteamID: "}
          value={personaname || steamid}
        />

        <ClickableStatCard
          hint="All found games: "
          cardType={Tabs.ALL_GAMES}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.length}
        />

        <ClickableStatCard
          hint="With achievements: "
          cardType={Tabs.GAMES_WITH_ACHIEVEMENTS}
          isLoading={loading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(hasAchievements).length}
        />

        <ClickableStatCard
          hint="Counts towards global"
          cardType={Tabs.COUNTS_TOWARD_GLOBAL}
          isLoading={loading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(hasAtLeastOneAchieved).length}
        />

        <ClickableStatCard
          hint="No progress: "
          cardType={Tabs.NO_PROGRESS}
          isLoading={loading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(noProgress).length}
        />

        <ClickableStatCard
          hint="In Progress: "
          cardType={Tabs.IN_PROGRESS}
          isLoading={loading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(isInProgress).length}
        />

        <ClickableStatCard
          hint="100%"
          cardType={Tabs.COMPLETED_GAMES}
          isLoading={loading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(isCompleted).length}
        />

        <ClickableStatCard
          hint="Achievements: "
          cardType={Tabs.ACHIEVEMENTS}
          isLoading={loading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.reduce(
            (acc, data) => acc + data.achievementStats.achieved,
            0
          )}
        />
      </div>

      <ExtendedStats selectedCard={selectedCard} user={user}/>
    </>
  );
}
