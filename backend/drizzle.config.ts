import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';
import { getDatabaseCredentials } from './db/credentials.js';

export default defineConfig({
  schema: './db/schema.ts',
  out: '../database/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    ...getDatabaseCredentials('las migraciones'),
    ssl: false,
  },
});
