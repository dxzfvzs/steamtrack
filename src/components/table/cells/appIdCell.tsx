"use client"
import "../table.css";

interface AppIdCellProps {
  appid: number,
  className?: string,
}

export default function AppIdCell({ appid, className  }: AppIdCellProps) {
  return (
    <td className={className}>
      <a target="_blank"
         href={`https://store.steampowered.com/app/${appid}`}
         className="boring boring-link">{appid}
      </a>
    </td>
  )
}
