import { migrateDatabase } from '../data/migrate.js';
import { reseedDatabase } from './seedData.js';

migrateDatabase();
reseedDatabase();
console.log('Database reset and seeded with demo data.');
