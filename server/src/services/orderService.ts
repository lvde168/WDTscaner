import { createOrder, deleteOrder, getPalletView, listOrders, scanIntoOrder, updateOrderNumber, updateOrderScanStatus } from '../repositories/orderRepository.js';

export const orderService = {
  listOrders,
  createOrder,
  deleteOrder,
  getPalletView,
  scanIntoOrder,
  updateOrderScanStatus,
  updateOrderNumber,
};
