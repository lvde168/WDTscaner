import { Navigate, Route, Routes } from 'react-router-dom';
import { OperatorSelectPage } from './pages/OperatorSelectPage';
import { OrderManagementPage } from './pages/OrderManagementPage';
import { ScanPage } from './pages/ScanPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<OperatorSelectPage />} />
      <Route path="/orders" element={<OrderManagementPage />} />
      <Route path="/orders/:orderId" element={<ScanPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
