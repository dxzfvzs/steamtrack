import { NextResponse } from "next/server";
import { getPreviousUsers } from "@/lib/db/user";

export async function GET() {
  try {
    const achievements = await getPreviousUsers();
    return NextResponse.json(achievements);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
