import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaEnvelope, FaLock, FaSignInAlt } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ── handle Credentials Login ─────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Email dan password harus diisi');
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/login', { email, password });
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      toast.success(`Selamat datang kembali, ${data.user.name}!`);

      // Redirect based on user role
      if (data.user.role === 'SUPER_ADMIN') {
        navigate('/admin');
      } else if (data.user.role === 'CHEF') {
        navigate('/admin/kitchen');
      } else if (data.user.role === 'CASHIER') {
        navigate('/admin/orders');
      } else {
        navigate('/'); // Fallback
      }
    } catch (err) {
      console.error('Login error:', err);
      toast.error(err.response?.data?.error || 'Gagal login. Periksa email & password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Golden Ambient Lights */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-primary/10 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-secondary/10 blur-[120px]" />

      <motion.div
        className="w-full max-w-md bg-white/5 border border-white/10 p-8 rounded-3xl backdrop-blur-md shadow-2xl relative z-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Brand Logo / Title */}
        <div className="text-center mb-6">
          <p className="font-serif text-secondary font-bold text-4xl leading-none mb-2 tracking-wide">Trikarsa</p>
          <div className="h-0.5 w-16 bg-secondary mx-auto mb-4" />
          <p className="text-gray-400 text-sm">Dashboard Admin dan Pegawai</p>
        </div>

        <motion.form
          onSubmit={handleLogin}
          className="space-y-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
              {/* Email Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-500">
                    <FaEnvelope />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="admin@trikarsa.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-all"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-500">
                    <FaLock />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary transition-all"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-dark border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <FaSignInAlt />
                    <span>Masuk</span>
                  </>
                )}
              </button>
        </motion.form>

        {/* Info Credentials */}
        <div className="mt-8 pt-6 border-t border-white/5 text-center text-xs space-y-1">
          <p><span className="text-secondary font-semibold">Admin:</span> <span className="font-mono text-gray-400">admin@trikarsa.com / admin123</span></p>
          <p><span className="text-secondary-light font-semibold">Kitchen:</span> <span className="font-mono text-gray-400">kitchen@trikarsa.com / chef123</span></p>
          <p><span className="text-primary-light font-semibold">Kasir:</span> <span className="font-mono text-gray-400">kasir@trikarsa.com / kasir123</span></p>
        </div>
      </motion.div>
    </div>
  );
}
