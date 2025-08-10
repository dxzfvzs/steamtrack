import fs from 'fs';
import Database from 'better-sqlite3';

const sqlite = new Database('./cache.db');

const schema = fs.readFileSync('./src/lib/db/schema.sql', 'utf-8');

sqlite.exec(schema);

export default sqlite;
