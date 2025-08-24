import db from "@/lib/db/sqlite";
import { Achievement } from "@/types";

// Marks stats of user game as just updated (use for playtime stats, etc.)
export function markStatsAsUpdatedUserGame(appid: number, user_id: string) {
  db.prepare(`
      UPDATE user_games
      SET last_updated_stats = strftime('%s', 'now')
      WHERE appid = ?
        AND user_id = ?
  `).run(appid, user_id);
}

// Marks stats of user game as just updated (use for unlocked achievements, etc.)
export function markAchievementsAsUpdatedUserGame(appid: number, user_id: string) {
  db.prepare(`
      UPDATE user_games
      SET last_updated_achievements = strftime('%s', 'now')
      WHERE appid = ?
        AND user_id = ?
  `).run(appid, user_id);
}

// Updates global achievements of a game
export function updateAchievements(data: Achievement[], appid: number) {
  const SELECT_GAME_ACHIEVEMENTS_SQL = `
      SELECT apiname
      FROM achievements
      WHERE appid = ?
  `;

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

  const existingAchievements = db.prepare(SELECT_GAME_ACHIEVEMENTS_SQL).all(appid).map((row: any) => row.apiname);
  const freshlyFetchedAchievements = data.map(a => a.apiname);

  const deletedAchievements = existingAchievements.filter(a => !freshlyFetchedAchievements.includes(a));

  const deleteStmt = db.prepare(DELETE_ACHIEVEMENT_SQL);
  const upsertStmt = db.prepare(UPSERT_ACHIEVEMENT_SQL);
  const updateGameStmt = db.prepare(UPDATE_GAME_TIMESTAMP_SQL);

  db.transaction(() => {
    for (const apiname of deletedAchievements) {
      deleteStmt.run(appid, apiname);
    }
    for (const { apiname, name, description } of data) {
      upsertStmt.run(appid, apiname, name, description);
    }
    updateGameStmt.run(appid);
  })();
}

// Syncs a user's unlocked achievements
// Takes in list of achievements with context of specific game and user, relevant app id, and user id.
export function syncUserAchievements(data: Achievement[], appid: number, user_id: string) {

  const SELECT_USER_ACHIEVEMENTS_SQL = `
      SELECT apiname
      FROM user_achievements
      WHERE user_id = ?
        AND appid = ?
  `;

  const INSERT_USER_ACHIEVEMENT_SQL = `
      INSERT INTO user_achievements(user_id, apiname, appid)
      VALUES (?, ?, ?)
  `;

  const DELETE_USER_ACHIEVEMENT_SQL = `
      DELETE
      FROM user_achievements
      WHERE user_id = ?
        AND apiname = ?
        AND appid = ?
  `;

  // Take only the achievements that the user actually unlocked
  const freshlyFetchedAchieved = data.filter(a => a.achieved).map(a => a.apiname);
  const achievedFromDb = db.prepare(SELECT_USER_ACHIEVEMENTS_SQL).all(user_id, appid).map((row: any) => row.apiname);

  // TODO: known issue of using SAM where user deleted achievements (resetting all achieved) still make the game count into global average
  //   as 0% progress. For now low priority since its a very specific edge case.
  const toDelete = achievedFromDb.filter(a => !freshlyFetchedAchieved.includes(a));

  const deleteStmt = db.prepare(DELETE_USER_ACHIEVEMENT_SQL);
  const insertStmt = db.prepare(INSERT_USER_ACHIEVEMENT_SQL);

  db.transaction(() => {
    for (const apiname of toDelete) {
      deleteStmt.run(user_id, apiname, appid);
    }
    for (const apiname of freshlyFetchedAchieved) {
      insertStmt.run(user_id, apiname, appid);
    }
    markStatsAsUpdatedUserGame(appid, user_id);
    markAchievementsAsUpdatedUserGame(appid, user_id);
  })();
}

// Fetch all achievements for a given user + game (including name and description)
export async function fetchUserAchievements(appid: number, user_id: string): Promise<Achievement[]> {

  const RETRIEVE_USER_GAME_ACHIEVEMENTS_SQL = `
      SELECT a.apiname,
             a.name,
             a.description,
             CASE WHEN ua.apiname IS NOT NULL THEN 1 ELSE 0 END AS achieved
      FROM achievements a
               LEFT JOIN user_achievements ua
                         ON a.apiname = ua.apiname
                             AND a.appid = ua.appid
                             AND ua.user_id = ?
      WHERE a.appid = ?
  `;

  const rows = db.prepare(RETRIEVE_USER_GAME_ACHIEVEMENTS_SQL).all(user_id, appid);

  return rows.map((r: any) => ({
    apiname: r.apiname,
    name: r.name,
    description: r.description,
    achieved: Boolean(r.achieved),
  }));
}