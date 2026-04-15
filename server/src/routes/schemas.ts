import { z } from 'zod';

export const createOrderSchema = z.object({
  orderNo: z.string().trim().min(1, 'Order number is required.'),
});

export const scanSchema = z.object({
  barcode: z.string().trim().min(1, 'Barcode is required.'),
  palletNo: z.number().int().min(1),
  scannedBy: z.number().int().positive().nullable().optional(),
  scannedByName: z.string().trim().min(1).nullable().optional(),
});

export const updateOrderStatusSchema = z.object({
  scanStatus: z.enum(['scanning', 'completed']),
});

export const updateOrderSchema = z.object({
  orderNo: z.string().trim().min(1, 'Order number is required.'),
});

export const importWdtCargoSchema = z.object({
  cargoId: z.number().int().positive(),
});

export const uploadOrderToWdtSchema = z.object({
  scannedBy: z.number().int().positive().nullable(),
  scannedByName: z.string().trim().min(1).nullable(),
  notes: z.string().trim().max(500).optional(),
});
