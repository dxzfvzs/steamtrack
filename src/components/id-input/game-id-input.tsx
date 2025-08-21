"use client"

import "./id-input.css";
import GenericIdInput from "@/components/id-input/generic-id-input";
import { FormEvent, useState } from "react";
import { useToast } from "@/contexts/toast-context";

export default function GameIdInput() {
  const [inputValue, setInputValue] = useState("");
  const showToast = useToast();

  const handleInputSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!inputValue.trim()) return;

    // TODO: add these for achievement query
    const ids = inputValue.split(",").map(id => Number(id.trim()));
    ids.forEach((id, index) => {
      showToast(`Parsed ${id}`, "success");
    })
  };

  return (
    <GenericIdInput
      label="Any games missing? Add their IDs here, comma separated."
      placeholder="10, 100, ..."
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      handleSubmit={handleInputSubmit}
    />
  );
}
