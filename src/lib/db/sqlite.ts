import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';

const sqlite = new Database('./cache.db');

const schemaPath = path.join(process.cwd(), 'lib', 'db', 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf-8');

sqlite.exec(schema);

export default sqlite;
