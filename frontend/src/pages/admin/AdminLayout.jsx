import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { FaChartBar, FaUtensils, FaBars, FaTimes, FaSignOutAlt, FaQrcode, FaFolderOpen, FaTable, FaFileInvoiceDollar, FaClipboardList } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      toast.error('Silakan login terlebih dahulu');
      navigate('/admin/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      // Role check: CHEF can ONLY access /admin/kitchen
      if (parsedUser.role === 'CHEF' && location.pathname !== '/admin/kitchen') {
        navigate('/admin/kitchen');
      } else if (parsedUser.role === 'CASHIER' && !['/admin/orders', '/admin/tables'].includes(location.pathname)) {
        navigate('/admin/orders');
      }
      setLoading(false);
    } catch {
      localStorage.clear();
      navigate('/admin/login');
    }
  }, [location.pathname, navigate]);

  const handleLogout = () => {
    localStorage.clear();
    toast.success('Berhasil keluar');
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="h-screen bg-light flex items-center justify-center text-primary">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
          <p className="text-primary-light text-sm font-medium">Memuat halaman...</p>
        </div>
      </div>
    );
  }

  // Filter links based on user role
  const isChef = user?.role === 'CHEF';
  const isCashier = user?.role === 'CASHIER';
  const navLinks = [
    ...(isChef ? [] : (isCashier ? [
      { path: '/admin/tables',   icon: <FaTable />,     label: 'Kelola Meja' },
      { path: '/admin/orders',   icon: <FaClipboardList />, label: 'Pesanan (Kasir)' },
    ] : [
      { path: '/admin',         icon: <FaChartBar />,  label: 'Dashboard' },
      { path: '/admin/orders',   icon: <FaClipboardList />, label: 'Pesanan (Kasir)' },
      { path: '/admin/menu',     icon: <FaUtensils />,  label: 'Kelola Menu' },
      { path: '/admin/categories', icon: <FaFolderOpen />, label: 'Kelola Kategori' },
      { path: '/admin/tables',   icon: <FaTable />,     label: 'Kelola Meja' },
      { path: '/admin/reports',  icon: <FaFileInvoiceDollar />, label: 'Laporan Penjualan' },
    ])),
    ...(isCashier ? [] : [{ path: '/admin/kitchen', icon: <FaUtensils />,  label: 'Dapur (KDS)' }]),
  ];

  return (
    <div className="flex h-screen bg-light overflow-hidden text-primary">
      {/* ── Sidebar ─────────────────────────────────────── */}
      <aside className="hidden md:flex w-64 bg-primary border-r border-primary-light/30 flex-col shrink-0">
        {/* Logo */}
        <div className="px-6 py-6 border-b border-primary-light/30 bg-primary-dark/30">
          <p className="font-serif text-secondary font-bold text-2xl leading-tight tracking-wide">Trikarsa</p>
          <p className="text-secondary-light/80 text-xs mt-0.5 tracking-widest uppercase">{isChef ? 'Kitchen Staff' : 'Admin Panel'}</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto space-y-1">
          {navLinks.map(link => {
            const active = location.pathname === link.path ||
              (link.path !== '/admin' && location.pathname.startsWith(link.path));
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 px-6 py-3.5 mx-3 rounded-xl transition-all text-sm font-medium
                  ${active
                    ? 'bg-primary-light text-white shadow-lg shadow-primary-dark/20 border border-primary-light/50'
                    : 'text-light-muted hover:text-white hover:bg-primary-light/30'
                  }`}
              >
                <span className={active ? 'text-secondary' : 'text-light-muted/70'}>{link.icon}</span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* User Info */}
        <div className="px-6 py-3 border-t border-primary-light/30 bg-primary-dark/20 text-xs text-secondary-light/80">
          Logged in as: <span className="text-light font-semibold block">{user?.name} ({user?.role})</span>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-primary-light/30 bg-primary-dark/30">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 text-secondary-light/80 hover:text-secondary-light transition text-sm w-full font-semibold"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ── Mobile Sidebar Overlay ───────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 bg-primary-dark/80 z-40 md:hidden backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed left-0 top-0 h-full w-64 bg-primary z-50 flex flex-col md:hidden border-r border-primary-light/30"
              initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <div className="px-6 py-6 border-b border-primary-light/30 flex justify-between items-center bg-primary-dark/30">
                <div>
                  <p className="font-serif text-secondary font-bold text-xl leading-tight">Trikarsa</p>
                  <p className="text-secondary-light/80 text-xxs tracking-widest uppercase">{isChef ? 'Kitchen Staff' : 'Admin Panel'}</p>
                </div>
                <button onClick={() => setMobileOpen(false)} className="text-light-muted hover:text-white">
                  <FaTimes />
                </button>
              </div>
              <nav className="flex-1 py-4 space-y-1">
                {navLinks.map(link => {
                  const active = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-6 py-3.5 mx-3 rounded-xl transition-all text-sm font-medium
                        ${active 
                          ? 'bg-primary-light text-white border border-primary-light/50' 
                          : 'text-light-muted hover:text-white hover:bg-primary-light/30'}`}
                    >
                      <span className={active ? 'text-secondary' : 'text-light-muted/70'}>{link.icon}</span>
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="px-6 py-3 border-t border-primary-light/30 bg-primary-dark/20 text-xs text-secondary-light/80">
                User: <span className="text-light font-semibold block">{user?.name} ({user?.role})</span>
              </div>

              <div className="p-6 border-t border-primary-light/30 bg-primary-dark/30">
                <button 
                  onClick={handleLogout}
                  className="flex items-center gap-3 text-secondary-light/80 hover:text-secondary-light transition text-sm w-full font-semibold"
                >
                  <FaSignOutAlt />
                  <span>Logout</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main Content ─────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden bg-light">
        {/* Top Bar (mobile) */}
        <header className="md:hidden bg-primary border-b border-primary-light/30 text-white flex items-center px-4 py-3 gap-3 shadow-sm">
          <button onClick={() => setMobileOpen(true)} className="p-2 bg-white/10 border border-white/10 rounded-lg hover:bg-white/20">
            <FaBars />
          </button>
          <p className="font-serif text-secondary font-bold text-lg">Trikarsa</p>
        </header>

        <main className="flex-1 overflow-y-auto bg-light">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
