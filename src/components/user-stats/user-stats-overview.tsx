"use client";

import "./user-stats.css";
import ClickableStatCard from "@/components/user-stats/statcards/clickableStatCard";
import ProgressStatCard from "@/components/user-stats/statcards/progressStatCard";
import { hasAchievements, hasAtLeastOneAchieved, isCompleted, isInProgress, hasNoProgress } from "@/lib/evaluator";
import { ExtraUserInfo } from "@/lib/steam-api/get-extra-user-info";
import { ProgressBar } from "@/components/loading/loading";
import { useUserGamesContext } from "@/contexts/user-games-context";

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
  user: ExtraUserInfo,
  selectedCard: Tabs,
  setSelectedCard: (selectedCard: Tabs) => void;
}

export default function UserStatsOverview({ user, selectedCard, setSelectedCard }: Props) {
  const { games, initLoading, extrasLoading, processed, userProgress } = useUserGamesContext();
  const { steamid, personaname } = user;

  return (
    <>
      {extrasLoading && processed && <ProgressBar processed={processed.progress} total={processed.total}/>}

      <div className="stat-summary-container">
        <ProgressStatCard progress={userProgress} loading={initLoading}/>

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
          isLoading={initLoading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(hasAchievements).length}
        />

        <ClickableStatCard
          hint="Counts towards global"
          cardType={Tabs.COUNTS_TOWARD_GLOBAL}
          isLoading={initLoading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(hasAtLeastOneAchieved).length}
        />

        <ClickableStatCard
          hint="No progress: "
          cardType={Tabs.NO_PROGRESS}
          isLoading={initLoading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(hasNoProgress).length}
        />

        <ClickableStatCard
          hint="In Progress: "
          cardType={Tabs.IN_PROGRESS}
          isLoading={initLoading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(isInProgress).length}
        />

        <ClickableStatCard
          hint="100%"
          cardType={Tabs.COMPLETED_GAMES}
          isLoading={initLoading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.filter(isCompleted).length}
        />

        <ClickableStatCard
          hint="Achievements: "
          cardType={Tabs.ACHIEVEMENTS}
          isLoading={initLoading}
          cardUseState={{ selectedCard, setSelectedCard }}
          value={games.reduce((acc, data) => acc + data.achievementStats.achieved, 0)}
        />
      </div>
    </>
  );
}
