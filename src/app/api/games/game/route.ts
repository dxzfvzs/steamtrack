import { NextRequest, NextResponse } from "next/server";
import { getGame } from "@/lib/db/games";

// Retrieves the last log of given target type from the db
export async function GET(req: NextRequest) {
  const appid = Number(req.nextUrl.searchParams.get("appid"));
  if (!appid) {
    return NextResponse.json({ error: "Missing target" }, { status: 400 });
  }

  const result = getGame(appid)
  return NextResponse.json({ result });
}
