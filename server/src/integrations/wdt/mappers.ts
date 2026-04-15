import type { WdtCargoSummary, WdtOperator, WdtUploadRecord } from '../../../../shared/types.js';
import type { WdtCargoApiItem, WdtOperatorApiItem, WdtUploadResponse } from './types.js';

export function mapWdtCargo(item: WdtCargoApiItem): WdtCargoSummary {
  return {
    cargoId: item.cargo_id,
    billNo: item.bill_no,
    houseBillNo: item.house_bill_no,
    transportMode: item.transport_mode,
    customerName: item.customer_name,
    forecastPieces: item.forecast_pieces,
    stockPieces: item.stock_pieces,
    stockPallets: item.stock_pallets,
    physicalStatus: item.physical_status,
    scanCount: item.scan_count,
    scanStatus: item.scan_status,
  };
}

export function mapWdtOperator(item: WdtOperatorApiItem): WdtOperator {
  return {
    userId: item.user_id,
    name: item.name,
    email: item.email,
    role: item.role,
  };
}

export function mapWdtUploadRecord(item: WdtUploadResponse): WdtUploadRecord {
  return {
    id: item.id,
    cargoId: item.cargo_id,
    billNo: item.bill_no,
    scannedByName: item.scanned_by_name,
    fileName: item.file_name,
    fileSize: item.file_size,
    barcodeCount: item.barcode_count,
    scanType: item.scan_type,
    status: item.status,
    scannedAt: item.scanned_at,
  };
}
