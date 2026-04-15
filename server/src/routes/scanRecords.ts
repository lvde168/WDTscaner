import { Router } from 'express';
import { scanRecordService } from '../services/scanRecordService.js';

export const scanRecordsRouter = Router();

scanRecordsRouter.delete('/:id', (req, res) => {
  const palletView = scanRecordService.deleteScanRecord(Number(req.params.id));
  res.json({ data: palletView });
});
