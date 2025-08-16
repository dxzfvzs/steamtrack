import db from "@/lib/db/sqlite";
import { Achievement } from "@/types";

const DELETE_ACHIEVEMENT_SQL = `
    DELETE
    FROM achievements
    WHERE appid = ?
      AND apiname = ?
`;

const UPSERT_ACHIEVEMENT_SQL = `
    INSERT INTO achievements(appid, apiname, name, description)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(appid, apiname)
        DO UPDATE SET name        = excluded.name,
                      description = excluded.description
`;

const UPDATE_GAME_TIMESTAMP_SQL = `
    UPDATE games
    SET last_updated = strftime('%s', 'now')
    WHERE appid = ?
`;

const SELECT_GAME_ACHIEVEMENTS_SQL = `
    SELECT apiname
    FROM achievements
    WHERE appid = ?
`;

const SELECT_USER_ACHIEVEMENTS_SQL = `
    SELECT apiname
    FROM user_achievements
    WHERE user_id = ?
      AND appid = ?
`;

const DELETE_USER_ACHIEVEMENT_SQL = `
    DELETE
    FROM user_achievements
    WHERE user_id = ?
      AND apiname = ?
      AND appid = ?
`;

const INSERT_USER_ACHIEVEMENT_SQL = `
    INSERT INTO user_achievements(user_id, apiname, appid)
    VALUES (?, ?, ?)
`;

export function markStatsAsUpdatedUserGame(appid: number, user_id: string) {
  db.prepare(`
      UPDATE user_games
      SET last_updated_stats = strftime('%s', 'now')
      WHERE appid = ?
        AND user_id = ?
  `).run(appid, user_id);
}

export function markAchievementsAsUpdatedUserGame(appid: number, user_id: string) {
  db.prepare(`
      UPDATE user_games
      SET last_updated_achievements = strftime('%s', 'now')
      WHERE appid = ?
        AND user_id = ?
  `).run(appid, user_id);
}

// Inserts or updates global achievements of a game
export function insertOrUpdateAchievements(data: Achievement[], appid: number) {
  const existing = db.prepare(SELECT_GAME_ACHIEVEMENTS_SQL)
    .all(appid)
    .map((row: any) => row.apiname);

  const incoming = data.map(a => a.apiname);
  const toDelete = existing.filter(apiname => !incoming.includes(apiname));

  const deleteStmt = db.prepare(DELETE_ACHIEVEMENT_SQL);
  const insertStmt = db.prepare(UPSERT_ACHIEVEMENT_SQL);
  const updateGameStmt = db.prepare(UPDATE_GAME_TIMESTAMP_SQL);

  db.transaction(() => {
    for (const apiname of toDelete) {
      deleteStmt.run(appid, apiname);
    }
    for (const { apiname, name, description } of data) {
      insertStmt.run(appid, apiname, name, description);
    }
    updateGameStmt.run(appid);
  })();
}

// Syncs a user's unlocked achievements
export function syncUserAchievements(data: Achievement[], appid: number, user_id: string) {
  const existing = db.prepare(SELECT_USER_ACHIEVEMENTS_SQL)
    .all(user_id, appid)
    .map((row: any) => row.apiname);

  // Only achievements that the user actually unlocked
  const incoming = data.filter(a => a.achieved).map(a => a.apiname);
  const toDelete = existing.filter(apiname => !incoming.includes(apiname));

  const deleteStmt = db.prepare(DELETE_USER_ACHIEVEMENT_SQL);
  const insertStmt = db.prepare(INSERT_USER_ACHIEVEMENT_SQL);

  db.transaction(() => {
    for (const apiname of toDelete) {
      deleteStmt.run(user_id, apiname, appid);
    }
    for (const apiname of incoming) {
      insertStmt.run(user_id, apiname, appid);
    }
    markStatsAsUpdatedUserGame(appid, user_id);
    markAchievementsAsUpdatedUserGame(appid, user_id);
  })();
}

// Fetch all achievements for a given user + game
export async function fetchUserAchievements(appid: number, user_id: string): Promise<Achievement[]> {
  const rows = db
    .prepare(`
      SELECT a.apiname, a.name, a.description,
             CASE WHEN ua.apiname IS NOT NULL THEN 1 ELSE 0 END AS achieved
      FROM achievements a
      LEFT JOIN user_achievements ua
        ON a.apiname = ua.apiname
       AND a.appid = ua.appid
       AND ua.user_id = ?
      WHERE a.appid = ?
    `)
    .all(user_id, appid);

  return rows.map((r: any) => ({
    apiname: r.apiname,
    name: r.name,
    description: r.description,
    achieved: Boolean(r.achieved),
  }));
}