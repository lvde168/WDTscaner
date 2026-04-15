import type { UploadOrderToWdtInput } from '../../../shared/types.js';
import { mapWdtCargo, mapWdtOperator, mapWdtUploadRecord } from '../integrations/wdt/mappers.js';
import { listWdtCargos, listWdtOperators, uploadWdtScanFile } from '../integrations/wdt/client.js';
import {
  getOrderSummary,
  markOrderUploadedToWdt,
  removeStaleUnscannedWdtOrders,
  upsertImportedWdtCargo,
} from '../repositories/orderRepository.js';
import { buildOrderWorkbook } from './exportService.js';
import { AppError } from '../utils/errors.js';

export const wdtSyncService = {
  async listCargos() {
    const response = await listWdtCargos();
    return response.items.map(mapWdtCargo);
  },
  async syncPendingCargos() {
    const cargos = await this.listCargos();
    const pendingCargos = cargos.filter((item) => item.scanStatus === 'pending');
    const orders = pendingCargos.map((cargo) => upsertImportedWdtCargo(cargo));
    const removedCount = removeStaleUnscannedWdtOrders(pendingCargos.map((cargo) => cargo.cargoId));

    return {
      orders,
      removedCount,
      syncedAt: new Date().toISOString(),
    };
  },
  async listOperators() {
    const response = await listWdtOperators();
    return response.items.map(mapWdtOperator);
  },
  async importCargo(cargoId: number) {
    const cargos = await this.listCargos();
    const cargo = cargos.find((item) => item.cargoId === cargoId);
    if (!cargo) {
      throw new AppError('WDT cargo not found.', 404);
    }

    return upsertImportedWdtCargo(cargo);
  },
  async uploadOrder(orderId: number, payload: UploadOrderToWdtInput) {
    const order = getOrderSummary(orderId);
    if (order.externalCargoId === null) {
      throw new AppError('This order is not linked to a WDT cargo.', 400);
    }

    const workbook = await buildOrderWorkbook(orderId, payload.scannedByName ?? undefined);
    const fileName = `wdt-scan-${order.orderNo}-${Date.now()}.xlsx`;
    const uploadStatus = order.scanStatus === 'completed' ? 'complete' : 'partial';
    const upload = await uploadWdtScanFile({
      cargoId: order.externalCargoId,
      fileName,
      fileBuffer: workbook,
      scannedBy: payload.scannedBy,
      scannedByName: payload.scannedByName,
      barcodeCount: order.stats.total,
      status: uploadStatus,
      notes: payload.notes,
    });

    markOrderUploadedToWdt(orderId, {
      uploadedAt: upload.scanned_at,
      uploadStatus: upload.status,
      fileName: upload.file_name,
      scannedByName: upload.scanned_by_name,
    });

    return {
      order: getOrderSummary(orderId),
      uploadRecord: mapWdtUploadRecord(upload),
    };
  },
};
