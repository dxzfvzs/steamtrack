import db from '@/lib/db/sqlite';

export const logTargetTypes = ["storeGamesUpdate"] as const;
export type LogTargetType = (typeof logTargetTypes)[number];

// Logs timestamp of given action
export function logAction(target: LogTargetType, metadata?: number, fullSync?: boolean) {
  const fullSyncValue = fullSync === undefined ? null : (fullSync ? 1 : 0);

  return db.prepare(`
      INSERT INTO update_log (target, last_updated, id_metadata, full_sync)
      VALUES (?, strftime('%s', 'now'), ?, ?)
  `).run(target, metadata, fullSyncValue);
}

// Gets last log of given action
export function getLastActionLog(target: LogTargetType) {
  const stmt = db.prepare(`
      SELECT *
      FROM update_log
      WHERE target = ?
      ORDER BY last_updated DESC
      LIMIT 1
  `);

  return stmt.get(target);
}
