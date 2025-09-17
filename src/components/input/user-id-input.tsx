"use client";

import "./id-input.css";
import { FormEvent, useEffect, useState } from "react";
import GenericInput from "@/components/input/generic-input";
import { useRouter } from "next/navigation";
import { useToast } from "@/contexts/toast-context";
import { isSteamId } from "@/lib/evaluator";
import { getUserIdFromVanity } from "@/lib/steam-api/get-user-id-from-vanity";
import ClickableSuggestion from "@/components/input/clickable-suggestion";

interface User {
  id: number;
  vanity: string;
}

// Takes raw input from user, which is either potentially valid steam id right away,
// valid vanity which can be resolved into id, or something entirely non-valid.
// Function returns either valid id or null for the id, and potential status message for failures.
async function resolveUserIdFromRaw(rawInput: string): Promise<{ id: string | null, message?: string }> {
  if (isSteamId(rawInput)) {
    return { id: rawInput };
  }
  const { response } = await getUserIdFromVanity(rawInput);
  return { id: response.steamid || null, message: response.message };
}

// Component that lets the user enter their id or vanity,
// resolves it, and if successful, redirects user to their stats
export default function UserIdInput() {
  const showToast = useToast();
  const [inputValue, setInputValue] = useState("");
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const loadUsersFromDb = async () => {
      const res = await fetch("/api/users");
      const data: User[] = await res.json();
      console.log(data)
      console.log(res)
      if (Array.isArray(data)) {
        setUsers(data);
      } else {
        setUsers([]);
      }
    };
    void loadUsersFromDb();
  }, []);

  const handleInputSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!inputValue.trim()) return;

    const { id, message } = await resolveUserIdFromRaw(inputValue.trim());
    if (message) {
      showToast(message, "error");
    }
    if (!id) return;
    router.push(`/${id}`);
  };

  return (
    <GenericInput
      label="Your SteamID or vanity:"
      placeholder="Your SteamID or vanity goes here"
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      handleSubmit={handleInputSubmit}
      showButton={true}
    >
      <div className="flex flex-gap suggestion-box">
        {users.map((user) => (
          <ClickableSuggestion
            key={user.id}
            label={user.vanity}
            id={user.id}
            onSelect={() => router.push(`/${user.id}`)}
          />
        ))}
      </div>
    </GenericInput>
  );
}
