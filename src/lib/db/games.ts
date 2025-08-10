import db from '@/lib/db/sqlite';
import { SteamGame } from "@/api/all-games-fetcher";


export function insertOrUpdateGames(data: SteamGame[], trust_public = true) {
  const insertStmt = db.prepare(`
      INSERT INTO games (appid, name, img_icon_url, has_community_visible_stats)
      VALUES (?, ?, ?, ?) ON CONFLICT(appid) DO
      UPDATE SET
          name = excluded.name,
          img_icon_url = excluded.img_icon_url,
          has_community_visible_stats = excluded.has_community_visible_stats
      WHERE
          name != excluded.name
         OR
          img_icon_url != excluded.img_icon_url
         OR
          has_community_visible_stats != excluded.has_community_visible_stats
  `);

  const results: { status: string, appid: number }[] = [];

  db.transaction(() => {
    for (const { appid, name, img_icon_url, has_community_visible_stats } of data) {
      insertStmt.run(
        appid,
        name,
        img_icon_url,
        has_community_visible_stats ? 1 : 0
      );
      results.push({ status: 'upserted', appid });
    }
  })();

  return results;
}
