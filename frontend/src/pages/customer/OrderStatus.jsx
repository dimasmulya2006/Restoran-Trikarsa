import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaFire, FaUtensils, FaArrowLeft } from 'react-icons/fa';
import { io } from 'socket.io-client';
import axios from 'axios';

const STATUS_STEPS = [
  { id: 'PENDING', label: 'Menunggu Pembayaran', icon: <FaCheckCircle />, color: 'bg-yellow-500' },
  { id: 'PAID',    label: 'Pesanan Diterima',   icon: <FaCheckCircle />, color: 'bg-blue-500' },
  { id: 'COOKING', label: 'Sedang Dimasak',     icon: <FaFire />,        color: 'bg-orange-500' },
  { id: 'READY',   label: 'Siap Disajikan',     icon: <FaUtensils />,    color: 'bg-green-500' },
  { id: 'DONE',    label: 'Selesai',            icon: <FaCheckCircle />, color: 'bg-teal-500' },
];

export default function OrderStatus() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState('PENDING');
  const [paymentStatus, setPaymentStatus] = useState('UNPAID');
  const [estimatedMinutes, setEstimatedMinutes] = useState(null);
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);

  const currentIdx = STATUS_STEPS.findIndex(s => s.id === status);
  const progress   = Math.round(((currentIdx + 1) / STATUS_STEPS.length) * 100);

  useEffect(() => {
    // 1. Ambil status aktual dari DB saat mount
    const fetchOrder = async () => {
      try {
        const { data } = await axios.get(`/api/orders/detail/${orderId}`);
        setStatus(data.status);
        setPaymentStatus(data.paymentStatus);
        setEstimatedMinutes(data.estimatedMinutes);
      } catch (e) {
        console.error('Gagal fetch order:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();

    // 2. Connect socket untuk real-time update dari dapur
    const socket = io('/', { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    const tableNum = localStorage.getItem('tableNumber');
    if (tableNum) socket.emit('join_table', tableNum);

    // Update status jika event cocok dengan order ini
    socket.on('order_status_update', (data) => {
      if (data.orderNumber === orderId) {
        setStatus(data.status);
        setPaymentStatus(data.paymentStatus);
        setEstimatedMinutes(data.estimatedMinutes);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [orderId]);

  return (
    <div className="min-h-screen bg-dark text-white flex flex-col">
      {/* Header */}
      <header className="flex items-center p-6 border-b border-white/10">
        <button
          onClick={() => navigate('/')}
          className="p-2.5 mr-4 bg-white/10 rounded-full hover:bg-white/20 transition"
        >
          <FaArrowLeft />
        </button>
        <h1 className="text-lg font-serif font-semibold">Status Pesanan</h1>
        <span className="ml-auto text-xs text-gray-400 font-mono">{orderId}</span>
      </header>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">Memuat status pesanan...</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          {/* Progress Bar Card */}
          <motion.div
            className="w-full max-w-md bg-white/5 border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Top Progress Bar */}
            <div className="h-1.5 bg-white/10 w-full">
              <motion.div
                className="h-full bg-secondary"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>

            <div className="p-8">
              {/* Order Info */}
              <div className="text-center mb-8">
                <p className="text-gray-400 text-sm mb-1">Nomor Pesanan</p>
                <h2 className="text-2xl font-bold font-mono text-secondary">{orderId}</h2>
                <p className="text-gray-400 text-sm mt-2">
                  Meja {localStorage.getItem('tableNumber') || '?'} • {
                    estimatedMinutes 
                      ? `Estimasi Saji: ±${estimatedMinutes} menit` 
                      : 'Koki sedang menghitung estimasi waktu...'
                  }
                </p>

                {/* Badge Status Pembayaran */}
                <span className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-bold ${
                  paymentStatus === 'PAID'   ? 'bg-green-500/20 text-green-400' :
                  paymentStatus === 'FAILED' ? 'bg-red-500/20 text-red-400' :
                                              'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {paymentStatus === 'PAID'   ? '✓ Pembayaran Diterima' :
                   paymentStatus === 'FAILED' ? '✗ Pembayaran Gagal' :
                                               '⏳ Menunggu Pembayaran'}
                </span>
              </div>

              {/* Steps */}
              <div className="relative space-y-6">
                {/* Vertical line */}
                <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-white/10 z-0" />

                {STATUS_STEPS.map((step, idx) => {
                  const isPast   = idx < currentIdx;
                  const isActive = idx === currentIdx;
                  return (
                    <motion.div
                      key={step.id}
                      className="relative z-10 flex items-center gap-4"
                      animate={{ opacity: isPast || isActive ? 1 : 0.35 }}
                      transition={{ duration: 0.5 }}
                    >
                      {/* Icon Circle */}
                      <motion.div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm shrink-0 transition-all duration-500
                          ${isActive  ? `${step.color} text-white shadow-[0_0_20px_rgba(212,175,55,0.4)] scale-110` :
                            isPast    ? 'bg-primary/80 text-white' :
                                        'bg-white/10 text-gray-500'}`}
                      >
                        {step.icon}
                      </motion.div>

                      {/* Label */}
                      <div>
                        <p className={`font-semibold transition-colors duration-300 ${isActive ? 'text-secondary text-base' : 'text-gray-300 text-sm'}`}>
                          {step.label}
                        </p>
                        {isActive && (
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-xs text-gray-400 mt-0.5"
                          >
                            {idx === 1 ? 'Pesanan Anda diterima & masuk antrean dapur 🧾' :
                             idx === 2 ? 'Koki sedang menyiapkan pesanan Anda 🍳' :
                             idx === 3 ? 'Pesanan siap! Pelayan segera mengantarkan ke meja Anda 🍽️' :
                             idx === 4 ? 'Pesanan selesai disajikan. Terima kasih! 🎉' :
                             'Sedang diproses...'}
                          </motion.p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Done Banner */}
          {status === 'DONE' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
              className="mt-8 text-center"
            >
              <div className="text-6xl mb-4">🎉</div>
              <h3 className="text-2xl font-serif font-bold text-white mb-2">Selamat Menikmati!</h3>
              <p className="text-gray-400 mb-6">Makanan Anda sedang diantar ke meja.</p>
              <button onClick={() => navigate('/')} className="btn-primary px-8 py-3 rounded-full">
                Kembali ke Beranda
              </button>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
