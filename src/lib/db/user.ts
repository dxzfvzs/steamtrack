import db from '@/lib/db/sqlite';

// If User Id is not in database yet, inserts it.
export function insertUser(userId: string) {
  return db.prepare(`
      INSERT
      OR IGNORE INTO users (id) VALUES (?)
  `).run(userId);
}
