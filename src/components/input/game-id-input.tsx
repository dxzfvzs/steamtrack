"use client";

import "./id-input.css";
import GenericInput from "@/components/input/generic-input";
import { FormEvent, useEffect, useState } from "react";
import { useToast } from "@/contexts/toast-context";
import { useUserGamesContext } from "@/contexts/user-games-context";
import { fetchGameInfoAndMarkAsBorrowed } from "@/lib/steam-api/fetch-game-info";

interface GameName {
  name: string;
  appid: number
}

export default function GameIdInput({ steamid }: { steamid: string }) {
  const [inputValue, setInputValue] = useState("");
  const [games, setGames] = useState<GameName[]>([]);
  const [filtered, setFiltered] = useState<GameName[]>([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const showToast = useToast();
  const { games: assignedGames, initLoading, upsertGame } = useUserGamesContext();

  useEffect(() => {
    const fetchGames = async () => {
      if (initLoading) return;

      if (!games || games.length === 0) {
        setLoadingGames(true);
        try {
          const res = await fetch("/api/games/names");
          const data: GameName[] = await res.json();

          const appidsToRemove = new Set(assignedGames.map(ad => ad.game.appid));
          setGames(data.filter(g => !appidsToRemove.has(g.appid)));
        } catch (err) {
          console.error(err);
          showToast("Failed to fetch games", "error");
        }
      }
      setLoadingGames(false);
    };

    void fetchGames();
  }, [initLoading]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    const q = value.toLowerCase();
    setFiltered(
      games.filter((g) => g.name.toLowerCase().includes(q)).slice(0, 10)
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (filtered.length > 0) {
      void handleSuggestionClick(filtered[0].appid)
    }
  };

  const handleSuggestionClick = async (appid: number) => {
    try {
      const game = await fetchGameInfoAndMarkAsBorrowed(appid, steamid);
      if (game) {
        showToast(`Inserted borrowed game ${game.name}`, "success");
        setGames(prev => prev.filter(g => g.appid !== game.appid));
        setFiltered(prev => prev.filter(g => g.appid !== game.appid));
        if (upsertGame) upsertGame(game);
      } else {
        showToast("Failed to insert borrowed game", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to insert borrowed game", "error");
    }
  };

  return (
    <div className="relative">
      <GenericInput
        label="Anything missing? Search for it here :)"
        placeholder="Epic game name here"
        value={inputValue}
        handleSubmit={handleSubmit}
        onChange={handleInputChange}
        disabled={loadingGames}
      >
        <div className="flex flex-gap game-suggestion-box">
          {filtered.map((g) => (
            <div key={g.appid} className="clickable game-suggestion round-border"
                 onClick={() => handleSuggestionClick(g.appid)}>
              <span className="bold">{g.name}</span>
              <span className="italic opaque"> ({g.appid})</span>
            </div>
          ))}
        </div>
      </GenericInput>
    </div>
  );
}
