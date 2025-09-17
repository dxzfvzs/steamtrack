import db from '@/lib/db/sqlite';

// Inserts a new user or updates vanity if the id already exists.
export function insertOrUpdateUser(userId: string, name: string) {
  return db.prepare(`
      INSERT INTO users (id, vanity)
      VALUES (?, ?)
      ON CONFLICT(id) DO UPDATE SET vanity = excluded.vanity
  `).run(userId, name);
}


export function getPreviousUsers() {
  const GET_USERS = `
      SELECT *
      FROM users
  `;
  return db.prepare(GET_USERS).all();
}