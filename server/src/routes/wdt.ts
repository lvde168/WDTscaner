import { Router } from 'express';
import { importWdtCargoSchema } from './schemas.js';
import { wdtSyncService } from '../services/wdtSyncService.js';

export const wdtRouter = Router();

wdtRouter.get('/cargos', async (_req, res, next) => {
  try {
    const cargos = await wdtSyncService.listCargos();
    res.json({ data: cargos });
  } catch (error) {
    next(error);
  }
});

wdtRouter.get('/operators', async (_req, res, next) => {
  try {
    const operators = await wdtSyncService.listOperators();
    res.json({ data: operators });
  } catch (error) {
    next(error);
  }
});

wdtRouter.post('/sync-cargos', async (_req, res, next) => {
  try {
    const result = await wdtSyncService.syncPendingCargos();
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
});

wdtRouter.post('/import-cargo', async (req, res, next) => {
  try {
    const payload = importWdtCargoSchema.parse(req.body);
    const order = await wdtSyncService.importCargo(payload.cargoId);
    res.status(201).json({ data: order });
  } catch (error) {
    next(error);
  }
});
