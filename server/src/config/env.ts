import path from 'node:path';

const dataDirectory = path.resolve(process.cwd(), 'server', 'data');

export const env = {
  port: Number(process.env.PORT ?? 3001),
  databasePath: process.env.DB_PATH ?? path.join(dataDirectory, 'warehouse-scanner.db'),
  autoSeed: process.env.AUTO_SEED !== 'false',
  clientDistPath: path.resolve(process.cwd(), 'dist'),
  wdtApiBaseUrl: process.env.WDT_API_BASE_URL ?? 'https://warehouse.wdtus.com/api/v1',
  wdtApiKey: process.env.WDT_API_KEY ?? '',
};
