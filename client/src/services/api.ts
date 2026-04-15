import type {
  CreateOrderInput,
  OrderScanStatus,
  OrderSummary,
  PalletView,
  ScanInput,
  ScanMutationResult,
  UploadOrderToWdtInput,
  WdtOperator,
  WdtUploadRecord,
} from '@shared/types';

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = 'Request failed.';
    try {
      const json = (await response.json()) as { error?: string };
      message = json.error ?? message;
    } catch {
      // Ignore JSON parsing issues for non-JSON error responses.
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const json = (await response.json()) as { data: T };
  return json.data;
}

export const api = {
  listOrders(search?: string) {
    const query = search?.trim() ? `?q=${encodeURIComponent(search.trim())}` : '';
    return request<OrderSummary[]>(`/api/orders${query}`);
  },
  createOrder(payload: CreateOrderInput) {
    return request<OrderSummary>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  deleteOrder(orderId: number) {
    return request<void>(`/api/orders/${orderId}`, { method: 'DELETE' });
  },
  updateOrder(orderId: number, orderNo: string) {
    return request<OrderSummary>(`/api/orders/${orderId}`, {
      method: 'PATCH',
      body: JSON.stringify({ orderNo }),
    });
  },
  listWdtOperators() {
    return request<WdtOperator[]>('/api/wdt/operators');
  },
  syncWdtCargos() {
    return request<{ orders: OrderSummary[]; removedCount: number; syncedAt: string }>('/api/wdt/sync-cargos', {
      method: 'POST',
    });
  },
  importWdtCargo(cargoId: number) {
    return request<OrderSummary>('/api/wdt/import-cargo', {
      method: 'POST',
      body: JSON.stringify({ cargoId }),
    });
  },
  updateOrderStatus(orderId: number, scanStatus: OrderScanStatus) {
    return request<OrderSummary>(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ scanStatus }),
    });
  },
  getPalletView(orderId: number, palletNo: number) {
    return request<PalletView>(`/api/orders/${orderId}/pallets/${palletNo}/records`);
  },
  scan(orderId: number, payload: ScanInput) {
    return request<ScanMutationResult>(`/api/orders/${orderId}/scan`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  deleteScanRecord(recordId: number) {
    return request<PalletView>(`/api/scan-records/${recordId}`, { method: 'DELETE' });
  },
  uploadOrderToWdt(orderId: number, payload: UploadOrderToWdtInput) {
    return request<{ order: OrderSummary; uploadRecord: WdtUploadRecord }>(`/api/orders/${orderId}/wdt-upload`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  async downloadOrderExport(orderId: number, orderNo: string, scannerName?: string) {
    const query = scannerName?.trim() ? `?scannerName=${encodeURIComponent(scannerName.trim())}` : '';
    const response = await fetch(`/api/orders/${orderId}/export${query}`);
    if (!response.ok) {
      throw new ApiError('Export failed.', response.status);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `order-${orderNo}.xlsx`;
    anchor.click();
    URL.revokeObjectURL(url);
  },
};

export { ApiError };
