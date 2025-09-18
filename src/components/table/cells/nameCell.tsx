"use client"
import "../table.css";

interface NameCellProps {
  appid: number;
  name: string;
  className?: string,
}

export default function NameCell({ name, appid, className }: NameCellProps) {
  return (
    <td className={className}>
      <a target="_blank"
         href={`https://store.steampowered.com/app/${appid}`}
         className="interesting">
        {name}
      </a>
    </td>
  )
}
