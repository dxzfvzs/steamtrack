import db from '@/lib/db/sqlite';
import { CommonGameData, Game } from "@/types";

interface UserGameRowAggregate extends Game {
  total_achievements: number;
  achieved_count: number;
  last_updated_stats: number;
  last_updated_achievements: number;
  user_id: string;
  borrowed: boolean;
  last_updated: number;
}

// Why last updated timestamp at 0 somewhere?
// Idea is to force trigger a reload of underlying data for all possible users, but at their convenience
// (eq. even if they log in a month later)
// TODO: proper reset to something sensible so it does not trigger refresh always?

// Inserts or updates the shared game data into database
export function insertOrUpdateGames(data: CommonGameData[]) {
  const INSERT_GAME_SQL = `
      INSERT INTO games(appid, name, img_icon_url, last_updated)
      VALUES (?, ?, ?, strftime('%s', 'now'))
      ON CONFLICT(appid) DO UPDATE SET name         = excluded.name,
                                       img_icon_url = CASE
                                                          WHEN excluded.img_icon_url IS NOT NULL
                                                              THEN excluded.img_icon_url
                                                          ELSE img_icon_url END,
                                       last_updated = excluded.last_updated;
  `;

  const stmt = db.prepare(INSERT_GAME_SQL);

  db.transaction(() => {
    for (const { appid, name, img_icon_url } of data) {
      stmt.run(appid, name, img_icon_url);
    }
  })();
}

// Inserts or updates the personal game data into database
export function insertOrUpdateUserGames(data: Game[], user_id: string, borrowed: boolean = false) {

  const INSERT_USER_GAME_SQL = `
      INSERT INTO user_games(user_id, appid, playtime_2weeks, playtime_forever, borrowed, last_updated_stats)
      VALUES (?, ?, ?, ?, ?, strftime('%s', 'now'))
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
export function getAllUserGamesFromDB(user_id: string): Game[] {
  const SELECT_USER_GAMES_SQL = `
      SELECT ug.*,
             g.name,
             g.img_icon_url,
             g.last_updated,
             ug.borrowed
      FROM user_games ug
               JOIN games g ON ug.appid = g.appid
      WHERE ug.user_id = ?
  `;

  const rows: UserGameRowAggregate[] = db.prepare(SELECT_USER_GAMES_SQL).all(user_id) as UserGameRowAggregate[];

  return rows.map(row => ({
    appid: row.appid,
    name: row.name,
    img_icon_url: row.img_icon_url,
    borrowed: row.borrowed,
    playtime_forever: row.playtime_forever,
    playtime_2weeks: row.playtime_2weeks,
  }));
}

// Gets all possible game names with their ids for text search
export function getAllGameNames(): { name: string; appid: number }[] {

  const SELECT_GAME_NAMES = `SELECT name, appid
                             FROM games`;


  const stmt = db.prepare(SELECT_GAME_NAMES);
  return stmt.all() as { name: string; appid: number }[];
}
