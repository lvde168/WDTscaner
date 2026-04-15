import { db } from './database.js';

export function migrateDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_no TEXT NOT NULL UNIQUE,
      scan_status TEXT NOT NULL DEFAULT 'scanning',
      external_cargo_id INTEGER,
      bill_no TEXT,
      house_bill_no TEXT,
      customer_name TEXT,
      transport_mode TEXT,
      forecast_pieces INTEGER,
      stock_pieces INTEGER,
      stock_pallets INTEGER,
      physical_status TEXT,
      wdt_scan_count INTEGER,
      wdt_scan_status TEXT,
      uploaded_to_wdt INTEGER NOT NULL DEFAULT 0,
      last_uploaded_at TEXT,
      last_upload_status TEXT,
      last_upload_file_name TEXT,
      last_uploaded_by_name TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pallets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      pallet_no INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(order_id, pallet_no),
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS scan_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      pallet_id INTEGER NOT NULL,
      barcode TEXT NOT NULL,
      carrier TEXT NOT NULL,
      record_status TEXT NOT NULL,
      scanned_at TEXT NOT NULL,
      scanned_by INTEGER,
      scanned_by_name TEXT,
      deleted_at TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (pallet_id) REFERENCES pallets(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_orders_order_no ON orders(order_no);
    CREATE INDEX IF NOT EXISTS idx_pallets_order_id ON pallets(order_id);
    CREATE INDEX IF NOT EXISTS idx_scan_records_order_barcode ON scan_records(order_id, barcode);
    CREATE INDEX IF NOT EXISTS idx_scan_records_pallet_id ON scan_records(pallet_id);
    CREATE INDEX IF NOT EXISTS idx_scan_records_status ON scan_records(record_status, deleted_at);
  `);

  const orderColumns = db.prepare(`PRAGMA table_info(orders)`).all() as Array<{ name: string }>;
  const hasScanStatus = orderColumns.some((column) => column.name === 'scan_status');
  if (!hasScanStatus) {
    db.exec(`ALTER TABLE orders ADD COLUMN scan_status TEXT NOT NULL DEFAULT 'scanning';`);
  }

  const orderColumnDefinitions: Array<[string, string]> = [
    ['external_cargo_id', 'INTEGER'],
    ['bill_no', 'TEXT'],
    ['house_bill_no', 'TEXT'],
    ['customer_name', 'TEXT'],
    ['transport_mode', 'TEXT'],
    ['forecast_pieces', 'INTEGER'],
    ['stock_pieces', 'INTEGER'],
    ['stock_pallets', 'INTEGER'],
    ['physical_status', 'TEXT'],
    ['wdt_scan_count', 'INTEGER'],
    ['wdt_scan_status', 'TEXT'],
    ['uploaded_to_wdt', 'INTEGER NOT NULL DEFAULT 0'],
    ['last_uploaded_at', 'TEXT'],
    ['last_upload_status', 'TEXT'],
    ['last_upload_file_name', 'TEXT'],
    ['last_uploaded_by_name', 'TEXT'],
  ];

  for (const [name, definition] of orderColumnDefinitions) {
    if (!orderColumns.some((column) => column.name === name)) {
      db.exec(`ALTER TABLE orders ADD COLUMN ${name} ${definition};`);
    }
  }

  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_external_cargo_id
    ON orders(external_cargo_id)
    WHERE external_cargo_id IS NOT NULL;
  `);

  const scanRecordColumns = db.prepare(`PRAGMA table_info(scan_records)`).all() as Array<{ name: string }>;
  const scanRecordColumnDefinitions: Array<[string, string]> = [
    ['scanned_by', 'INTEGER'],
    ['scanned_by_name', 'TEXT'],
  ];

  for (const [name, definition] of scanRecordColumnDefinitions) {
    if (!scanRecordColumns.some((column) => column.name === name)) {
      db.exec(`ALTER TABLE scan_records ADD COLUMN ${name} ${definition};`);
    }
  }
}
