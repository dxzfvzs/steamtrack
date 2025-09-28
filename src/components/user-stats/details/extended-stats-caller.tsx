"use client"

import "../user-stats.css";
import ProfileStats from "@/components/user-stats/details/profile-stats";
import { Tabs } from "@/components/user-stats/user-stats-overview";
import GameStats from "@/components/user-stats/details/games";
import {
  hasAchievements,
  hasAtLeastOneAchieved,
  hasNoAchievements,
  isCompleted,
  isInProgress,
  hasNoProgress
} from "@/lib/evaluator";
import { ExtraUserInfo } from "@/lib/steam-api/get-extra-user-info";
import { useUserGamesContext } from "@/contexts/user-games-context";
import AchievementStats from "@/components/user-stats/details/achievement-stats";

export default function ExtendedStats({ selectedCard, user }: { selectedCard: Tabs, user: ExtraUserInfo }) {
  const { games } = useUserGamesContext();

  return (
    <>
      {(() => {
        switch (selectedCard) {
          case Tabs.USER:
            return <ProfileStats user={user}/>;

          case Tabs.ACHIEVEMENTS:
            return <AchievementStats data={games.filter(hasAchievements)} userid={user.steamid}/>;

          case Tabs.ALL_GAMES:
            return <GameStats data={games}/>;

          case Tabs.GAMES_WITH_ACHIEVEMENTS:
            return <GameStats data={games.filter(hasAchievements)}/>;

          case Tabs.GAMES_WITHOUT_ACHIEVEMENTS:
            return <GameStats data={games.filter(hasNoAchievements)}/>;

          case Tabs.COUNTS_TOWARD_GLOBAL:
            return <GameStats data={games.filter(hasAtLeastOneAchieved)}/>;

          case Tabs.IN_PROGRESS:
            return <GameStats data={games.filter(isInProgress)}/>;

          case Tabs.COMPLETED_GAMES:
            return <GameStats data={games.filter(isCompleted)}/>;

          case Tabs.NO_PROGRESS:
            return <GameStats data={games.filter(hasNoProgress)}/>;

          default:
            return null;
        }
      })()}
    </>
  )
}
