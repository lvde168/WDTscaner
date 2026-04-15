import { env } from '../../config/env.js';
import { AppError } from '../../utils/errors.js';
import type { WdtCargosResponse, WdtOperatorsResponse, WdtUploadResponse } from './types.js';

function getHeaders(contentType?: string) {
  if (!env.wdtApiKey) {
    throw new AppError('WDT API is not configured.', 503);
  }

  return {
    'X-API-Key': env.wdtApiKey,
    ...(contentType ? { 'Content-Type': contentType } : {}),
  };
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text();
    throw new AppError(text || `WDT request failed with status ${response.status}.`, response.status >= 400 && response.status < 500 ? response.status : 502);
  }

  return response.json() as Promise<T>;
}

export async function listWdtCargos() {
  const response = await fetch(`${env.wdtApiBaseUrl}/scan/cargos`, {
    headers: getHeaders(),
  });

  return parseResponse<WdtCargosResponse>(response);
}

export async function listWdtOperators() {
  const response = await fetch(`${env.wdtApiBaseUrl}/scan/operators`, {
    headers: getHeaders(),
  });

  return parseResponse<WdtOperatorsResponse>(response);
}

export async function uploadWdtScanFile(input: {
  cargoId: number;
  fileName: string;
  fileBuffer: Buffer;
  scannedBy: number | null;
  scannedByName: string | null;
  barcodeCount: number;
  status: 'complete' | 'partial';
  notes?: string;
}) {
  const formData = new FormData();
  const fileBytes = new Uint8Array(input.fileBuffer);
  const file = new Blob([fileBytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  formData.set('file', file, input.fileName);
  if (typeof input.scannedBy === 'number') {
    formData.set('scanned_by', String(input.scannedBy));
  }
  if (input.scannedByName?.trim()) {
    formData.set('scanned_by_name', input.scannedByName.trim());
  }
  formData.set('barcode_count', String(input.barcodeCount));
  formData.set('scan_type', 'barcode');
  formData.set('status', input.status);
  if (input.notes?.trim()) {
    formData.set('notes', input.notes.trim());
  }

  const response = await fetch(`${env.wdtApiBaseUrl}/scan/${input.cargoId}/upload`, {
    method: 'POST',
    headers: getHeaders(),
    body: formData,
  });

  return parseResponse<WdtUploadResponse>(response);
}
