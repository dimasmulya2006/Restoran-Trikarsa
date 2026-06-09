const prisma = require('../prisma');

exports.getSalesReport = async (req, res) => {
  try {
    // Ambil query params untuk filter periode
    const { period, date, month } = req.query;

    // Fetch semua order PAID (tanpa batasan waktu agar bisa hitung keseluruhan)
    const orders = await prisma.order.findMany({
      where: {
        paymentStatus: 'PAID'
      },
      include: {
        items: {
          include: {
            menu: true
          }
        }
      }
    });

    // --- Hitung summary KESELURUHAN ---
    let totalRevenue = 0;
    let completedOrders = 0;
    let totalItemsSold = 0;
    const itemSalesMap = {};

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const dailyMap = {};
    const dailyOrdersMap = {};
    const dailyItemsMap = {};

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthlyMap = {};
    const monthlyOrdersMap = {};
    const monthlyItemsMap = {};
    for (let i = 0; i < 12; i++) {
      monthlyMap[i] = 0;
      monthlyOrdersMap[i] = 0;
      monthlyItemsMap[i] = 0;
    }

    // --- Hitung filtered summary berdasarkan period ---
    let filteredRevenue = 0;
    let filteredOrders = 0;
    let filteredItemsSold = 0;

    orders.forEach(order => {
      const orderDate = new Date(order.createdAt);
      const orderYear = orderDate.getFullYear();
      const orderMonth = orderDate.getMonth();
      const orderDay = orderDate.getDate();

      let orderItemsSold = 0;
      order.items.forEach(item => {
        orderItemsSold += item.quantity;
      });

      // Summary keseluruhan
      totalRevenue += order.total;
      completedOrders += 1;
      totalItemsSold += orderItemsSold;

      // Monthly chart data (tahun ini)
      if (orderYear === currentYear) {
        monthlyMap[orderMonth] += order.total;
        monthlyOrdersMap[orderMonth] += 1;
        monthlyItemsMap[orderMonth] += orderItemsSold;
      }

      // Daily chart data (bulan ini)
      if (orderYear === currentYear && orderMonth === currentMonth) {
        const dateStr = `${orderYear}-${String(orderMonth + 1).padStart(2, '0')}-${String(orderDay).padStart(2, '0')}`;
        dailyMap[dateStr] = (dailyMap[dateStr] || 0) + order.total;
        dailyOrdersMap[dateStr] = (dailyOrdersMap[dateStr] || 0) + 1;
        dailyItemsMap[dateStr] = (dailyItemsMap[dateStr] || 0) + orderItemsSold;
      }

      // Filtered summary
      if (period === 'daily' && date) {
        // Filter harian: bandingkan YYYY-MM-DD
        const orderDateStr = `${orderYear}-${String(orderMonth + 1).padStart(2, '0')}-${String(orderDay).padStart(2, '0')}`;
        if (orderDateStr === date) {
          filteredRevenue += order.total;
          filteredOrders += 1;
          filteredItemsSold += orderItemsSold;
        }
      } else if (period === 'monthly' && month) {
        // Filter bulanan: bandingkan YYYY-MM
        const orderMonthStr = `${orderYear}-${String(orderMonth + 1).padStart(2, '0')}`;
        if (orderMonthStr === month) {
          filteredRevenue += order.total;
          filteredOrders += 1;
          filteredItemsSold += orderItemsSold;
        }
      } else {
        // Keseluruhan: sama dengan total
        filteredRevenue += order.total;
        filteredOrders += 1;
        filteredItemsSold += orderItemsSold;
      }

      // Top items (tetap keseluruhan)
      order.items.forEach(item => {
        const menuId = item.menuId;
        const menuName = item.menu?.name || 'Unknown Menu';
        const itemRevenue = item.price * item.quantity;

        if (!itemSalesMap[menuId]) {
          itemSalesMap[menuId] = {
            id: menuId,
            name: menuName,
            quantity: 0,
            revenue: 0
          };
        }
        itemSalesMap[menuId].quantity += item.quantity;
        itemSalesMap[menuId].revenue += itemRevenue;
      });
    });

    const averageOrderValue = completedOrders > 0 ? (totalRevenue / completedOrders) : 0;
    const filteredAverageOrderValue = filteredOrders > 0 ? (filteredRevenue / filteredOrders) : 0;

    const dailyData = [];
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      dailyData.push({
        date: `${d} ${months[currentMonth].substring(0,3)}`,
        revenue: dailyMap[dateStr] || 0,
        ordersCount: dailyOrdersMap[dateStr] || 0
      });
    }

    const monthlyData = months.map((m, idx) => ({
      month: m,
      revenue: monthlyMap[idx],
      ordersCount: monthlyOrdersMap[idx]
    }));

    const topItems = Object.values(itemSalesMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    res.json({
      summary: {
        totalRevenue,
        totalOrders: completedOrders,
        averageOrderValue,
        totalItemsSold
      },
      filteredSummary: {
        totalRevenue: filteredRevenue,
        totalOrders: filteredOrders,
        averageOrderValue: filteredAverageOrderValue,
        totalItemsSold: filteredItemsSold
      },
      dailySales: dailyData,
      monthlySales: monthlyData,
      topItems
    });

  } catch (err) {
    console.error('Error generating sales report:', err);
    res.status(500).json({ error: err.message });
  }
};
