import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaFire, FaCheckCircle, FaBell, FaWifi, FaClock, FaUtensils } from 'react-icons/fa';
import { io } from 'socket.io-client';
import axios from 'axios';
import toast from 'react-hot-toast';

const STATUS_COLOR = {
  PAID: { border: 'border-red-500',    badge: 'bg-red-500',    label: 'Baru Masuk',  text: 'text-red-400' },
  COOKING: { border: 'border-yellow-400', badge: 'bg-yellow-400', label: 'Dimasak',     text: 'text-yellow-300' },
  READY: { border: 'border-green-400',  badge: 'bg-green-400',  label: 'Siap Saji',   text: 'text-green-400' },
};

// Format elapsed time
function useElapsed(createdAt) {
  const [elapsed, setElapsed] = useState('');
  useEffect(() => {
    const calc = () => {
      const diff = Math.floor((Date.now() - new Date(createdAt)) / 1000);
      if (diff < 60) return `${diff}d`;
      const m = Math.floor(diff / 60);
      const s = diff % 60;
      return `${m}m ${s}d`;
    };
    setElapsed(calc());
    const interval = setInterval(() => setElapsed(calc()), 1000);
    return () => clearInterval(interval);
  }, [createdAt]);
  return elapsed;
}

// ── Single Order Card ───────────────────────────────────────────────
function OrderCard({ order, onUpdateStatus }) {
  const col = STATUS_COLOR[order.status] ?? STATUS_COLOR.PAID;
  const elapsed = useElapsed(order.createdAt || Date.now());
  const [loading, setLoading] = useState(false);
  const [showEstPanel, setShowEstPanel] = useState(false);
  const [estMinutes, setEstMinutes] = useState('15');

  const nextStatus = {
    PAID: 'COOKING',
    COOKING: 'READY',
    READY: 'DONE',
  }[order.status];

  const btnLabel = {
    PAID: '🔥 Mulai Masak',
    COOKING: '🍳 Siap Sajikan',
    READY: '✓ Selesai / Sajikan',
  }[order.status] || 'Update';

  const handleAction = async () => {
    if (order.status === 'PAID') {
      setShowEstPanel(true);
    } else {
      await updateStatus(nextStatus);
    }
  };

  const handleConfirmCooking = async () => {
    const mins = parseInt(estMinutes);
    if (isNaN(mins) || mins <= 0) {
      toast.error('Masukkan estimasi waktu yang valid');
      return;
    }
    setShowEstPanel(false);
    await updateStatus('COOKING', mins);
  };

  const updateStatus = async (status, estimatedMinutes = null) => {
    if (loading) return;
    setLoading(true);
    try {
      const payload = { status };
      if (estimatedMinutes !== null) {
        payload.estimatedMinutes = estimatedMinutes;
      }
      const { data } = await axios.put(`/api/orders/${order.id}/status`, payload);
      onUpdateStatus(order.id, status, data.estimatedMinutes);
      toast.success(`Pesanan meja ${order.table?.number} diupdate ke: ${status}`);
    } catch (err) {
      toast.error('Gagal memperbarui status pesanan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      className={`bg-white rounded-2xl border-l-4 ${col.border} overflow-hidden flex flex-col relative`}
    >
      {/* Card Header */}
      <div className="flex justify-between items-start p-4 border-b border-gray-700">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`w-2.5 h-2.5 rounded-full ${col.badge} ${order.status === 'PAID' ? 'animate-pulse' : ''}`} />
            <span className={`text-xs font-bold uppercase tracking-wider ${col.text}`}>{col.label}</span>
          </div>
          <h3 className="text-xl font-black text-gray-800">Meja {order.table?.number ?? order.tableNumber ?? '?'}</h3>
          <p className="text-gray-500 text-xs font-mono">{order.orderNumber}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Durasi</p>
          <p className="font-mono font-bold text-lg text-gray-800">{elapsed}</p>
        </div>
      </div>

      {/* Items */}
      <ul className="p-4 space-y-3 flex-1">
        {(order.items || []).map((item, idx) => (
          <li key={idx} className="flex gap-3 items-start">
            <span className="bg-gray-700 text-gray-800 font-bold px-2.5 py-0.5 rounded-lg text-sm shrink-0">
              {item.quantity ?? item.qty}×
            </span>
            <div>
              <p className="text-gray-800 font-semibold text-sm leading-tight">{item.menu?.name ?? item.name}</p>
              {item.note && (
                <p className="text-red-400 text-xs mt-0.5 font-medium">⚠ Note: {item.note}</p>
              )}
            </div>
          </li>
        ))}
        {(!order.items || order.items.length === 0) && (
          <li className="text-gray-600 text-sm">Tidak ada item</li>
        )}
      </ul>

      {/* Cooking Estimated Minutes display if applicable */}
      {order.estimatedMinutes && (
        <div className="px-4 py-2 bg-black/25 flex items-center gap-2 text-xs text-yellow-400 font-semibold border-t border-gray-700/50">
          <FaClock size={12} />
          <span>Estimasi selesai: {order.estimatedMinutes} menit</span>
        </div>
      )}

      {/* Action Button */}
      {nextStatus && !showEstPanel && (
        <div className="p-4 pt-3">
          <button
            onClick={handleAction}
            disabled={loading}
            className={`w-full py-3 rounded-xl font-bold text-sm transition-all active:scale-95 disabled:opacity-60
              ${order.status === 'PAID' ? 'bg-red-500 text-gray-800 hover:bg-red-400' :
                order.status === 'COOKING' ? 'bg-yellow-400 text-gray-900 hover:bg-yellow-300' :
                order.status === 'READY' ? 'bg-green-500 text-gray-800 hover:bg-green-400' :
                                            'bg-gray-600 text-gray-800 hover:bg-gray-500'}`}
          >
            {loading ? 'Memperbarui...' : btnLabel}
          </button>
        </div>
      )}

      {/* Estimated Minutes Selection Panel Overlay */}
      {showEstPanel && (
        <div className="absolute inset-0 bg-gray-900/95 flex flex-col justify-center p-6 z-20">
          <h4 className="text-center font-bold text-gray-800 text-base mb-4">Estimasi Waktu Masak (Menit)</h4>
          
          {/* Quick options */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {['10', '15', '20', '30'].map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setEstMinutes(t)}
                className={`py-2 rounded-lg font-bold text-xs transition ${estMinutes === t ? 'bg-secondary text-dark' : 'bg-white text-gray-600'}`}
              >
                {t} Min
              </button>
            ))}
          </div>

          {/* Manual Input */}
          <input
            type="number"
            value={estMinutes}
            onChange={e => setEstMinutes(e.target.value)}
            className="w-full bg-white border border-gray-100 rounded-xl py-2 px-4 text-center font-bold text-gray-800 mb-4 focus:outline-none focus:border-secondary"
            placeholder="Ketik manual..."
          />

          <div className="flex gap-2.5">
            <button
              onClick={() => setShowEstPanel(false)}
              className="flex-1 bg-white text-gray-500 py-2.5 rounded-xl font-semibold text-xs transition"
            >
              Batal
            </button>
            <button
              onClick={handleConfirmCooking}
              className="flex-1 btn-primary py-2.5 rounded-xl font-bold text-xs text-dark transition"
            >
              Mulai Masak
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

// ── KitchenDisplay ─────────────────────────────────────────────────
export default function KitchenDisplay() {
  const [orders, setOrders] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [newOrderAlert, setNewOrderAlert] = useState(false);
  const socketRef = useRef(null);

  // Load initial orders from API
  useEffect(() => {
    axios.get('/api/orders')
      .then(r => {
        const active = r.data.filter(o =>
          ['PAID', 'COOKING', 'READY'].includes(o.status)
        );
        setOrders(active);
      })
      .catch(() => {
        // Fallback dummy for offline view
        setOrders([
          {
            id: 1, orderNumber: 'TRK-10294', tableNumber: 5,
            table: { number: 5 }, createdAt: new Date(Date.now() - 5 * 60000).toISOString(),
            status: 'PAID', estimatedMinutes: null,
            items: [
              { name: 'Sop Buntut', quantity: 2, note: 'Kuah dipisah, jeruk limo lebih' },
              { name: 'Klepon Cake', quantity: 1 }
            ]
          },
          {
            id: 2, orderNumber: 'TRK-10293', tableNumber: 4,
            table: { number: 4 }, createdAt: new Date(Date.now() - 12 * 60000).toISOString(),
            status: 'COOKING', estimatedMinutes: 20,
            items: [{ name: 'Es Kopi Susu Aren', quantity: 2, note: 'Kurang manis' }]
          },
        ]);
      });
  }, []);

  // Socket.IO connection
  useEffect(() => {
    const socket = io('/', { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('join_kitchen');
    });
    socket.on('disconnect', () => setIsConnected(false));

    // New order arrives
    socket.on('new_order', (order) => {
      // Add to list if it starts as PAID
      if (['PAID', 'COOKING', 'READY'].includes(order.status)) {
        setOrders(prev => [order, ...prev]);
        setNewOrderAlert(true);
        setTimeout(() => setNewOrderAlert(false), 4000);
        // Play simple beep via AudioContext
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.value = 880; // A5 pitch
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          osc.start();
          osc.stop(ctx.currentTime + 0.45);
        } catch { /* ignore */ }
      }
    });

    // Status updated from another client
    socket.on('order_status_update', (updated) => {
      setOrders(prev => prev
        .map(o => o.id === updated.id ? { ...o, status: updated.status, estimatedMinutes: updated.estimatedMinutes } : o)
        .filter(o => ['PAID', 'COOKING', 'READY'].includes(o.status))
      );
    });

    return () => socket.disconnect();
  }, []);

  // Local update after button click
  const handleUpdateStatus = (orderId, newStatus, estimatedMinutes = null) => {
    setOrders(prev =>
      prev
        .map(o => o.id === orderId ? { ...o, status: newStatus, estimatedMinutes: estimatedMinutes || o.estimatedMinutes } : o)
        .filter(o => ['PAID', 'COOKING', 'READY'].includes(o.status))
    );
  };

  const counts = {
    PAID: orders.filter(o => o.status === 'PAID').length,
    COOKING: orders.filter(o => o.status === 'COOKING').length,
    READY: orders.filter(o => o.status === 'READY').length,
  };

  return (
    <div className="min-h-full bg-gray-950 text-gray-800 p-6">
      {/* New Order Alert Banner */}
      <AnimatePresence>
        {newOrderAlert && (
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -60 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-gray-800 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-bold border border-red-400"
          >
            <FaBell className="animate-bounce" />
            Pesanan Baru Masuk!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="flex flex-wrap justify-between items-center mb-8 gap-4 border-b border-gray-50 pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-secondary">Kitchen Display System</h1>
          <div className="flex items-center gap-2 mt-1.5">
            <FaWifi className={isConnected ? 'text-green-400' : 'text-gray-500'} />
            <span className={`text-xs ${isConnected ? 'text-green-400' : 'text-gray-500'}`}>
              {isConnected ? 'Terhubung ke server (Real-time)' : 'Offline / Demo mode'}
            </span>
          </div>
        </div>

        {/* Legend + Counts */}
        <div className="flex gap-3 flex-wrap">
          {[
            { label: 'Baru Masuk', color: 'bg-red-500', count: counts.PAID },
            { label: 'Dimasak', color: 'bg-yellow-400', count: counts.COOKING },
            { label: 'Siap Saji', color: 'bg-green-500', count: counts.READY },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-2 bg-white border border-gray-100 px-4 py-2.5 rounded-xl">
              <div className={`w-3 h-3 rounded-full ${l.color}`} />
              <span className="text-xs text-gray-600 font-semibold">{l.label}</span>
              <span className="font-mono font-bold text-gray-800 ml-2 bg-gray-100 px-2 py-0.5 rounded-md text-xs">{l.count}</span>
            </div>
          ))}
        </div>
      </header>

      {/* Order Cards */}
      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-gray-600">
          <FaUtensils className="text-6xl mb-4 opacity-15" />
          <p className="text-lg">Tidak ada pesanan aktif saat ini</p>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <AnimatePresence>
            {orders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
