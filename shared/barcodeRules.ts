import type { CarrierCode } from './types.js';

export interface BarcodeRule {
  carrier: Exclude<CarrierCode, 'Unknown'>;
  test: (barcode: string) => boolean;
}

export const barcodeRules: BarcodeRule[] = [
  {
    carrier: 'UPS',
    test: (barcode) => /^1Z[0-9A-Z]{16}$/.test(barcode.trim().toUpperCase()),
  },
  {
    carrier: 'FedEx',
    test: (barcode) => /^96\d{32}$/.test(barcode.trim()),
  },
];

export function classifyBarcode(barcode: string): CarrierCode {
  const normalized = barcode.trim().toUpperCase();

  for (const rule of barcodeRules) {
    if (rule.test(normalized)) {
      return rule.carrier;
    }
  }

  return 'Unknown';
}
