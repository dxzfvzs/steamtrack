"use client";

import { useParams } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { ExtraUserInfo, getExtraUserInfo } from "@/api/extra-user-info-fetcher";
import UserStatsOverview, { Tabs } from "@/components/user-stats/user-stats-overview";
import { FullPageLoading } from "@/components/loading/loading";
import { UserGamesProvider, useUserGamesContext } from "@/contexts/user-games-context";
import ExtendedStats from "@/components/user-stats/details/extended-stats-caller";

function UserGamesLoader({ userId, children }: { userId: string; children: ReactNode }) {
  const { setUserId } = useUserGamesContext();

  useEffect(() => {
    setUserId(userId);
  }, [userId, setUserId]);

  return <>{children}</>;
}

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
    return <FullPageLoading variant={"dark"} reason={"Resolving user id"} />;
  }

  if (!user) {
    return <>Cannot fetch user</>;
  }

  return (
    <UserGamesProvider>
      <UserGamesLoader userId={user.steamid}>
        <UserStatsOverview user={user} selectedCard={selectedCard} setSelectedCard={setSelectedCard} />
        <ExtendedStats user={user} selectedCard={selectedCard} />
      </UserGamesLoader>
    </UserGamesProvider>
  );
}
