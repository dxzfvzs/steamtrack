"use server"

import { logApiCall } from "@/api/globalApiCounter";

interface SteamApiIdResponse {
  response: {
    steamid?: string;
    success: number;  // 1 = found, 42 = not found, 0 = error
    message?: string;
  };
}

const customResponse = (success: number, message: string): SteamApiIdResponse => ({
  response: { success, message },
});

// Attempts to resolve user id from given user vanity by contacting steam api.
// Success codes: 1 for ok, 42 for not found
export const getUserIdFromVanity = async (vanity: string): Promise<SteamApiIdResponse> => {
  const key = process.env.STEAM_KEY;
  const url = `https://api.steampowered.com/ISteamUser/ResolveVanityURL/v0001/?key=${key}&vanityurl=${vanity}`;

  try {
    const res = await fetch(url);
    logApiCall("getUserIdFromVanity");

    if (!res.ok) {
      return customResponse(0, `Steam API returned HTTP ${res.status}`);
    }

    const { response } = (await res.json()) as SteamApiIdResponse;

    if (response.success === 42) {
      return customResponse(42, "No match found for this vanity name.");
    }

    return { response };
  } catch (err) {
    return customResponse(0, "Network error");
  }
}