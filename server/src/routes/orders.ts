import { Router } from 'express';
import { createOrderSchema, scanSchema, updateOrderSchema, updateOrderStatusSchema, uploadOrderToWdtSchema } from './schemas.js';
import { buildOrderWorkbook } from '../services/exportService.js';
import { orderService } from '../services/orderService.js';
import { wdtSyncService } from '../services/wdtSyncService.js';

export const ordersRouter = Router();

ordersRouter.get('/', (req, res) => {
  const search = typeof req.query.q === 'string' ? req.query.q : undefined;
  res.json({ data: orderService.listOrders(search) });
});

ordersRouter.post('/', (req, res) => {
  const payload = createOrderSchema.parse(req.body);
  const order = orderService.createOrder(payload.orderNo);
  res.status(201).json({ data: order });
});

ordersRouter.delete('/:id', (req, res) => {
  orderService.deleteOrder(Number(req.params.id));
  res.status(204).send();
});

ordersRouter.patch('/:id', (req, res) => {
  const payload = updateOrderSchema.parse(req.body);
  const order = orderService.updateOrderNumber(Number(req.params.id), payload.orderNo);
  res.json({ data: order });
});

ordersRouter.patch('/:id/status', (req, res) => {
  const payload = updateOrderStatusSchema.parse(req.body);
  const order = orderService.updateOrderScanStatus(Number(req.params.id), payload.scanStatus);
  res.json({ data: order });
});

ordersRouter.post('/:id/scan', (req, res) => {
  const payload = scanSchema.parse(req.body);
  const result = orderService.scanIntoOrder(Number(req.params.id), payload.palletNo, payload.barcode, {
    scannedBy: payload.scannedBy ?? null,
    scannedByName: payload.scannedByName ?? null,
  });
  res.status(201).json({ data: result });
});

ordersRouter.get('/:id/pallets/:palletNo/records', (req, res) => {
  const palletView = orderService.getPalletView(Number(req.params.id), Number(req.params.palletNo));
  res.json({ data: palletView });
});

ordersRouter.post('/:id/wdt-upload', async (req, res, next) => {
  try {
    const payload = uploadOrderToWdtSchema.parse(req.body);
    const result = await wdtSyncService.uploadOrder(Number(req.params.id), payload);
    res.json({ data: result });
  } catch (error) {
    next(error);
  }
});

ordersRouter.get('/:id/export', async (req, res) => {
  const orderId = Number(req.params.id);
  const scannerName = typeof req.query.scannerName === 'string' ? req.query.scannerName.trim() : undefined;
  const workbook = await buildOrderWorkbook(orderId, scannerName);
  const order = orderService.getPalletView(orderId, 1).order;
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="order-${order.orderNo}.xlsx"`);
  res.send(workbook);
});
