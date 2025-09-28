"use client";

interface ClickableSuggestionProps {
  label: string;
  id: number;
  onSelect: (appid: number) => void;
}

export default function ClickableSuggestion({ label, id, onSelect }: ClickableSuggestionProps) {
  return (
    <div
      className="suggestion clickable round-border"
      onClick={() => onSelect(id)}
    >
      <span className="bold">{label}</span>
      <span className="italic opaque"> ({id})</span>
    </div>
  );
}
