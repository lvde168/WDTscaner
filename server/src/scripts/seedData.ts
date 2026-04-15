import { db } from '../data/database.js';
import { createOrder, scanIntoOrder } from '../repositories/orderRepository.js';

function insertDemoData() {
  const orderOne = createOrder('99432686813');
  const orderTwo = createOrder('99432686814');
  const orderThree = createOrder('99432681234');

  scanIntoOrder(orderOne.id, 1, '9600000000000000000000000000000001');
  scanIntoOrder(orderOne.id, 1, '9600000000000000000000000000000002');
  scanIntoOrder(orderOne.id, 2, '9600000000000000000000000000000002');
  scanIntoOrder(orderOne.id, 2, 'BAD-CODE-001');

  scanIntoOrder(orderTwo.id, 1, '9600000000000000000000000000000003');
  scanIntoOrder(orderTwo.id, 1, '9600000000000000000000000000000004');

  scanIntoOrder(orderThree.id, 1, '9600000000000000000000000000000005');
}

export function seedDatabaseIfEmpty(): void {
  const row = db.prepare('SELECT COUNT(*) AS count FROM orders').get() as { count: number } | undefined;
  if (Number(row?.count ?? 0) > 0) {
    return;
  }

  insertDemoData();
}

export function reseedDatabase(): void {
  db.exec('DELETE FROM scan_records; DELETE FROM pallets; DELETE FROM orders;');
  insertDemoData();
}
