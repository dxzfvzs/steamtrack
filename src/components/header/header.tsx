"use client"

import "./header.css";
import { useRouter } from "next/navigation";

export default function Header() {
  const router = useRouter();

  const handleClick = () => {
    router.push("/");
  };

  return (
    <div className="header">
      <div className="header-content clickable" onClick={() => handleClick()}>
        <h1>SteamTrack</h1>
        <span className="motto">– see only that what truly counts</span>
      </div>
    </div>
  );
}
