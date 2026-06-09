import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FaMoneyBillWave, FaUtensils, FaClipboardList, FaChartLine, FaCalendarAlt } from 'react-icons/fa';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function SalesReport() {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState('daily'); // 'daily' or 'monthly'

  // Filter state untuk 4 kotak ringkasan
  const [periodFilter, setPeriodFilter] = useState('all'); // 'daily', 'monthly', 'all'
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0]; // YYYY-MM-DD
  });
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM
  });

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (periodFilter === 'daily') {
        params.period = 'daily';
        params.date = selectedDate;
      } else if (periodFilter === 'monthly') {
        params.period = 'monthly';
        params.month = selectedMonth;
      } else {
        params.period = 'all';
      }

      const { data } = await axios.get('/api/reports/sales', { params });
      setReportData(data);
    } catch (err) {
      toast.error('Gagal memuat laporan penjualan');
    } finally {
      setLoading(false);
    }
  }, [periodFilter, selectedDate, selectedMonth]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  if (loading) {
    return (
      <div className="flex justify-center py-20 bg-transparent min-h-full">
        <div className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="text-center py-20 bg-transparent min-h-full text-gray-500">
        Laporan tidak tersedia.
      </div>
    );
  }

  const { filteredSummary, dailySales, monthlySales, topItems } = reportData;

  // Label dinamis untuk kotak ringkasan
  const getPeriodLabel = () => {
    if (periodFilter === 'daily') {
      const d = new Date(selectedDate + 'T00:00:00');
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    if (periodFilter === 'monthly') {
      const [y, m] = selectedMonth.split('-');
      const d = new Date(Number(y), Number(m) - 1, 1);
      return d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    }
    return 'Keseluruhan';
  };

  const periodLabel = getPeriodLabel();

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-950/95 border border-gray-100 p-4 rounded-xl shadow-2xl font-sans">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">{payload[0].payload.date || payload[0].payload.month}</p>
          <p className="text-secondary font-bold font-mono text-sm">
            Rp {payload[0].value.toLocaleString('id-ID')}
          </p>
          <p className="text-gray-500 text-xxs mt-0.5">
            {payload[0].payload.ordersCount} Pesanan
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 md:p-8 bg-transparent min-h-full">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-gray-800">Laporan Penjualan</h1>
          <p className="text-gray-500 mt-1 text-sm font-light">Pantau performa bisnis, pendapatan harian, pendapatan bulanan, dan menu terlaris.</p>
        </div>

        {/* Filter Periode */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex bg-white border border-gray-200 p-1 rounded-xl gap-1">
            <button
              onClick={() => setPeriodFilter('daily')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${periodFilter === 'daily' ? 'bg-secondary text-dark' : 'text-gray-500 hover:text-gray-800'}`}
            >
              <FaCalendarAlt className="inline mr-1.5 text-[10px] -mt-0.5" />
              Harian
            </button>
            <button
              onClick={() => setPeriodFilter('monthly')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${periodFilter === 'monthly' ? 'bg-secondary text-dark' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Bulanan
            </button>
            <button
              onClick={() => setPeriodFilter('all')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${periodFilter === 'all' ? 'bg-secondary text-dark' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Keseluruhan
            </button>
          </div>

          {/* Date/Month picker */}
          {periodFilter === 'daily' && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-white border-2 border-secondary/30 text-primary shadow-sm text-xs font-bold font-mono px-3 py-2 rounded-xl outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 hover:border-secondary/50 transition"
            />
          )}
          {periodFilter === 'monthly' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-white border-2 border-secondary/30 text-primary shadow-sm text-xs font-bold font-mono px-3 py-2 rounded-xl outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 hover:border-secondary/50 transition"
            />
          )}

          {/* Label periode aktif */}
          <span className="text-gray-500 text-xs ml-auto">
            Menampilkan: <span className="text-secondary font-semibold">{periodLabel}</span>
          </span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {/* Revenue */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 flex items-center gap-5">
            <div className="w-14 h-14 bg-secondary/15 text-secondary border border-secondary/10 rounded-2xl flex items-center justify-center text-2xl shrink-0">
              <FaMoneyBillWave />
            </div>
            <div>
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Pendapatan {periodFilter === 'all' ? 'Keseluruhan' : periodFilter === 'monthly' ? 'Bulanan' : 'Harian'}</p>
              <p className="text-xl font-bold font-mono text-gray-800 mt-1">Rp {filteredSummary.totalRevenue.toLocaleString('id-ID')}</p>
            </div>
          </div>

          {/* Orders count */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 flex items-center gap-5">
            <div className="w-14 h-14 bg-green-500/15 text-green-400 border border-green-500/10 rounded-2xl flex items-center justify-center text-2xl shrink-0">
              <FaClipboardList />
            </div>
            <div>
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Total Pesanan</p>
              <p className="text-2xl font-bold font-mono text-gray-800 mt-0.5">{filteredSummary.totalOrders}</p>
            </div>
          </div>

          {/* Average Order Value */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-500/15 text-blue-400 border border-blue-500/10 rounded-2xl flex items-center justify-center text-2xl shrink-0">
              <FaChartLine />
            </div>
            <div>
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Rata-rata Order</p>
              <p className="text-xl font-bold font-mono text-gray-800 mt-1">Rp {Math.round(filteredSummary.averageOrderValue).toLocaleString('id-ID')}</p>
            </div>
          </div>

          {/* Items sold */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 flex items-center gap-5">
            <div className="w-14 h-14 bg-purple-500/15 text-purple-400 border border-purple-500/10 rounded-2xl flex items-center justify-center text-2xl shrink-0">
              <FaUtensils />
            </div>
            <div>
              <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Total Item Terjual</p>
              <p className="text-2xl font-bold font-mono text-gray-800 mt-0.5">{filteredSummary.totalItemsSold}</p>
            </div>
          </div>
        </div>

        {/* Charts & Top Items */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 lg:col-span-2 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Grafik Pendapatan</h2>
                <p className="text-gray-500 text-xs">Visualisasi pendapatan lunas saat ini.</p>
              </div>
              <div className="flex bg-white border border-gray-200 p-1 rounded-xl gap-1">
                <button
                  onClick={() => setChartType('daily')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${chartType === 'daily' ? 'bg-secondary text-dark' : 'text-gray-500 hover:text-gray-800'}`}
                >
                  Harian
                </button>
                <button
                  onClick={() => setChartType('monthly')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${chartType === 'monthly' ? 'bg-secondary text-dark' : 'text-gray-500 hover:text-gray-800'}`}
                >
                  Bulanan
                </button>
              </div>
            </div>

            {/* Recharts Container */}
            <div className="h-80 w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'daily' ? (
                  <AreaChart data={dailySales} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                ) : (
                  <BarChart data={monthlySales} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="revenue" fill="#D4AF37" radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Selling Items */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 flex flex-col">
            <h2 className="text-lg font-bold text-gray-800 mb-1">5 Menu Terlaris</h2>
            <p className="text-gray-500 text-xs mb-6">Menu paling favorit dipesan pelanggan.</p>

            <div className="space-y-5 flex-1 justify-center flex flex-col">
              {topItems.length === 0 ? (
                <p className="text-gray-500 text-sm text-center">Belum ada data penjualan.</p>
              ) : (
                topItems.map((item, idx) => {
                  const maxQty = topItems[0].quantity;
                  const percent = Math.round((item.quantity / maxQty) * 100);
                  return (
                    <div key={item.id} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="font-semibold text-gray-200">{idx + 1}. {item.name}</span>
                        <span className="font-bold text-gray-800 font-mono">{item.quantity} porsi</span>
                      </div>
                      {/* Custom progress bar */}
                      <div className="h-2 w-full bg-white rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-secondary rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ duration: 0.8, delay: idx * 0.1 }}
                        />
                      </div>
                      <p className="text-right text-xxs font-mono text-gray-500">Rp {item.revenue.toLocaleString('id-ID')}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

