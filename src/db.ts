// The only place that knows which database is used.
// To move to Postgres later, replace this adapter with @payloadcms/db-postgres (see README).
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { migrations } from './migrations'

export const db = sqliteAdapter({
  client: { url: process.env.DATABASE_URI || 'file:./data/csc.db' },
  // The database structure always comes from the migration files in src/migrations (run `npm run migrate`).
  // After changing a collection, run `npm run migrate:create <name>` and then `npm run migrate`.
  push: false,
  prodMigrations: migrations,
})
