import type { WdtCargoScanStatus, WdtUploadRecordStatus } from '../../../../shared/types.js';

export interface WdtCargoApiItem {
  cargo_id: number;
  bill_no: string;
  house_bill_no: string | null;
  transport_mode: string | null;
  customer_name: string | null;
  forecast_pieces: number | null;
  stock_pieces: number | null;
  stock_pallets: number | null;
  physical_status: string | null;
  scan_count: number | null;
  scan_status: WdtCargoScanStatus;
}

export interface WdtCargosResponse {
  items: WdtCargoApiItem[];
  total: number;
}

export interface WdtOperatorApiItem {
  user_id: number;
  name: string;
  email: string | null;
  role: string | null;
}

export interface WdtOperatorsResponse {
  items: WdtOperatorApiItem[];
  total: number;
}

export interface WdtUploadResponse {
  id: number;
  cargo_id: number;
  bill_no: string;
  scanned_by_name: string | null;
  file_name: string;
  file_size: number;
  barcode_count: number;
  scan_type: string;
  status: WdtUploadRecordStatus;
  scanned_at: string;
}
