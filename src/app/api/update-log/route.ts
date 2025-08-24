import { NextRequest, NextResponse } from "next/server";
import { getLastTimestampOfAction } from "@/lib/db/update-log";

export async function GET(req: NextRequest) {
  const target = req.nextUrl.searchParams.get("target");
  if (!target) {
    return NextResponse.json({ error: "Missing target" }, { status: 400 });
  }

  if (target !== "storeGamesUpdate") {
    return NextResponse.json({ error: "Invalid target" }, { status: 400 });
  }

  const log = getLastTimestampOfAction(target);
  return NextResponse.json({ log });
}
