"use client"

import "./detailed-stats.css";
import { ExtraUserInfo } from "@/lib/steam-api/get-extra-user-info";
import Recommendation from "@/components/recommendations/recommendation";

export default function ProfileStats({ user }: { user: ExtraUserInfo }) {
  if (!user) {
    return <></>;
  }

  const { steamid, communityvisibilitystate, profileurl, personastate, avatarfull, personaname } = user;
  return (
    <div className="section section--stats round-border ">
      <div className="generic-stats">

        <div className="generic-stats__picture">
          <img src={avatarfull} alt=""/>
        </div>

        <div className="generic-stats__account">
          {personaname &&
              <div className="info-snippet">
                  <span className="bold">Username: </span>
                  <span>{personaname}</span>
              </div>
          }
          {personaname &&
              <div className="info-snippet">
                  <span className="bold">Vanity: </span>
                  <span>{personaname}</span>
              </div>
          }

          <div className="info-snippet">
            <span className="bold">SteamID: </span>
            <span>{steamid}</span>
          </div>
          <div className="info-snippet">
            <span className="bold">Link to profile: </span>
            <a className="link" href={profileurl}>{profileurl}</a>
          </div>
        </div>

      </div>
    </div>
  )
}
