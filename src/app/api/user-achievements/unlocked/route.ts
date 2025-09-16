import { NextRequest, NextResponse } from "next/server";
import { fetchUnlockedUserAchievements } from "@/lib/db/achievements";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const appid = Number(url.searchParams.get("appid"));
  const userId = url.searchParams.get("userId");

  if (!appid || !userId) {
    return NextResponse.json({ error: "Missing appid or userId" }, { status: 400 });
  }

  try {
    const achievements = await fetchUnlockedUserAchievements(appid, userId);
    return NextResponse.json(achievements);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch achievements" }, { status: 500 });
  }
}
