import type { ScanRecord } from '@shared/types';
import { Minus } from 'lucide-react';

interface ScanRecordRowProps {
  record: ScanRecord;
  onDelete: () => void;
  isFreshValid?: boolean;
  disableDelete?: boolean;
}

export function ScanRecordRow({ record, onDelete, isFreshValid = false, disableDelete = false }: ScanRecordRowProps) {
  const compactClass = record.barcode.length > 24 ? 'record-barcode record-barcode-compact' : 'record-barcode';
  const stateClass = record.status === 'duplicate'
    ? 'record-row is-duplicate'
    : record.status === 'invalid'
      ? 'record-row is-invalid'
      : isFreshValid
        ? 'record-row is-valid-flash'
        : 'record-row';
  const badgeLabel = record.status === 'duplicate' ? 'Dup' : record.status === 'invalid' ? 'Invalid' : '';

  return (
    <div className={stateClass}>
      <div className="record-main">
        <span className={compactClass}>{record.barcode}</span>
        {badgeLabel ? <span className="record-badge">{badgeLabel}</span> : null}
      </div>
      <button
        type="button"
        className="icon-btn icon-btn-danger"
        aria-label={`Delete ${record.barcode}`}
        onClick={onDelete}
        disabled={disableDelete}
      >
        <Minus size={16} />
      </button>
    </div>
  );
}
