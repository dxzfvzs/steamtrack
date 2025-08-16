import db from '@/lib/db/sqlite';
import { AchievementData, Game } from "@/types";

export function markAsUpdatedGame(appid: number) {
  const stmt = db.prepare(`
      UPDATE games
      SET last_updated = strftime('%s', 'now')
      WHERE appid = ?
  `);

  stmt.run(appid);
}

export function markStatsAsUpdatedUserGame(appid: number, user_id: string) {
  const stmt = db.prepare(`
      UPDATE user_games
      SET last_updated_stats = strftime('%s', 'now')
      WHERE appid = ?
        AND user_id = ?
  `);

  stmt.run(appid, user_id);
}

export function markAchievementsAsUpdatedUserGame(appid: number, user_id: string) {
  const stmt = db.prepare(`
      UPDATE user_games
      SET last_updated_achievements = strftime('%s', 'now')
      WHERE appid = ?
        AND user_id = ?
  `);

  stmt.run(appid, user_id);
}

// Inserts or updates the shared game data into database.
// Last updated value serves as freshness sign for other players or expired/invalid achievement caching generally.
export function insertOrUpdateGames(data: Game[]) {
  const insertGameSql = `
      INSERT INTO games(appid, name, img_icon_url, has_community_visible_stats, last_updated)
      VALUES (?, ?, ?, ?, 0) ON CONFLICT(appid) DO
      UPDATE SET
          name = excluded.name,
          img_icon_url = excluded.img_icon_url,
          has_community_visible_stats = excluded.has_community_visible_stats,
          last_updated = 0;
  `;
  const insertStmt = db.prepare(insertGameSql);

  db.transaction(() => {
    for (const { appid, name, img_icon_url, has_community_visible_stats } of data) {
      insertStmt.run(appid, name, img_icon_url, has_community_visible_stats ? 1 : 0);
    }
  })();
}

// Inserts or updates the personal game data into database.
// Last updated value serves as freshness sign for other players or expired/invalid achievement caching generally.
export function insertOrUpdateUserGames(data: Game[], user_id: string, borrowed: boolean = false) {
  const insertUserGamesSql = `
      INSERT INTO user_games(user_id, appid, playtime_2weeks, playtime_forever, borrowed, last_updated_stats,
                             last_updated_achievements)
      VALUES (?, ?, ?, ?, ?, strftime('%s', 'now'), 0) ON CONFLICT(user_id, appid) DO
      UPDATE SET
          playtime_2weeks=excluded.playtime_2weeks,
          playtime_forever=excluded.playtime_forever,
          borrowed=excluded.borrowed,
          last_updated_stats=strftime('%s','now');
  `;

  const insertStmt = db.prepare(insertUserGamesSql);

  db.transaction(() => {
    for (const { appid, playtime_2weeks, playtime_forever } of data) {
      insertStmt.run(user_id, appid, playtime_2weeks ?? 0, playtime_forever ?? 0, borrowed ? 1 : 0);
    }
  })();
}

interface UserGameRowAggregate {
  user_id: string;
  appid: number;
  playtime_2weeks: number;
  playtime_forever: number;
  borrowed: number;
  last_updated_stats: number;
  last_updated_achievements: number;
  name: string;
  img_icon_url: string;
  has_community_visible_stats: boolean;
  total_achievements: number;
  achieved_count: number;
}

// Gets all games marked as either owned or borrowed for a given user.
// If there are any data in database for these games, returns them as well, for saving API calls.
export function getAllUserGamesFromDB(user_id: string): AchievementData[] {
  const rows: UserGameRowAggregate[] = db.prepare(`
      SELECT ug.*,
             g.name,
             g.img_icon_url,
             g.has_community_visible_stats,
             COALESCE(a.total_count, 0)     AS total_achievements,
             COALESCE(ua.achieved_count, 0) AS achieved_count
      FROM user_games ug
               JOIN games g ON ug.appid = g.appid
               LEFT JOIN (SELECT appid, COUNT(*) AS total_count
                          FROM achievements
                          GROUP BY appid) a ON a.appid = g.appid
               LEFT JOIN (SELECT a.appid, ua.user_id, COUNT(*) AS achieved_count
                          FROM user_achievements ua
                                   JOIN achievements a ON ua.achievement_id = a.rowid
                          WHERE ua.user_id = ?
                          GROUP BY a.appid) ua ON ua.appid = g.appid AND ua.user_id = ug.user_id
      WHERE ug.user_id = ?
  `).all(user_id, user_id) as UserGameRowAggregate[];

  return rows.map(row => ({
    game: {
      appid: row.appid,
      name: row.name,
      img_icon_url: row.img_icon_url,
      has_community_visible_stats: row.has_community_visible_stats,
      borrowed: !!row.borrowed,
      playtime_forever: row.playtime_forever,
      playtime_2weeks: row.playtime_2weeks,
    },
    achievementStats: {
      total: row.total_achievements,
      achieved: row.achieved_count,
      progress: row.total_achievements ? Math.round((row.achieved_count / row.total_achievements) * 100) : 0,
      fullyLoaded: !row.has_community_visible_stats || (row.has_community_visible_stats && row.last_updated_achievements > 0)
    },
  }));
}
