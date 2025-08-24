"use server"

import { insertUser } from "@/lib/db/user";
import { logApiCall } from "@/api/globalApiCounter";

export interface ExtraUserInfo {
  steamid: string;
  communityvisibilitystate: number; // 1 Private, 3 Public
  profileurl: string; // full link to profile
  personaname: string; // vanity
  avatarfull: string;
  personastate: number; // 0 Offline/Private, 1 Online, 2 Busy, 3 Away, 4 Snooze, 5 looking to trade, 6 looking to play
}

interface SteamApiExtraUserInfoResponse {
  response: {
    players: ExtraUserInfo[];
  };
}

// Fetches all possible info about the user profile info from the steam server (nothing about games yet)
export const getExtraUserInfo = async (id: string): Promise<ExtraUserInfo | null> => {
  if (!id) return null;

  const key = process.env.STEAM_KEY;
  const url = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${key}&steamids=${id}`;

  const response = await fetch(url);
  logApiCall("getExtraUserInfo");
  if (!response.ok) return null;

  const data: SteamApiExtraUserInfoResponse = await response.json();

  if (!data || data.response.players.length == 0) return null;
  insertUser(data.response.players[0].steamid);
  return data.response.players[0];
}
