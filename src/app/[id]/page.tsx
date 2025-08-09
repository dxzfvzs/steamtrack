"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ExtraUserInfo, getExtraUserInfo } from "@/api/extra-user-info-fetcher";
import UserStatsOverview from "@/components/user-stats/user-stats-overview";
import { FullPageLoading } from "@/components/loading/loading";

export default function Page() {
  const params = useParams<{ id: string }>();
  const [user, setUser] = useState<ExtraUserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getExtraUserInfo(params.id)
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return <FullPageLoading variant={"dark"} reason={"Resolving user id"}/>;
  }

  if (!user) {
    return <>Cannot fetch user</>
  }

  return <UserStatsOverview user={user}/>;
}
