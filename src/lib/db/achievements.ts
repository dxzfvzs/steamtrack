import db from "@/lib/db/sqlite";
import { AchievementUnlocks } from "@/types";

// Inserts or updates the shared game data into database
export function markAchievementsUpdatedInGame(appid: number) {
  const UPDATE_TIMESTAMP = `
      UPDATE games
      SET last_updated_achievements = strftime('%s', 'now')
      WHERE appid = ?
  `;

  db.prepare(UPDATE_TIMESTAMP).run(appid);
}

// Updates global achievements of a game
export function updateGameAchievements(data: AchievementUnlocks[], appid: number) {
  const SELECT_GAME_ACHIEVEMENTS_SQL = `
      SELECT key
      FROM achievements
      WHERE appid = ?
  `;

  const DELETE_ACHIEVEMENT_SQL = `
      DELETE
      FROM achievements
      WHERE appid = ?
        AND key = ?
  `;

  const UPSERT_ACHIEVEMENT_SQL = `
      INSERT INTO achievements(appid, key, name, description, icon, hidden, player_percent_unlocked)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(appid, key)
          DO UPDATE SET name                    = excluded.name,
                        description             = excluded.description,
                        key                     = excluded.key,
                        name                    = excluded.name,
                        icon                    = excluded.icon,
                        hidden                  = excluded.hidden,
                        player_percent_unlocked = excluded.player_percent_unlocked
  `;

  const existingAchievements = db.prepare(SELECT_GAME_ACHIEVEMENTS_SQL).all(appid).map((row: any) => row.key);
  const deletedAchievements = existingAchievements.filter(a => !data.map(a => a.key).includes(a));

  db.transaction(() => {
    for (const key of deletedAchievements) {
      db.prepare(DELETE_ACHIEVEMENT_SQL)
        .run(appid, key);
    }
    for (const entry of data) {
      db.prepare(UPSERT_ACHIEVEMENT_SQL)
        .run(appid, entry.key, entry.name, entry.description, entry.icon, entry.hidden ? 1 : 0, entry.player_percent_unlocked);
    }

    markAchievementsUpdatedInGame(appid);
  })();
}

// Syncs a user's unlocked achievements
// Takes in list of achievements with context of specific game and user, relevant app id, and user id.
export function updateUserAchievements(data: AchievementUnlocks[], appid: number, user_id: string) {
  const SELECT_USER_ACHIEVEMENTS_SQL = `
      SELECT key
      FROM user_achievements
      WHERE user_id = ?
        AND appid = ?
  `;

  const INSERT_USER_ACHIEVEMENT_SQL = `
      INSERT INTO user_achievements(user_id, key, appid)
      VALUES (?, ?, ?)
  `;

  const DELETE_USER_ACHIEVEMENT_SQL = `
      DELETE
      FROM user_achievements
      WHERE user_id = ?
        AND key = ?
        AND appid = ?
  `;

  // Take only the achievements that the user actually unlocked
  const freshlyFetchedAchieved = data.filter(a => a.unlocked).map(a => a.key);
  const achievedFromDb = db.prepare(SELECT_USER_ACHIEVEMENTS_SQL).all(user_id, appid).map((row: any) => row.key);

  // TODO: known issue of using SAM where user deleted achievements (resetting all achieved) still make the game count into global average
  //   as 0% progress. For now low priority since its a very specific edge case.
  const toDelete = achievedFromDb.filter(a => !freshlyFetchedAchieved.includes(a));
  const toInsert = freshlyFetchedAchieved.filter(a => !achievedFromDb.includes(a));

  if (toDelete.length === 0 && toInsert.length === 0) {
    return;
  }

  const deleteStmt = db.prepare(DELETE_USER_ACHIEVEMENT_SQL);
  const insertStmt = db.prepare(INSERT_USER_ACHIEVEMENT_SQL);

  db.transaction(() => {
    for (const key of toDelete) {
      deleteStmt.run(user_id, key, appid);
    }
    for (const key of freshlyFetchedAchieved) {
      insertStmt.run(user_id, key, appid);
    }
  })();
}

// Fetch only unlocked achievements for a given user + game (including name and description)
export async function fetchUnlockedUserAchievements(appid: number, user_id: string): Promise<AchievementUnlocks[]> {
  const SQL = `
      SELECT ua.key,
             ua.appid,
             a.name,
             a.description,
             a.hidden,
             a.icon,
             a.player_percent_unlocked
      FROM user_achievements ua
               JOIN achievements a
                    ON ua.key = a.key AND ua.appid = a.appid
      WHERE ua.user_id = ?
        AND ua.appid = ?
  `;
  const rows = db.prepare(SQL).all(user_id, appid);

  return rows.map((r: any) => ({
    key: r.key,
    name: r.name,
    description: r.description,
    unlocked: true, // because being in user_achievements means unlocked
    hidden: Boolean(r.hidden),
    player_percent_unlocked: r.player_percent_unlocked,
    icon: r.icon,
  }));
}


// Fetch all achievements for a given user + game (including name and description)
export async function fetchAllAchievementsOfGameWithUnlocks(appid: number, user_id: string): Promise<AchievementUnlocks[]> {
  const SQL = `
      SELECT a.key,
             a.name,
             a.description,
             a.hidden,
             a.icon,
             a.player_percent_unlocked,
             CASE WHEN ua.key IS NOT NULL THEN 1 ELSE 0 END AS unlocked
      FROM achievements a
               LEFT JOIN user_achievements ua
                         ON ua.key = a.key
                             AND ua.appid = a.appid
                             AND ua.user_id = ?
      WHERE a.appid = ?
  `;
  const rows = db.prepare(SQL).all(user_id, appid);

  return rows.map((r: any) => ({
    key: r.key,
    name: r.name,
    description: r.description,
    hidden: Boolean(r.hidden),
    icon: r.icon,
    player_percent_unlocked: r.player_percent_unlocked,
    unlocked: Boolean(r.unlocked),
  }));
}