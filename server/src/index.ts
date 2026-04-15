import { createApp } from './app.js';
import { env } from './config/env.js';
import { migrateDatabase } from './data/migrate.js';
import { seedDatabaseIfEmpty } from './scripts/seedData.js';
import { startWdtSyncScheduler } from './services/wdtSyncScheduler.js';

migrateDatabase();
if (env.autoSeed) {
  seedDatabaseIfEmpty();
}

const app = createApp();
app.listen(env.port, () => {
  console.log(`Warehouse PDA server listening on http://localhost:${env.port}`);
  startWdtSyncScheduler();
});
