import { wdtSyncService } from './wdtSyncService.js';

const WDT_SYNC_INTERVAL_MS = 5 * 60 * 1000;

let isSyncing = false;

async function runScheduledSync(reason: string) {
  if (isSyncing) {
    return;
  }

  isSyncing = true;
  try {
    const result = await wdtSyncService.syncPendingCargos();
    console.log(
      `[WDT sync] ${reason}: synced ${result.orders.length} pending orders, removed ${result.removedCount} stale orders.`,
    );
  } catch (error) {
    console.error('[WDT sync] failed:', error);
  } finally {
    isSyncing = false;
  }
}

export function startWdtSyncScheduler() {
  void runScheduledSync('startup');
  const timer = setInterval(() => {
    void runScheduledSync('interval');
  }, WDT_SYNC_INTERVAL_MS);

  timer.unref?.();
}
