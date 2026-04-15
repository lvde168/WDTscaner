import type { OrderSummary } from '@shared/types';
import { FileSpreadsheet, Trash2 } from 'lucide-react';
import { compactCarrierCounts, formatShortDate, getOrderTargetTotal } from '../utils/format';

interface OrderRowProps {
  order: OrderSummary;
  onOpen: () => void;
  onExport: () => void;
  onDelete: () => void;
}

export function OrderRow({ order, onOpen, onExport, onDelete }: OrderRowProps) {
  const carrierCounts = compactCarrierCounts(order.stats.carrierCounts);
  const showWmsStatus = Boolean(order.externalCargoId && !(order.scanStatus === 'completed' && order.uploadedToWdt));
  const displayOrderNo = order.orderNo.replace(/-/g, '');
  const targetTotal = getOrderTargetTotal({
    stockPieces: order.stockPieces,
    forecastPieces: order.forecastPieces,
  });
  const statusLabel = order.scanStatus === 'completed'
    ? (order.uploadedToWdt ? 'Done Upload' : 'Done')
    : 'Scan';
  const handleKeyboardOpen = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen();
    }
  };

  return (
    <div
      className="order-row"
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={handleKeyboardOpen}
    >
      <span className="order-row-main">
        <span className="order-row-top">
          <span className="order-no">{displayOrderNo}</span>
          <span className={`order-status order-status-${order.uploadedToWdt ? 'uploaded' : order.scanStatus}`}>{statusLabel}</span>
        </span>
        <span className="order-row-meta">
          <span className="order-date">{formatShortDate(order.lastScannedAt ?? order.createdAt)}</span>
          <span className="order-progress">
            <span className="order-total">{order.stats.total}</span>
            <span className="order-total-separator">/</span>
            <span>{targetTotal}</span>
          </span>
          {showWmsStatus ? <span className="order-status order-status-wdt">WMS:{order.wdtScanStatus ?? 'pending'}</span> : null}
          <span className="order-carriers">
            {carrierCounts.map((item) => (
              <span key={item.label} className="carrier-chip">{item.label}:{item.value}</span>
            ))}
          </span>
        </span>
      </span>
      <span
        className="order-actions"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <button type="button" className="icon-btn" aria-label={`Export ${order.orderNo}`} onClick={onExport}>
          <FileSpreadsheet size={16} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-danger"
          aria-label={`Delete ${order.orderNo}`}
          onClick={onDelete}
          disabled={order.scanStatus === 'completed'}
        >
          <Trash2 size={16} />
        </button>
      </span>
    </div>
  );
}
