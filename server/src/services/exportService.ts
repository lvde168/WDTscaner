import ExcelJS from 'exceljs';
import type { CarrierCode } from '../../../shared/types.js';
import { getOrderSummary, listExportRows } from '../repositories/orderRepository.js';

const carrierSheets: CarrierCode[] = ['FedEx', 'UPS', 'USPS', 'Unknown'];

function applySheetLayout(sheet: ExcelJS.Worksheet, scannerName?: string) {
  if (scannerName) {
    sheet.insertRow(1, ['Scanner', scannerName]);
    sheet.insertRow(2, []);
  }

  sheet.columns = [
    { header: 'Barcode', key: 'barcode', width: 38 },
    { header: 'Order No', key: 'orderNo', width: 20 },
    { header: 'Carrier', key: 'carrier', width: 14 },
    { header: 'Pallet No', key: 'palletNo', width: 12 },
    { header: 'Scanned At', key: 'scannedAt', width: 26 },
    { header: 'Scanner', key: 'scannedByName', width: 18 },
  ];

  const headerRowIndex = scannerName ? 3 : 1;
  sheet.getRow(headerRowIndex).font = { bold: true };
  sheet.views = [{ state: 'frozen', ySplit: headerRowIndex }];
}

export async function buildOrderWorkbook(orderId: number, scannerName?: string): Promise<Buffer> {
  const order = getOrderSummary(orderId);
  const rows = listExportRows(orderId);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Codex Warehouse PDA';
  workbook.created = new Date();

  for (const carrier of carrierSheets) {
    const carrierRows = rows.filter((row) => row.carrier === carrier);
    if (!carrierRows.length) {
      continue;
    }

    const sheet = workbook.addWorksheet(carrier);
    applySheetLayout(sheet, scannerName);
    sheet.addRows(carrierRows);
  }

  if (!workbook.worksheets.length) {
    const sheet = workbook.addWorksheet('FedEx');
    applySheetLayout(sheet, scannerName);
  }

  workbook.subject = `Order export ${order.orderNo}`;
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
