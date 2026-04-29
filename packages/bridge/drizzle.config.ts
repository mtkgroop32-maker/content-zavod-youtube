import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'sqlite',
  dbCredentials: {
    url:
      process.env['GSD_DB_PATH'] ??
      `${process.env['USERPROFILE'] ?? process.env['HOME']}/.gsd-learning/progress.db`,
  },
});
