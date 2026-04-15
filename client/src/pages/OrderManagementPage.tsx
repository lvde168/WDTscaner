import { useCallback, useEffect, useMemo, useState } from 'react';
import { LogOut, Plus, Search, UserRound } from 'lucide-react';
import type { OrderSummary } from '@shared/types';
import { useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { FullscreenButton } from '../components/FullscreenButton';
import { OrderRow } from '../components/OrderRow';
import { StatusBanner } from '../components/StatusBanner';
import { useFullscreen } from '../hooks/useFullscreen';
import { api, ApiError } from '../services/api';
import { clearCurrentOperator, getCurrentOperator } from '../services/operatorSession';
import { audioAlerts } from '../utils/sound';

export function OrderManagementPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [currentOperatorName, setCurrentOperatorName] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<OrderSummary | null>(null);
  const { isFullscreen, label, toggleFullscreen } = useFullscreen();

  const loadOrders = useCallback(async (search?: string) => {
    setLoading(true);
    try {
      const data = await api.listOrders(search);
      setOrders(data);
      setMessage(null);
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const operator = getCurrentOperator();
    if (!operator) {
      navigate('/', { replace: true });
      return;
    }
    setCurrentOperatorName(operator.name);
    void loadOrders();
  }, [loadOrders, navigate]);

  const handleSearch = async () => {
    setSearchValue(inputValue.trim());
    await loadOrders(inputValue.trim());
  };

  const handleCreate = async () => {
    const orderNo = inputValue.trim();
    if (!orderNo) {
      setMessage('Enter an order number before creating.');
      return;
    }

    try {
      const order = await api.createOrder({ orderNo });
      audioAlerts.unlock();
      setInputValue('');
      setSearchValue('');
      await loadOrders();
      navigate(`/orders/${order.id}`);
    } catch (error) {
      setMessage(error instanceof ApiError ? error.message : 'Unable to create the order.');
    }
  };

  const filteredHint = useMemo(() => {
    if (!searchValue) {
      return `${orders.length} orders`;
    }
    return `${orders.length} matches for ${searchValue}`;
  }, [orders.length, searchValue]);

  return (
    <div className="page-shell">
      <section className="panel panel-sticky toolbar-panel">
        <div className="page-heading">
          <div>
            <p className="eyebrow">Warehouse PDA</p>
            <h1>Order Management</h1>
            <div className="scanner-chip">
              <UserRound size={14} />
              <span>{currentOperatorName}</span>
            </div>
          </div>
          <div className="header-actions">
            <span className="summary-chip">{filteredHint}</span>
            <FullscreenButton isFullscreen={isFullscreen} label={label} onToggle={toggleFullscreen} />
            <button
              type="button"
              className="btn btn-secondary btn-inline"
              onClick={() => {
                clearCurrentOperator();
                navigate('/');
              }}
            >
              <LogOut size={16} />
              <span>Change</span>
            </button>
          </div>
        </div>
        <div className="toolbar-row">
          <input
            className="compact-input"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            onFocus={() => audioAlerts.unlock()}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void handleSearch();
              }
            }}
            placeholder="Enter or scan order number"
          />
          <button type="button" className="icon-btn icon-btn-primary" aria-label="Search orders" onClick={() => void handleSearch()}>
            <Search size={16} />
          </button>
          <button type="button" className="icon-btn icon-btn-primary" aria-label="Create order" onClick={() => void handleCreate()}>
            <Plus size={16} />
          </button>
        </div>
        {message ? <StatusBanner kind="error" message={message} /> : null}
      </section>

      <section className="panel list-panel">
        {loading ? <div className="empty-panel">Loading orders...</div> : null}
        {!loading && orders.length === 0 ? <div className="empty-panel">No orders found.</div> : null}
        {!loading && orders.length > 0 ? (
          <div className="order-list">
            {orders.map((order) => (
              <OrderRow
                key={order.id}
                order={order}
                onOpen={() => navigate(`/orders/${order.id}`)}
                onExport={() => void api.downloadOrderExport(order.id, order.orderNo, currentOperatorName)}
                onDelete={() => setPendingDelete(order)}
              />
            ))}
          </div>
        ) : null}
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete order"
        description={`Delete order ${pendingDelete?.orderNo ?? ''}? Related scan records will also be deleted.`}
        confirmLabel="Delete"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) {
            return;
          }
          void api.deleteOrder(pendingDelete.id)
            .then(() => loadOrders(searchValue))
            .catch((error: unknown) => {
              setMessage(error instanceof ApiError ? error.message : 'Unable to delete the order.');
            })
            .finally(() => setPendingDelete(null));
        }}
      />
    </div>
  );
}
