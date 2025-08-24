import db from '@/lib/db/sqlite';

export const logTargetTypes = ["storeGamesUpdate"] as const;
export type LogTargetType = (typeof logTargetTypes)[number];

// Logs timestamp of given action
export function logAction(target: LogTargetType, metadata?: number, affected_entries?: number) {
  return db.prepare(`
      INSERT INTO update_log (target, last_updated, id_metadata, affected_entries)
      VALUES (?, strftime('%s', 'now'), ?, ?)
  `).run(target, metadata, affected_entries);
}

// Gets last timestamp of given action (or 0 if action never happened yet)
export function getLastTimestampOfAction(target: LogTargetType) {
  const stmt = db.prepare(`
      SELECT *
      FROM update_log
      WHERE target = ? ORDER BY last_updated DESC LIMIT 1
  `);

  return stmt.get(target) as { last_updated: number } | undefined;
}
