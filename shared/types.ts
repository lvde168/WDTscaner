export type CarrierCode = 'FedEx' | 'UPS' | 'USPS' | 'Unknown';
export type RecordStatus = 'valid' | 'duplicate' | 'invalid' | 'deleted';
export type OrderScanStatus = 'scanning' | 'completed';
export type WdtCargoScanStatus = 'pending' | 'scanned';
export type WdtUploadRecordStatus = 'complete' | 'partial';

export interface CarrierCounts {
  FedEx: number;
  UPS: number;
  USPS: number;
  Unknown: number;
}

export interface StatsSummary {
  total: number;
  carrierCounts: CarrierCounts;
}

export interface OrderSummary {
  id: number;
  orderNo: string;
  createdAt: string;
  updatedAt: string;
  lastScannedAt: string | null;
  scanStatus: OrderScanStatus;
  externalCargoId: number | null;
  billNo: string | null;
  houseBillNo: string | null;
  customerName: string | null;
  transportMode: string | null;
  forecastPieces: number | null;
  stockPieces: number | null;
  stockPallets: number | null;
  physicalStatus: string | null;
  wdtScanCount: number | null;
  wdtScanStatus: WdtCargoScanStatus | null;
  uploadedToWdt: boolean;
  lastUploadedAt: string | null;
  lastUploadStatus: WdtUploadRecordStatus | null;
  lastUploadFileName: string | null;
  lastUploadedByName: string | null;
  stats: StatsSummary;
}

export interface ScanRecord {
  id: number;
  orderId: number;
  palletNo: number;
  barcode: string;
  carrier: CarrierCode;
  status: Exclude<RecordStatus, 'deleted'>;
  scannedAt: string;
  scannedByName: string | null;
}

export interface PalletView {
  order: {
    id: number;
    orderNo: string;
    scanStatus: OrderScanStatus;
    externalCargoId: number | null;
    billNo: string | null;
    houseBillNo: string | null;
    customerName: string | null;
    transportMode: string | null;
    forecastPieces: number | null;
    stockPieces: number | null;
    stockPallets: number | null;
    physicalStatus: string | null;
    wdtScanCount: number | null;
    wdtScanStatus: WdtCargoScanStatus | null;
    uploadedToWdt: boolean;
    lastUploadedAt: string | null;
    lastUploadStatus: WdtUploadRecordStatus | null;
    lastUploadFileName: string | null;
    lastUploadedByName: string | null;
  };
  palletNo: number;
  orderStats: StatsSummary;
  palletOrderStats: StatsSummary;
  palletStats: StatsSummary;
  records: ScanRecord[];
}

export interface ScanMutationResult {
  record: ScanRecord;
  palletView: PalletView;
}

export interface CreateOrderInput {
  orderNo: string;
}

export interface ScanInput {
  barcode: string;
  palletNo: number;
  scannedBy: number | null;
  scannedByName: string | null;
}

export interface UpdateOrderStatusInput {
  scanStatus: OrderScanStatus;
}

export interface WdtCargoSummary {
  cargoId: number;
  billNo: string;
  houseBillNo: string | null;
  transportMode: string | null;
  customerName: string | null;
  forecastPieces: number | null;
  stockPieces: number | null;
  stockPallets: number | null;
  physicalStatus: string | null;
  scanCount: number | null;
  scanStatus: WdtCargoScanStatus;
}

export interface WdtOperator {
  userId: number;
  name: string;
  email: string | null;
  role: string | null;
}

export interface ImportWdtCargoInput {
  cargoId: number;
}

export interface UploadOrderToWdtInput {
  scannedBy: number | null;
  scannedByName: string | null;
  notes?: string;
}

export interface WdtUploadRecord {
  id: number;
  cargoId: number;
  billNo: string;
  scannedByName: string | null;
  fileName: string;
  fileSize: number;
  barcodeCount: number;
  scanType: string;
  status: WdtUploadRecordStatus;
  scannedAt: string;
}
