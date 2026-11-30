import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { getDatabaseCredentials } from './credentials.js';
import * as schema from './schema.js';

const { Pool } = pg;

export const pool = new Pool(getDatabaseCredentials('conectar con PostgreSQL'));

pool.on('error', (err: Error) => {
  console.error('[ERROR] Problema inesperado en el pool de PostgreSQL:', err);
});

export const db = drizzle(pool, { schema });
export default db;
