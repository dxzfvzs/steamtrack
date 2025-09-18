"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import UserStatsOverview, { Tabs } from "@/components/user-stats/user-stats-overview";
import { FullPageLoading } from "@/components/loading/loading";
import { UserGamesProvider } from "@/contexts/user-games-context";
import ExtendedStats from "@/components/user-stats/details/extended-stats-caller";
import GameIdInput from "@/components/input/game-id-input";
import { ExtraUserInfo, getExtraUserInfo } from "@/lib/steam-api/get-extra-user-info";
import Recommendation from "@/components/recommendations/recommendation";

export default function Page() {
  const params = useParams<{ id: string }>();
  const [user, setUser] = useState<ExtraUserInfo | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [selectedCard, setSelectedCard] = useState(Tabs.USER);

  useEffect(() => {
    setLoadingUser(true);
    getExtraUserInfo(params.id)
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoadingUser(false));
  }, [params.id]);

  if (loadingUser) {
    return <FullPageLoading variant={"dark"} reason={"Resolving user id"}/>;
  }

  if (!user) {
    return <>Cannot fetch user</>;
  }

  return (
    <UserGamesProvider userId={user.steamid}>
      <UserStatsOverview user={user} selectedCard={selectedCard} setSelectedCard={setSelectedCard}/>
      <ExtendedStats user={user} selectedCard={selectedCard}/>
      <GameIdInput steamid={user.steamid}/>
    </UserGamesProvider>
  );
}
