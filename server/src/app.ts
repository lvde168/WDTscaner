import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { ZodError } from 'zod';
import { env } from './config/env.js';
import { ordersRouter } from './routes/orders.js';
import { scanRecordsRouter } from './routes/scanRecords.js';
import { wdtRouter } from './routes/wdt.js';
import { AppError } from './utils/errors.js';

export function createApp() {
  const app = express();
  const clientIndexPath = path.join(env.clientDistPath, 'index.html');
  const hasClientBuild = fs.existsSync(clientIndexPath);

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/orders', ordersRouter);
  app.use('/api/scan-records', scanRecordsRouter);
  app.use('/api/wdt', wdtRouter);

  if (hasClientBuild) {
    app.use(express.static(env.clientDistPath));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(clientIndexPath);
    });
  }

  app.use((error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    void next;
    if (error instanceof ZodError) {
      res.status(400).json({ error: error.issues[0]?.message ?? 'Invalid request.' });
      return;
    }

    if (error instanceof AppError) {
      res.status(error.statusCode).json({ error: error.message });
      return;
    }

    console.error(error);
    res.status(500).json({ error: 'Unexpected server error.' });
  });

  return app;
}
