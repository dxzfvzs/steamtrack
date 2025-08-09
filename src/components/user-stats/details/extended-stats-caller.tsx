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
  noProgress
} from "@/evaluator";
import { ExtraUserInfo } from "@/api/extra-user-info-fetcher";
import { useUserGamesContext } from "@/contexts/user-games-context";

export default function ExtendedStats({ selectedCard, user }: { selectedCard: Tabs, user: ExtraUserInfo }) {
  const { games } = useUserGamesContext();

  return (
    <>
      {selectedCard == Tabs.USER &&
          <ProfileStats user={user}/>}

      {selectedCard == Tabs.ALL_GAMES &&
          <GameStats data={games}/>}

      {selectedCard == Tabs.GAMES_WITH_ACHIEVEMENTS &&
          <GameStats data={games.filter(game => hasAchievements(game))}/>}

      {selectedCard == Tabs.GAMES_WITHOUT_ACHIEVEMENTS &&
          <GameStats data={games.filter(game => hasNoAchievements(game))}/>}

      {selectedCard == Tabs.COUNTS_TOWARD_GLOBAL &&
          <GameStats data={games.filter(game => hasAtLeastOneAchieved(game))}/>}

      {selectedCard == Tabs.IN_PROGRESS &&
          <GameStats data={games.filter(game => isInProgress(game))}/>}

      {selectedCard == Tabs.COMPLETED_GAMES &&
          <GameStats data={games.filter(game => isCompleted(game))}/>}

      {selectedCard == Tabs.NO_PROGRESS &&
          <GameStats data={games.filter(game => noProgress(game))}/>}

      {selectedCard == Tabs.ACHIEVEMENTS &&
          <ProfileStats user={user}/>}
    </>
  )
}
