import { NextRequest, NextResponse } from "next/server";
import { getLastActionLog } from "@/lib/db/update-log";

// Retrieves the last log of given target type from the db
export async function GET(req: NextRequest) {
  const target = req.nextUrl.searchParams.get("target");
  if (!target) {
    return NextResponse.json({ error: "Missing target" }, { status: 400 });
  }

  if (target !== "storeGamesUpdate") {
    return NextResponse.json({ error: "Invalid target" }, { status: 400 });
  }

  const log = getLastActionLog(target);
  return NextResponse.json({ log });
}
