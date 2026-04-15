import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, UserRound } from 'lucide-react';
import type { PalletView } from '@shared/types';
import { useNavigate, useParams } from 'react-router-dom';
import { FullscreenButton } from '../components/FullscreenButton';
import { ScanRecordRow } from '../components/ScanRecordRow';
import { StatusBanner } from '../components/StatusBanner';
import { useFullscreen } from '../hooks/useFullscreen';
import { api, ApiError } from '../services/api';
import { getCurrentOperator } from '../services/operatorSession';
import { expandedCarrierCounts, getOrderTargetTotal } from '../utils/format';
import { audioAlerts } from '../utils/sound';

export function ScanPage() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const orderNumericId = Number(orderId);
  const [palletNo, setPalletNo] = useState(1);
  const [barcode, setBarcode] = useState('');
  const [view, setView] = useState<PalletView | null>(null);
  const [currentOperatorName, setCurrentOperatorName] = useState('');
  const [currentOperatorId, setCurrentOperatorId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [uploadingWdt, setUploadingWdt] = useState(false);
  const [freshValidRecordId, setFreshValidRecordId] = useState<number | null>(null);
  const { isFullscreen, label, toggleFullscreen } = useFullscreen();
  const flashTimerRef = useRef<number | null>(null);
  const scannerInputRef = useRef<HTMLInputElement | null>(null);
  const scannerBufferRef = useRef('');
  const scanAutoSubmitTimerRef = useRef<number | null>(null);
  const lastSubmittedRef = useRef<{ code: string; at: number } | null>(null);

  const resetFreshValidFlash = useCallback((recordId?: number) => {
    if (flashTimerRef.current) {
      window.clearTimeout(flashTimerRef.current);
    }

    if (typeof recordId !== 'number') {
      setFreshValidRecordId(null);
      flashTimerRef.current = null;
      return;
    }

    setFreshValidRecordId(recordId);
    flashTimerRef.current = window.setTimeout(() => {
      setFreshValidRecordId((current) => (current === recordId ? null : current));
      flashTimerRef.current = null;
    }, 2000);
  }, []);

  const loadView = useCallback(async (nextPallet: number) => {
    if (!Number.isFinite(orderNumericId)) {
      return;
    }

    setLoading(true);
    try {
      const payload = await api.getPalletView(orderNumericId, nextPallet);
      setView(payload);
      setLoadError(null);
      if (payload.order.scanStatus === 'completed') {
        setBarcode('');
      }
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : 'Unable to load this order.');
    } finally {
      setLoading(false);
    }
  }, [orderNumericId]);

  useEffect(() => {
    const operator = getCurrentOperator();
    if (!operator) {
      navigate('/', { replace: true });
      return;
    }
    setCurrentOperatorName(operator.name);
    setCurrentOperatorId(operator.wdtUserId ?? null);
  }, [navigate]);

  useEffect(() => {
    void loadView(palletNo);
  }, [loadView, palletNo]);

  useEffect(() => () => {
    if (flashTimerRef.current) {
      window.clearTimeout(flashTimerRef.current);
    }
    if (scanAutoSubmitTimerRef.current) {
      window.clearTimeout(scanAutoSubmitTimerRef.current);
    }
  }, []);

  const carrierStats = useMemo(
    () => (view ? expandedCarrierCounts(view.palletStats).filter((item) => item.value > 0) : []),
    [view],
  );
  const handleSubmit = useCallback(async (barcodeOverride?: string) => {
    const nextBarcode = (barcodeOverride ?? barcode).trim();
    if (!nextBarcode || !Number.isFinite(orderNumericId) || view?.order.scanStatus === 'completed') {
      return;
    }

    audioAlerts.unlock();

    try {
      const result = await api.scan(orderNumericId, {
        barcode: nextBarcode,
        palletNo,
        scannedBy: currentOperatorId,
        scannedByName: currentOperatorName || null,
      });
      setView(result.palletView);
      setBarcode('');
      setLoadError(null);

      if (result.record.status === 'duplicate') {
        audioAlerts.playWarning();
        resetFreshValidFlash();
      } else if (result.record.status === 'invalid') {
        audioAlerts.playWarning();
        resetFreshValidFlash();
      } else {
        audioAlerts.playSuccess();
        resetFreshValidFlash(result.record.id);
      }
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : 'Unable to save the scan.');
    }
  }, [barcode, currentOperatorId, currentOperatorName, orderNumericId, palletNo, resetFreshValidFlash, view?.order.scanStatus]);

  const clearScannerCapture = useCallback(() => {
    scannerBufferRef.current = '';
    setBarcode('');
    if (scannerInputRef.current) {
      scannerInputRef.current.value = '';
    }
  }, []);

  const submitScannerValue = useCallback((rawBarcode: string) => {
    const nextBarcode = rawBarcode.trim();
    if (!nextBarcode) {
      clearScannerCapture();
      return;
    }

    if (scanAutoSubmitTimerRef.current) {
      window.clearTimeout(scanAutoSubmitTimerRef.current);
      scanAutoSubmitTimerRef.current = null;
    }

    const now = Date.now();
    const lastSubmitted = lastSubmittedRef.current;
    if (lastSubmitted && lastSubmitted.code === nextBarcode && now - lastSubmitted.at < 800) {
      clearScannerCapture();
      return;
    }

    lastSubmittedRef.current = { code: nextBarcode, at: now };
    clearScannerCapture();
    void handleSubmit(nextBarcode);
  }, [clearScannerCapture, handleSubmit]);

  const queueScannerAutoSubmit = useCallback((rawBarcode: string) => {
    const nextBarcode = rawBarcode.trim();
    scannerBufferRef.current = nextBarcode;
    setBarcode(nextBarcode);

    if (scanAutoSubmitTimerRef.current) {
      window.clearTimeout(scanAutoSubmitTimerRef.current);
    }

    // Some PDA scan engines inject text without an Enter suffix. Submit after
    // a short quiet period so those devices still scan hands-free.
    if (nextBarcode.length >= 4) {
      scanAutoSubmitTimerRef.current = window.setTimeout(() => {
        submitScannerValue(scannerBufferRef.current);
      }, 280);
    }
  }, [submitScannerValue]);

  const handleDeleteRecord = async (recordId: number) => {
    try {
      const payload = await api.deleteScanRecord(recordId);
      setView(payload);
      resetFreshValidFlash();
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : 'Unable to delete that record.');
    }
  };

  const handleSwitchPallet = (nextPallet: number) => {
    resetFreshValidFlash();
    setPalletNo(nextPallet);
  };

  const handleToggleOrderStatus = async () => {
    if (!view) {
      return;
    }

    const nextStatus = view.order.scanStatus === 'completed' ? 'scanning' : 'completed';

    try {
      const updatedOrder = await api.updateOrderStatus(view.order.id, nextStatus);
      if (nextStatus === 'completed') {
        setBarcode('');
        if (view.order.externalCargoId) {
          setUploadingWdt(true);
          try {
            const result = await api.uploadOrderToWdt(view.order.id, {
              scannedBy: currentOperatorId,
              scannedByName: currentOperatorName || null,
              notes: `PDA upload for ${view.order.orderNo}`,
            });
            setUploadMessage(`Uploaded to WMS as ${result.uploadRecord.status}.`);
          } catch (error) {
            setUploadMessage(error instanceof ApiError ? error.message : 'Order completed, but WMS upload failed.');
          } finally {
            setUploadingWdt(false);
          }
        } else {
          setUploadMessage('Order completed.');
        }
      } else {
        setUploadMessage(null);
      }
      if (updatedOrder.scanStatus === 'completed') {
        setBarcode('');
      }
      await loadView(palletNo);
      setLoadError(null);
    } catch (error) {
      setLoadError(error instanceof ApiError ? error.message : 'Unable to update this order.');
    }
  };

  const isCompleted = view?.order.scanStatus === 'completed';
  const targetTotal = getOrderTargetTotal({
    stockPieces: view?.order.stockPieces ?? null,
    forecastPieces: view?.order.forecastPieces ?? null,
  });

  const focusScannerInput = useCallback(() => {
    if (!isCompleted && !uploadingWdt) {
      scannerInputRef.current?.focus({ preventScroll: true });
    }
  }, [isCompleted, uploadingWdt]);

  useEffect(() => {
    if (!view || isCompleted || uploadingWdt) {
      return undefined;
    }

    const input = scannerInputRef.current;
    input?.setAttribute('inputmode', 'none');
    input?.setAttribute('virtualkeyboardpolicy', 'manual');

    const timer = window.setTimeout(focusScannerInput, 80);
    const interval = window.setInterval(() => {
      if (document.activeElement !== scannerInputRef.current) {
        focusScannerInput();
      }
    }, 1200);

    window.addEventListener('focus', focusScannerInput);
    document.addEventListener('visibilitychange', focusScannerInput);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      window.removeEventListener('focus', focusScannerInput);
      document.removeEventListener('visibilitychange', focusScannerInput);
    };
  }, [focusScannerInput, isCompleted, uploadingWdt, view]);

  useEffect(() => {
    if (!view || isCompleted || uploadingWdt) {
      return undefined;
    }

    const handleScannerKey = (event: KeyboardEvent) => {
      const activeElement = document.activeElement;
      if (
        (activeElement instanceof HTMLInputElement && activeElement !== scannerInputRef.current)
        || activeElement instanceof HTMLTextAreaElement
        || activeElement instanceof HTMLSelectElement
        || (activeElement instanceof HTMLElement && activeElement.isContentEditable)
      ) {
        return;
      }

      if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
      }

      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        submitScannerValue(scannerBufferRef.current || barcode);
        return;
      }

      if (event.key === 'Backspace') {
        event.preventDefault();
        queueScannerAutoSubmit(scannerBufferRef.current.slice(0, -1));
        return;
      }

      if (event.key.length === 1) {
        if (activeElement === scannerInputRef.current) {
          return;
        }
        event.preventDefault();
        queueScannerAutoSubmit(`${scannerBufferRef.current}${event.key}`);
      }
    };

    window.addEventListener('keydown', handleScannerKey);
    return () => window.removeEventListener('keydown', handleScannerKey);
  }, [barcode, isCompleted, queueScannerAutoSubmit, submitScannerValue, uploadingWdt, view]);

  if (!Number.isFinite(orderNumericId)) {
    return <div className="page-shell"><div className="empty-panel">Invalid order.</div></div>;
  }

  return (
    <div className="page-shell scan-shell">
      <section className="panel panel-sticky scan-header-panel">
        <div className="scan-header-row">
          <div className="header-actions">
            <button type="button" className="btn btn-secondary btn-inline" onClick={() => navigate('/orders')}>
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <FullscreenButton isFullscreen={isFullscreen} label={label} onToggle={toggleFullscreen} />
            <button type="button" className="btn btn-secondary btn-inline" disabled={!view || uploadingWdt} onClick={() => void handleToggleOrderStatus()}>
              <span>{uploadingWdt ? 'Uploading' : (isCompleted ? 'Edit' : 'Complete')}</span>
            </button>
          </div>
          <div className="scan-ready-box" aria-live="polite">
            <span className="scan-ready-dot" />
            <span>Ready to scan</span>
          </div>
        </div>
        {uploadMessage ? <StatusBanner kind={uploadMessage.startsWith('Uploaded') ? 'success' : 'warning'} message={uploadMessage} /> : null}

        <div className="order-info-panel">
          <div className="order-scanner-info">
            <UserRound size={14} />
            <span>{currentOperatorName || 'Scanner'}</span>
          </div>
          <span className="scan-order-compact">
            <strong>{view?.order.orderNo ?? 'Loading...'}</strong>
          </span>
          <span className="order-progress order-progress-strong">
            <span className="order-global-count">{view?.orderStats.total ?? 0}</span>
            <span className="order-total-separator">/</span>
            <span>{targetTotal}</span>
          </span>
        </div>

        <div className="scan-capture-row">
          <input
            ref={scannerInputRef}
            className="scan-capture-input"
            value={barcode}
            onChange={(event) => queueScannerAutoSubmit(event.currentTarget.value)}
            onPaste={(event) => {
              window.setTimeout(() => queueScannerAutoSubmit(event.currentTarget.value), 0);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === 'Tab') {
                event.preventDefault();
                event.stopPropagation();
                submitScannerValue(event.currentTarget.value || scannerBufferRef.current || barcode);
              }
            }}
            inputMode="none"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            autoCorrect="off"
            placeholder={isCompleted ? 'Completed' : 'Scan barcode'}
            disabled={isCompleted || uploadingWdt}
          />
        </div>

        <div className="pallet-compact-row">
          <button type="button" className="icon-btn" disabled={palletNo <= 1} aria-label="Previous pallet" onClick={() => void handleSwitchPallet(palletNo - 1)}>
            <ChevronLeft size={16} />
          </button>
          <div className="pallet-compact-main">
            <span className="pallet-label">Pallet {palletNo}</span>
            <span className="stat-pill">OU: {view?.palletOrderStats.total ?? 0}</span>
            <span className="stat-pill stat-pill-green">PU: {view?.palletStats.total ?? 0}</span>
            {carrierStats.map((item) => (
              <span key={item.label} className="stat-pill">
                {item.label}: {item.value}
              </span>
            ))}
          </div>
          <button type="button" className="icon-btn" aria-label="Next pallet" onClick={() => void handleSwitchPallet(palletNo + 1)}>
            <ChevronRight size={16} />
          </button>
        </div>

      </section>

      <section className="panel list-panel records-panel">
        {loading ? <div className="empty-panel">Loading pallet records...</div> : null}
        {!loading && loadError ? <div className="empty-panel">{loadError}</div> : null}
        {!loading && view && view.records.length === 0 ? <div className="empty-panel">No scans on this pallet yet.</div> : null}
        {!loading && !loadError && view && view.records.length > 0 ? (
          <div className="record-list">
            {view.records.map((record) => (
              <ScanRecordRow
                key={record.id}
                record={record}
                isFreshValid={record.status === 'valid' && record.id === freshValidRecordId}
                disableDelete={isCompleted}
                onDelete={() => void handleDeleteRecord(record.id)}
              />
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
