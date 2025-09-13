import db from '@/lib/db/sqlite';
import { AchievementData, CommonGameData, Game } from "@/types";
import { isStale } from "@/lib/evaluator";

interface UserGameRowAggregate extends Game {
  total_achievements: number;
  achieved_count: number;
  last_updated_stats: number;
  last_updated_achievements: number;
  user_id: string;
  borrowed: number;
  last_updated: number;
}

// Why last updated timestamp at 0 somewhere?
// Idea is to force trigger a reload of underlying data for all possible users, but at their convenience
// (eq. even if they log in a month later)
// TODO: proper reset to something sensible so it does not trigger refresh always?

// Inserts or updates the shared game data into database
export function insertOrUpdateGames(data: CommonGameData[]) {
  const INSERT_GAME_SQL = `
      INSERT INTO games(appid, name, img_icon_url, has_community_visible_stats, last_updated)
      VALUES (?, ?, ?, ?, 0)
      ON CONFLICT(appid) DO UPDATE SET name                        = excluded.name,
                                       img_icon_url                = CASE
                                                                         WHEN excluded.img_icon_url IS NOT NULL
                                                                             THEN excluded.img_icon_url
                                                                         ELSE img_icon_url END,
                                       has_community_visible_stats = CASE
                                                                         WHEN excluded.has_community_visible_stats IS NOT NULL
                                                                             THEN excluded.has_community_visible_stats
                                                                         ELSE has_community_visible_stats END,
                                       last_updated                = 0;
  `;

  const stmt = db.prepare(INSERT_GAME_SQL);

  db.transaction(() => {
    for (const { appid, name, img_icon_url, has_community_visible_stats } of data) {
      stmt.run(appid, name, img_icon_url, has_community_visible_stats ? 1 : 0);
    }
  })();
}

// Inserts or updates the personal game data into database
export function insertOrUpdateUserGames(data: Game[], user_id: string, borrowed: boolean = false) {

  const INSERT_USER_GAME_SQL = `
      INSERT INTO user_games(user_id, appid, playtime_2weeks, playtime_forever, borrowed, last_updated_stats,
                             last_updated_achievements)
      VALUES (?, ?, ?, ?, ?, strftime('%s', 'now'), 0)
      ON CONFLICT(user_id, appid) DO UPDATE SET playtime_2weeks    = excluded.playtime_2weeks,
                                                playtime_forever   = excluded.playtime_forever,
                                                borrowed           = excluded.borrowed,
                                                last_updated_stats = strftime('%s', 'now');
  `;

  const stmt = db.prepare(INSERT_USER_GAME_SQL);

  db.transaction(() => {
    for (const { appid, playtime_2weeks, playtime_forever } of data) {
      stmt.run(user_id, appid, playtime_2weeks ?? 0, playtime_forever ?? 0, borrowed ? 1 : 0);
    }
  })();
}

// Gets all games for a given user, also marked as either owned or borrowed
export function getAllUserGamesFromDB(user_id: string): AchievementData[] {

  const SELECT_USER_GAMES_SQL = `
      SELECT ug.*,
             g.name,
             g.img_icon_url,
             g.has_community_visible_stats,
             g.last_updated,
             COALESCE(a.total_count, 0)              AS total_achievements,
             COALESCE((SELECT COUNT(*)
                       FROM user_achievements ua
                       WHERE ua.user_id = ug.user_id
                         AND ua.appid = g.appid), 0) AS achieved_count
      FROM user_games ug
               JOIN games g ON ug.appid = g.appid
               LEFT JOIN (SELECT appid, COUNT(*) AS total_count
                          FROM achievements
                          GROUP BY appid) a ON a.appid = g.appid
      WHERE ug.user_id = ?
  `;

  const rows: UserGameRowAggregate[] = db.prepare(SELECT_USER_GAMES_SQL).all(user_id) as UserGameRowAggregate[];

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
      fullyLoaded: !row.has_community_visible_stats || !isStale(row.last_updated_achievements) || !isStale(row.last_updated)
    },
  }));
}

// Gets all game names with their ids
export function getAllGameNames(): { name: string; appid: number }[] {

  const SELECT_GAME_NAMES = `SELECT name, appid
                             FROM games`;


  const stmt = db.prepare(SELECT_GAME_NAMES);
  return stmt.all() as { name: string; appid: number }[];
}
