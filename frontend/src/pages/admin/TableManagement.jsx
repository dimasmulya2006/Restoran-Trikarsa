import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaTrash, FaTimes, FaQrcode, FaDownload, FaPrint, FaExchangeAlt } from 'react-icons/fa';
import { QRCodeSVG } from 'qrcode.react';
import axios from 'axios';
import toast from 'react-hot-toast';

// ── QR Pop-up Modal ──────────────────────────────────────────────
function QRModal({ tableNumber, onClose }) {
  const qrUrl = `${window.location.origin}/menu?table=${tableNumber}`;
  const svgRef = useRef(null);

  const handleDownload = () => {
    const svg = svgRef.current?.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR-Meja-${tableNumber}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWin = window.open('', '_blank');
    const svg = svgRef.current?.querySelector('svg');
    if (!svg || !printWin) return;
    printWin.document.write(`
      <html><head><title>QR Meja ${tableNumber}</title>
      <style>body{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;font-family:sans-serif;gap:16px;}
      h2{font-size:24px;color:#800000;margin:0}p{color:#555;margin:0}</style></head>
      <body>
        <h2>Trikarsa — Meja ${tableNumber}</h2>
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
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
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
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-600 transition"
          >
            <FaTimes size={18} />
          </button>

          <h2 className="text-2xl font-serif font-bold text-primary mb-1">QR Code Meja</h2>
          <p className="text-4xl font-black text-dark mb-5">{tableNumber}</p>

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
            />
          </div>

          <p className="text-xs text-gray-500 mb-6 break-all">{qrUrl}</p>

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

// ── Main Table Management ─────────────────────────────────────────
export default function TableManagement() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedQRTable, setSelectedQRTable] = useState(null);

  // Form Fields
  const [number, setNumber] = useState('');
  const [status, setStatus] = useState('AVAILABLE');

  const fetchTables = async () => {
    try {
      const { data } = await axios.get('/api/tables');
      setTables(data);
    } catch (err) {
      toast.error('Gagal memuat meja');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!number || parseInt(number) <= 0) return toast.error('Nomor meja harus valid');

    try {
      await axios.post('/api/tables', { number: parseInt(number), status });
      toast.success('Meja berhasil ditambahkan');
      setModalOpen(false);
      setNumber('');
      fetchTables();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Gagal menambahkan meja');
    }
  };

  const handleToggleStatus = async (table) => {
    const nextStatus = table.status === 'AVAILABLE' ? 'OCCUPIED' : 'AVAILABLE';
    try {
      await axios.put(`/api/tables/${table.id}`, { status: nextStatus });
      toast.success(`Status meja ${table.number} diperbarui`);
      fetchTables();
    } catch (err) {
      toast.error('Gagal mengubah status meja');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus meja ini?')) return;
    try {
      await axios.delete(`/api/tables/${id}`);
      toast.success('Meja berhasil dihapus');
      fetchTables();
    } catch (err) {
      toast.error('Gagal menghapus meja');
    }
  };

  return (
    <div className="p-6 md:p-8 bg-transparent min-h-full">
      {selectedQRTable && (
        <QRModal tableNumber={selectedQRTable} onClose={() => setSelectedQRTable(null)} />
      )}

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-800">Kelola Meja</h1>
            <p className="text-gray-500 mt-1 text-sm">Kelola tata letak meja makan, status, dan generate QR Code.</p>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="btn-primary flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition active:scale-95"
          >
            <FaPlus size={14} />
            <span>Tambah Meja</span>
          </button>
        </div>

        {/* Tables Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tables.length === 0 ? (
          <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl">
            <FaQrcode className="text-5xl mx-auto text-gray-600 mb-3 animate-pulse" />
            <p className="text-gray-500">Belum ada meja. Tambahkan meja baru untuk memulai.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {tables.map(table => (
              <motion.div
                key={table.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-gray-100 rounded-2xl p-5 flex flex-col justify-between items-center text-center relative group hover:border-secondary/20 transition-all"
              >
                {/* Delete Button */}
                <button
                  onClick={() => handleDelete(table.id)}
                  className="absolute top-3 right-3 text-gray-500 hover:text-red-400 transition"
                  title="Hapus Meja"
                >
                  <FaTrash size={12} />
                </button>

                {/* Table Number */}
                <div className="mb-2 mt-2">
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Meja</p>
                  <p className="text-4xl font-serif font-black text-gray-800">{table.number}</p>
                </div>

                {/* Status Badge */}
                <span className={`inline-block text-xxs font-bold px-2.5 py-1 rounded-full mb-5 ${
                  table.status === 'AVAILABLE' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                  {table.status === 'AVAILABLE' ? 'Tersedia' : 'Terisi'}
                </span>

                {/* Actions */}
                <div className="flex gap-1.5 w-full">
                  <button
                    onClick={() => setSelectedQRTable(table.number)}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-secondary text-dark font-bold hover:bg-secondary-dark py-2 rounded-lg text-xs transition"
                  >
                    <FaQrcode size={10} />
                    <span>QR Code</span>
                  </button>
                  <button
                    onClick={() => handleToggleStatus(table)}
                    className="p-2 bg-white hover:bg-gray-100 text-gray-600 rounded-lg transition"
                    title="Ubah Status"
                  >
                    <FaExchangeAlt size={10} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add Table Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-gray-100 w-full max-w-sm rounded-3xl p-6 relative"
            >
              <button
                onClick={() => setModalOpen(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
              >
                <FaTimes size={16} />
              </button>

              <h2 className="text-xl font-serif font-bold text-gray-800 mb-6">
                Tambah Meja Baru
              </h2>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Nomor Meja</label>
                  <input
                    type="number"
                    required
                    value={number}
                    onChange={e => setNumber(e.target.value)}
                    placeholder="Contoh: 13"
                    className="w-full bg-white border border-gray-100 rounded-xl py-3 px-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Status Awal</label>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                    className="w-full bg-white border border-gray-100 rounded-xl py-3 px-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition appearance-none"
                  >
                    <option value="AVAILABLE" className="bg-white">Tersedia (AVAILABLE)</option>
                    <option value="OCCUPIED" className="bg-white">Terisi (OCCUPIED)</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 bg-white text-gray-600 hover:bg-gray-100 py-3 rounded-xl text-sm font-semibold transition"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-primary py-3 rounded-xl text-sm font-semibold transition"
                  >
                    Tambah
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
