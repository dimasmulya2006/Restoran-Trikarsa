import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle, FaPrint, FaSearch, FaTimes, FaMoneyBillWave, FaBan } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, UNPAID, PAID
  const [search, setSearch] = useState('');
  
  // Modals
  const [validatingOrder, setValidatingOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      const { data } = await axios.get('/api/orders');
      setOrders(data);
    } catch (err) {
      toast.error('Gagal memuat pesanan');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); // auto refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const handleValidate = async () => {
    if (!validatingOrder) return;
    try {
      await axios.put(`/api/orders/${validatingOrder.id}/confirm-payment`);
      toast.success(`Pesanan ${validatingOrder.orderNumber} berhasil divalidasi`);
      setValidatingOrder(null);
      fetchOrders();
    } catch (err) {
      toast.error('Gagal memvalidasi pembayaran');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Apakah Anda yakin ingin membatalkan pesanan ini? Meja akan dikosongkan dan stok dikembalikan.')) return;
    try {
      await axios.put(`/api/orders/${orderId}/status`, { status: 'CANCELLED' });
      toast.success('Pesanan berhasil dibatalkan');
      fetchOrders();
    } catch (err) {
      toast.error('Gagal membatalkan pesanan');
    }
  };

  const handlePrint = (order) => {
    const printWin = window.open('', '_blank');
    if (!printWin) return;
    
    // Formatting the receipt
    const cashierName = 'Dimas';
    
    let itemsHtml = '';
    order.items.forEach(item => {
      itemsHtml += `
        <div class="item">
          <div class="item-name">${item.quantity}x ${item.menu?.name || 'Item'}</div>
          <div class="item-price">Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</div>
        </div>
      `;
    });

    const receiptHtml = `
      <html>
        <head>
          <title>Nota - ${order.orderNumber}</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; font-size: 12px; color: #000; width: 300px; margin: 0 auto; padding: 20px 0; }
            .header { text-align: center; margin-bottom: 20px; }
            .header h2 { margin: 0; font-size: 18px; font-weight: bold; }
            .header p { margin: 2px 0; }
            .divider { border-bottom: 1px dashed #000; margin: 10px 0; }
            .info { margin-bottom: 10px; }
            .info p { margin: 2px 0; display: flex; justify-content: space-between; }
            .items { margin-bottom: 10px; }
            .item { display: flex; justify-content: space-between; margin-bottom: 4px; }
            .summary { margin-top: 10px; }
            .summary p { margin: 2px 0; display: flex; justify-content: space-between; }
            .summary .total { font-weight: bold; font-size: 14px; margin-top: 5px; border-top: 1px dashed #000; padding-top: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 10px; }
            @media print {
              body { width: 100%; margin: 0; padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>TRIKARSA</h2>
            <p>Jalan Trikarsa No. 1, Kota Surabaya</p>
            <p>Telp: 08123456789</p>
          </div>
          <div class="divider"></div>
          <div class="info">
            <p><span>No. Pesanan:</span> <span>${order.orderNumber}</span></p>
            <p><span>Meja:</span> <span>${order.table?.number || '-'}</span></p>
            <p><span>Kasir:</span> <span>${cashierName}</span></p>
            <p><span>Tanggal:</span> <span>${new Date(order.createdAt).toLocaleString('id-ID')}</span></p>
          </div>
          <div class="divider"></div>
          <div class="items">
            ${itemsHtml}
          </div>
          <div class="divider"></div>
          <div class="summary">
            <p><span>Subtotal:</span> <span>Rp ${order.subtotal.toLocaleString('id-ID')}</span></p>
            <p><span>Pajak (11%):</span> <span>Rp ${Math.round(order.tax).toLocaleString('id-ID')}</span></p>
            <p><span>Service (5%):</span> <span>Rp ${Math.round(order.serviceCharge).toLocaleString('id-ID')}</span></p>
            <p class="total"><span>TOTAL:</span> <span>Rp ${Math.round(order.total).toLocaleString('id-ID')}</span></p>
            <p><span>Metode:</span> <span>${order.paymentMethod}</span></p>
          </div>
          <div class="divider"></div>
          <div class="footer">
            <p>Terima kasih atas kunjungan Anda!</p>
            <p>Harap simpan struk ini sebagai bukti pembayaran.</p>
          </div>
        </body>
      </html>
    `;

    printWin.document.write(receiptHtml);
    printWin.document.close();
    printWin.focus();
    // setTimeout to allow rendering before print dialog
    setTimeout(() => {
      printWin.print();
      printWin.close();
    }, 500);
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'UNPAID' && order.paymentStatus === 'PAID') return false;
    if (filter === 'PAID' && order.paymentStatus !== 'PAID') return false;
    if (search && !order.orderNumber.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="p-6 md:p-8 bg-transparent min-h-full">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-800">Pesanan (Kasir)</h1>
            <p className="text-gray-500 mt-1 text-sm">Validasi pembayaran tunai dan cetak nota pesanan.</p>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-5 mb-8 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative w-full md:flex-1">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-500">
              <FaSearch />
            </span>
            <input
              type="text"
              placeholder="Cari nomor pesanan..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white border border-gray-100 rounded-xl py-3 pl-11 pr-4 text-gray-800 text-sm focus:outline-none focus:border-secondary transition"
            />
          </div>
          <div className="flex bg-white border border-gray-100 p-1 rounded-xl gap-1">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${filter === 'ALL' ? 'bg-secondary text-dark' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Semua
            </button>
            <button
              onClick={() => setFilter('UNPAID')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${filter === 'UNPAID' ? 'bg-secondary text-dark' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Menunggu Validasi
            </button>
            <button
              onClick={() => setFilter('PAID')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${filter === 'PAID' ? 'bg-secondary text-dark' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Sudah Dibayar
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl">
            <p className="text-gray-500">Tidak ada pesanan ditemukan.</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-white text-gray-500 text-xs uppercase tracking-wide">
                    <th className="py-4 px-6">Order ID</th>
                    <th className="py-4 px-6">Waktu</th>
                    <th className="py-4 px-6">Meja</th>
                    <th className="py-4 px-6">Metode</th>
                    <th className="py-4 px-6">Total</th>
                    <th className="py-4 px-6">Status Pembayaran</th>
                    <th className="py-4 px-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-white transition">
                      <td className="py-4 px-6 font-mono text-gray-600 font-bold">{order.orderNumber}</td>
                      <td className="py-4 px-6 text-gray-500">
                        {new Date(order.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-4 px-6 font-bold text-gray-800">{order.table?.number || '-'}</td>
                      <td className="py-4 px-6 font-semibold text-gray-600">{order.paymentMethod}</td>
                      <td className="py-4 px-6 text-secondary font-bold font-mono">
                        Rp {Math.round(order.total).toLocaleString('id-ID')}
                      </td>
                      <td className="py-4 px-6">
                        {order.paymentStatus === 'PAID' ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-400">PAID</span>
                        ) : order.paymentStatus === 'FAILED' ? (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-500/20 text-red-400">FAILED</span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-yellow-500/20 text-yellow-400 animate-pulse">UNPAID</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        {order.paymentStatus !== 'PAID' && order.status !== 'CANCELLED' && (
                          <button
                            onClick={() => setValidatingOrder(order)}
                            className="bg-primary/20 text-primary hover:bg-primary/30 px-3 py-1.5 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5"
                          >
                            <FaCheckCircle />
                            Validasi
                          </button>
                        )}
                        {order.paymentStatus === 'PAID' && (
                          <button
                            onClick={() => handlePrint(order)}
                            className="bg-gray-100 text-gray-800 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5"
                          >
                            <FaPrint />
                            Cetak Nota
                          </button>
                        )}
                        {order.status !== 'CANCELLED' && order.status !== 'DONE' && (
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            className="bg-red-500/10 text-red-400 hover:bg-red-500/20 px-3 py-1.5 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5"
                            title="Batalkan Pesanan"
                          >
                            <FaBan />
                          </button>
                        )}
                        {order.status === 'CANCELLED' && (
                           <span className="text-xs text-red-500 font-bold uppercase">Cancelled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Validation Modal */}
      <AnimatePresence>
        {validatingOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-gray-100 w-full max-w-md rounded-3xl p-6 relative"
            >
              <button
                onClick={() => setValidatingOrder(null)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
              >
                <FaTimes size={16} />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary/20 text-primary rounded-xl flex items-center justify-center text-xl">
                  <FaMoneyBillWave />
                </div>
                <div>
                  <h2 className="text-xl font-serif font-bold text-gray-800">Validasi Pembayaran</h2>
                  <p className="text-gray-500 text-xs font-mono">{validatingOrder.orderNumber}</p>
                </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-xl p-4 mb-6 text-sm text-gray-600">
                <div className="flex justify-between mb-2">
                  <span>Meja</span>
                  <span className="font-bold text-gray-800">{validatingOrder.table?.number}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span>Metode</span>
                  <span className="font-bold text-gray-800">{validatingOrder.paymentMethod}</span>
                </div>
                <div className="border-t border-gray-100 my-2 pt-2">
                  <div className="flex justify-between mb-1">
                    <span>Subtotal</span>
                    <span>Rp {validatingOrder.subtotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span>Pajak</span>
                    <span>Rp {Math.round(validatingOrder.tax).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span>Service</span>
                    <span>Rp {Math.round(validatingOrder.serviceCharge).toLocaleString('id-ID')}</span>
                  </div>
                </div>
                <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-50">
                  <span className="font-bold">Total Pembayaran</span>
                  <span className="text-xl font-bold font-mono text-secondary">
                    Rp {Math.round(validatingOrder.total).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setValidatingOrder(null)}
                  className="flex-1 bg-white text-gray-600 hover:bg-gray-100 py-3 rounded-xl text-sm font-semibold transition"
                >
                  Batal
                </button>
                <button
                  onClick={handleValidate}
                  className="flex-1 btn-primary py-3 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2"
                >
                  <FaCheckCircle />
                  Terima & Validasi
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
