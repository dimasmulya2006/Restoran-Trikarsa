import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaArrowLeft, FaTrash, FaMinus, FaPlus, FaQrcode, FaMoneyBillWave, FaCheckCircle } from 'react-icons/fa';
import { Toaster, toast } from 'react-hot-toast';
import axios from 'axios';
import useStore from '../../store/useStore';

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, updateNote, clearCart, tableNumber } = useStore();

  const [paymentMethod, setPaymentMethod] = useState('QRIS');
  const [isLoading, setIsLoading] = useState(false);

  const subtotal = cart.reduce((t, i) => t + i.price * i.quantity, 0);
  const tax = subtotal * 0.11;
  const service = subtotal * 0.05;
  const total = subtotal + tax + service;

  const table = tableNumber || localStorage.getItem('tableNumber') || '1';

    const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsLoading(true);
    try {
      const payload = {
        tableNumber: table,
        paymentMethod,
        items: cart.map(i => ({
          id: i.id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          note: i.note || '',
        })),
      };
      const { data } = await axios.post('/api/orders', payload);
      
      if (data.snapToken && window.snap) {
        window.snap.pay(data.snapToken, {
          onSuccess: async function(result) {
            // Langsung verifikasi ke Midtrans API → update DB → dapur masak
            try {
              await axios.post(`/api/orders/${data.orderNumber}/verify-payment`);
            } catch (e) {
              console.error('Verify payment error:', e);
            }
            clearCart();
            toast.success('Pembayaran berhasil! Pesanan dikirim ke dapur 🍳');
            navigate(`/status/${data.orderNumber}`);
          },
          onPending: async function(result) {
            // Coba verifikasi dulu, mungkin simulator sudah settlement
            try {
              await axios.post(`/api/orders/${data.orderNumber}/verify-payment`);
            } catch (e) {
              console.error('Verify payment pending error:', e);
            }
            clearCart();
            toast.success('Menunggu konfirmasi pembayaran...');
            navigate(`/status/${data.orderNumber}`);
          },
          onError: function(result) {
            toast.error('Pembayaran gagal!');
            setIsLoading(false);
          },
          onClose: function() {
            toast('Anda menutup popup pembayaran', { icon: '⚠️' });
            setIsLoading(false);
          }
        });
      } else {
        clearCart();
        toast.success('Pesanan berhasil dikirim!');
        navigate(`/status/${data.orderNumber}`);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Terjadi kesalahan pada server.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Toaster position="top-center" />

      {/* Header */}
      <header className="bg-white text-secondary p-4 flex items-center shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <button onClick={() => navigate(-1)} className="p-2 mr-3 bg-gray-100 text-secondary rounded-full hover:bg-gray-200 transition">
          <FaArrowLeft />
        </button>
        <div className="flex flex-col">
          <h1 className="text-xl font-sans font-bold uppercase tracking-wide leading-tight">Your Cart</h1>
        </div>
        <span className="ml-auto text-xs font-bold text-gray-500 uppercase bg-gray-100 px-3 py-1 rounded-full">Table {table}</span>
      </header>

      <div className="flex-1 p-4 overflow-y-auto pb-32">
        {/* Empty State */}
        {cart.length === 0 ? (
          <div className="text-center mt-20">
            <div className="text-8xl mb-4">🛒</div>
            <p className="text-gray-500 text-lg mb-4">Keranjang masih kosong.</p>
            <button onClick={() => navigate(-1)} className="btn-primary px-6 py-3">
              Kembali ke Menu
            </button>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="space-y-3 mb-6">
              <AnimatePresence>
                {cart.map(item => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4"
                  >
                    <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-xl" />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-gray-900 truncate pr-2">{item.name}</h3>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-400 hover:text-red-600 p-1 shrink-0 transition"
                        >
                          <FaTrash size={13} />
                        </button>
                      </div>
                      <p className="text-primary font-bold text-sm mt-0.5">
                        Rp {item.price.toLocaleString('id-ID')}
                      </p>

                      {/* Note */}
                      <input
                        type="text"
                        placeholder="Catatan (opsional)..."
                        className="text-xs border-b border-gray-200 outline-none w-full py-1 mt-2 bg-transparent text-gray-600 placeholder-gray-400"
                        value={item.note || ''}
                        onChange={e => updateNote(item.id, e.target.value)}
                      />

                      {/* Qty & subtotal */}
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-2 py-1">
                          <button
                            onClick={() => item.quantity === 1 ? removeFromCart(item.id) : updateQuantity(item.id, item.quantity - 1)}
                            className="text-gray-500 hover:text-primary transition"
                          >
                            <FaMinus size={10} />
                          </button>
                          <span className="text-sm font-bold w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="text-primary"
                          >
                            <FaPlus size={10} />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">
                          Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
              <h3 className="font-bold font-serif text-lg mb-3 text-gray-800">Metode Pembayaran</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'QRIS', label: 'QRIS / E-Wallet', icon: <FaQrcode className="text-xl" /> },
                  { id: 'CASH', label: 'Cash di Kasir', icon: <FaMoneyBillWave className="text-xl" /> },
                ].map(m => (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      paymentMethod === m.id
                        ? 'border-primary bg-primary/5 text-primary'
                        : 'border-gray-200 text-gray-500 hover:border-gray-300'
                    }`}
                  >
                    {m.icon}
                    <span className="text-sm font-medium text-center leading-tight">{m.label}</span>
                    {paymentMethod === m.id && <FaCheckCircle className="text-primary" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-bold font-serif text-lg mb-4 text-gray-800">Ringkasan Pembayaran</h3>
              <div className="space-y-2.5 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pajak (11%)</span>
                  <span>Rp {Math.round(tax).toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Service (5%)</span>
                  <span>Rp {Math.round(service).toLocaleString('id-ID')}</span>
                </div>
                <hr className="border-gray-100" />
                <div className="flex justify-between font-bold text-base text-dark pt-1">
                  <span>Total</span>
                  <span className="text-primary text-lg">Rp {Math.round(total).toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Sticky Checkout Button */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 w-full p-4 bg-white border-t border-gray-100 z-50 shadow-2xl">
          <button
            onClick={handleCheckout}
            disabled={isLoading}
            className="w-full btn-primary py-4 text-base rounded-xl flex justify-between px-6 items-center disabled:opacity-70"
          >
            <span>{isLoading ? 'Memproses...' : 'Bayar Sekarang'}</span>
            <span className="font-bold">Rp {Math.round(total).toLocaleString('id-ID')}</span>
          </button>
        </div>
      )}
    </div>
  );
}
