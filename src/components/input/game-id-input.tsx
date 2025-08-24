"use client";

import "./id-input.css";
import GenericInput from "@/components/input/generic-input";
import { FormEvent, useEffect, useState } from "react";
import { useToast } from "@/contexts/toast-context";
import { insertBorrowedGame } from "@/api/games-fetcher";

interface GameName {
  name: string;
  appid: number
}

export default function GameIdInput({ steamid }: { steamid: string }) {
  const [inputValue, setInputValue] = useState("");
  const [games, setGames] = useState<GameName[]>([]);
  const [filtered, setFiltered] = useState<GameName[]>([]);
  const [loadingGames, setLoadingGames] = useState(false);
  const showToast = useToast();

  useEffect(() => {
    const fetchGames = async () => {
      if (!games.length && !loadingGames) {
        setLoadingGames(true);
        try {
          const res = await fetch("/api/games/names");
          const data: GameName[] = await res.json();
          setGames(data);
        } catch (err) {
          console.error(err);
          showToast("Failed to fetch games", "error");
        } finally {
          setLoadingGames(false);
        }
      }
    };

    void fetchGames();
  }, []);

  // Lazy load games on first user input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    // Filter for suggestions
    const q = value.toLowerCase();
    setFiltered(
      games.filter((g) => g.name.toLowerCase().includes(q)).slice(0, 10)
    );
  };

  const handleInputSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!inputValue.trim()) return;

    const ids = inputValue.split(",").map((id) => Number(id.trim()));
    for (const id of ids) {
      const game = await insertBorrowedGame(id, steamid);
      game
        ? showToast(`Inserted borrowed game ${game.name}`, "success")
        : showToast("Failed to insert borrowed game", "error");
    }
  };

  const handleSuggestionClick = async (appid: number) => {
    setFiltered([]);
    setInputValue("");

    try {
      const game = await insertBorrowedGame(appid, steamid);
      if (game) showToast(`Inserted borrowed game ${game.name}`, "success");
      else showToast("Failed to insert borrowed game", "error");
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
        onChange={handleInputChange}
        handleSubmit={handleInputSubmit}
        disabled={loadingGames}
      >
        <div className="flex flex-gap game-suggestion-box">
          {filtered.map((g) => (
            <div key={g.appid} className="clickable game-suggestion round-border" onClick={() => handleSuggestionClick(g.appid)}>
              <span className="bold">{g.name}</span>
              <span className="italic opaque"> ({g.appid})</span>
            </div>
          ))}
        </div>
      </GenericInput>
    </div>
  );
}
