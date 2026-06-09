import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaMoneyBillWave, FaUtensils, FaClipboardCheck, FaQrcode, FaTimes, FaDownload, FaPrint, FaPlus } from 'react-icons/fa';
import { QRCodeSVG } from 'qrcode.react';
import axios from 'axios';
import toast from 'react-hot-toast';

// ── QR Pop-up Modal ──────────────────────────────────────────────
function QRModal({ table, onClose }) {
  const qrUrl = `${window.location.origin}/menu?table=${table}`;
  const svgRef = useRef(null);

  const handleDownload = () => {
    const svg = svgRef.current?.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR-Meja-${table}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWin = window.open('', '_blank');
    const svg = svgRef.current?.querySelector('svg');
    if (!svg || !printWin) return;
    printWin.document.write(`
      <html><head><title>QR Meja ${table}</title>
      <style>body{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;font-family:sans-serif;gap:16px;}
      h2{font-size:24px;color:#800000;margin:0}p{color:#555;margin:0}</style></head>
      <body>
        <h2>Trikarsa — Meja ${table}</h2>
        ${svg.outerHTML}
        <p>Scan untuk memesan</p>
      </body></html>
    `);
    printWin.document.close();
    printWin.print();
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center relative"
          initial={{ scale: 0.8, y: 40 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 40 }}
          transition={{ type: 'spring', stiffness: 250, damping: 20 }}
          onClick={e => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
          >
            <FaTimes size={18} />
          </button>

          <h2 className="text-2xl font-serif font-bold text-primary mb-1">QR Code Meja</h2>
          <p className="text-4xl font-black text-dark mb-5">{table}</p>

          {/* QR Code */}
          <div
            ref={svgRef}
            className="inline-flex p-4 bg-white rounded-2xl border-4 border-primary/20 shadow-inner mb-4"
          >
            <QRCodeSVG
              value={qrUrl}
              size={200}
              fgColor="#800000"
              bgColor="#FFFFFF"
              level="H"
              imageSettings={{
                src: '/favicon.svg',
                height: 32,
                width: 32,
                excavate: true,
              }}
            />
          </div>

          <p className="text-xs text-gray-400 mb-6 break-all">{qrUrl}</p>

          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              className="flex-1 flex items-center justify-center gap-2 bg-primary/10 text-primary hover:bg-primary/20 font-semibold py-3 rounded-xl transition"
            >
              <FaDownload size={14} />
              Download
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 btn-primary py-3 rounded-xl"
            >
              <FaPrint size={14} />
              Print
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────
function StatCard({ title, value, icon, accent }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-center gap-5">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${accent}`}>
        {icon}
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-800 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

// ── Table QR Grid ──────────────────────────────────────────────────
function TableQRGrid({ tables, onSelectTable }) {
  if (tables.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400 border border-dashed border-gray-200 rounded-2xl">
        <FaQrcode className="text-4xl mx-auto text-gray-300 mb-2" />
        <p className="text-sm font-medium">Belum ada meja terdaftar</p>
        <p className="text-xs text-gray-400 mt-1">Silakan tambahkan meja di panel samping.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
      {tables.map(t => (
        <button
          key={t.id}
          onClick={() => onSelectTable(t.number)}
          className={`aspect-square flex flex-col items-center justify-center border-2 rounded-2xl shadow-sm transition-all group relative p-2 ${
            t.status === 'AVAILABLE'
              ? 'bg-white border-gray-100 hover:border-primary hover:bg-primary/5'
              : 'bg-red-50/10 border-red-100 hover:border-red-300 hover:bg-red-50/20'
          }`}
        >
          {/* Status Indicator Dot */}
          <span className={`absolute top-2.5 right-2.5 w-2 h-2 rounded-full ${
            t.status === 'AVAILABLE' ? 'bg-green-500' : 'bg-red-500'
          }`} title={t.status === 'AVAILABLE' ? 'Tersedia' : 'Terisi'} />

          <FaQrcode className="text-2.5xl text-gray-400 group-hover:text-primary transition mb-1" />
          <span className="text-sm font-bold text-gray-600 group-hover:text-primary transition">Meja {t.number}</span>
        </button>
      ))}
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────
export default function Dashboard() {
  const [selectedTable, setSelectedTable] = useState(null);
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableStatus, setNewTableStatus] = useState('AVAILABLE');

  const fetchTables = async () => {
    try {
      const r = await axios.get('/api/tables');
      setTables(r.data);
    } catch (err) {
      console.error('Gagal mengambil data meja:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const r = await axios.get('/api/orders');
      setOrders(r.data);
    } catch (err) {
      // fallback dummy
      setOrders([
        { id: 1, orderNumber: 'TRK-10293', table: { number: 4 }, createdAt: new Date().toISOString(), total: 250000, status: 'COOKING' },
        { id: 2, orderNumber: 'TRK-10292', table: { number: 12 }, createdAt: new Date().toISOString(), total: 120000, status: 'READY_TO_SERVE' },
      ]);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchTables();
  }, []);

  const handleAddTable = async (e) => {
    e.preventDefault();
    if (!newTableNumber || parseInt(newTableNumber) <= 0) {
      toast.error('Nomor meja harus valid');
      return;
    }
    try {
      await axios.post('/api/tables', {
        number: parseInt(newTableNumber),
        status: newTableStatus
      });
      toast.success(`Meja ${newTableNumber} berhasil ditambahkan`);
      setNewTableNumber('');
      fetchTables();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Gagal menambahkan meja');
    }
  };

  const statusLabel = {
    PENDING_PAYMENT: { text: 'Menunggu Bayar', cls: 'badge-pending' },
    PROCESSING:      { text: 'Diproses',       cls: 'badge-cooking' },
    COOKING:         { text: 'Dimasak',         cls: 'badge-cooking' },
    READY_TO_SERVE:  { text: 'Siap Saji',       cls: 'badge-ready'   },
    DONE:            { text: 'Selesai',          cls: 'badge-done'    },
  };

  // Filter order yang dibuat hari ini saja
  const todayOrders = orders.filter(o => {
    const orderDate = new Date(o.createdAt).toDateString();
    const today = new Date().toDateString();
    return orderDate === today;
  });

  // Hitung Pendapatan Hari Ini (hanya dari yang sudah lunas hari ini)
  const todayRevenue = todayOrders
    .filter(o => o.paymentStatus === 'PAID')
    .reduce((t, o) => t + (o.total || 0), 0);

  // Item Terjual = total semua item dari SEMUA pesanan yang valid (PAID/COOKING/READY/DONE)
  const totalItemsSold = orders
    .filter(o => ['PAID', 'COOKING', 'READY', 'DONE'].includes(o.status))
    .reduce((sum, o) => {
      const itemQty = (o.items || []).reduce((s, i) => s + (i.quantity || 0), 0);
      return sum + itemQty;
    }, 0);

  // Pesanan Selesai = hanya hari ini yang statusnya DONE
  const todayCompletedOrders = todayOrders.filter(o => o.status === 'DONE').length;

  return (
    <div className="p-6 md:p-8 bg-transparent min-h-full">
      {/* QR Modal */}
      {selectedTable && (
        <QRModal table={selectedTable} onClose={() => setSelectedTable(null)} />
      )}

      <div className="max-w-6xl mx-auto">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 mt-1">Selamat datang di panel admin Trikarsa.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <StatCard title="Pendapatan Hari Ini" value={`Rp ${todayRevenue.toLocaleString('id-ID')}`} icon={<FaMoneyBillWave />} accent="bg-primary/10 text-primary" />
          <StatCard title="Pesanan Selesai"     value={todayCompletedOrders} icon={<FaClipboardCheck />} accent="bg-green-100 text-green-600" />
          <StatCard title="Item Terjual"         value={`${totalItemsSold} Porsi`}  icon={<FaUtensils />} accent="bg-secondary/20 text-secondary-dark" />
        </div>

        {/* QR Generator Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
              <FaQrcode />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">Generator QR Meja</h2>
              <p className="text-gray-500 text-sm">Klik meja untuk melihat, download, atau print QR Code.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Form Tambah Meja */}
            <div className="lg:col-span-1 bg-gray-50 p-5 rounded-2xl border border-gray-150 flex flex-col justify-center">
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-4">Tambah Meja Baru</h3>
              <form onSubmit={handleAddTable} className="space-y-4">
                <div>
                  <label className="block text-xxs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Nomor Meja</label>
                  <input
                    type="number"
                    required
                    value={newTableNumber}
                    onChange={e => setNewTableNumber(e.target.value)}
                    placeholder="Contoh: 15"
                    className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-3.5 text-gray-800 text-sm focus:outline-none focus:border-primary transition"
                  />
                </div>
                <div>
                  <label className="block text-xxs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Status Awal</label>
                  <select
                    value={newTableStatus}
                    onChange={e => setNewTableStatus(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-3.5 text-gray-800 text-sm focus:outline-none focus:border-primary transition appearance-none"
                  >
                    <option value="AVAILABLE">Tersedia</option>
                    <option value="OCCUPIED">Terisi</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full btn-primary py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition active:scale-95 flex items-center justify-center gap-2"
                >
                  <FaPlus size={10} />
                  <span>Tambah</span>
                </button>
              </form>
            </div>

            {/* Grid Meja */}
            <div className="lg:col-span-3">
              <TableQRGrid tables={tables} onSelectTable={setSelectedTable} />
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-5">Pesanan Terbaru</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500 text-xs uppercase tracking-wide">
                  <th className="py-3 pr-4">Order ID</th>
                  <th className="py-3 pr-4">Meja</th>
                  <th className="py-3 pr-4">Waktu</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => {
                  const s = statusLabel[order.status] ?? { text: order.status, cls: 'badge-done' };
                  return (
                    <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition">
                      <td className="py-3.5 pr-4 font-medium font-mono text-gray-700">{order.orderNumber}</td>
                      <td className="py-3.5 pr-4 font-semibold">{order.table?.number ?? '–'}</td>
                      <td className="py-3.5 pr-4 text-gray-500">
                        {new Date(order.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3.5 pr-4 font-bold text-gray-800">
                        Rp {(order.total || 0).toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${s.cls}`}>{s.text}</span>
                      </td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400">Belum ada pesanan</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
