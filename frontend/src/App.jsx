import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LandingPage       from './pages/customer/LandingPage';
import MenuPage          from './pages/customer/MenuPage';
import CartPage          from './pages/customer/CartPage';
import OrderStatus       from './pages/customer/OrderStatus';
import QRScanner         from './pages/customer/QRScanner';
import AdminLayout       from './pages/admin/AdminLayout';
import Dashboard         from './pages/admin/Dashboard';
import KitchenDisplay     from './pages/admin/KitchenDisplay';
import Login              from './pages/admin/Login';
import MenuManagement     from './pages/admin/MenuManagement';
import CategoryManagement from './pages/admin/CategoryManagement';
import TableManagement    from './pages/admin/TableManagement';
import SalesReport        from './pages/admin/SalesReport';
import OrderManagement    from './pages/admin/OrderManagement';

function App() {
  return (
    <Router>
      {/* Global toast notifications */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#1E1E1E',
            color: '#fff',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.1)',
          },
          success: {
            iconTheme: { primary: '#D4AF37', secondary: '#121212' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          },
        }}
      />
      <Routes>
        {/* Customer Routes */}
        <Route path="/"              element={<LandingPage />} />
        <Route path="/scan"          element={<QRScanner />} />
        <Route path="/menu"          element={<MenuPage />} />
        <Route path="/cart"          element={<CartPage />} />
        <Route path="/status/:orderId" element={<OrderStatus />} />

        {/* Admin Login Route */}
        <Route path="/admin/login"    element={<Login />} />

        {/* Admin Protected Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index               element={<Dashboard />} />
          <Route path="menu"         element={<MenuManagement />} />
          <Route path="categories"   element={<CategoryManagement />} />
          <Route path="tables"       element={<TableManagement />} />
          <Route path="reports"      element={<SalesReport />} />
          <Route path="orders"       element={<OrderManagement />} />
          <Route path="kitchen"      element={<KitchenDisplay />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
