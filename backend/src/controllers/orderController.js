const prisma = require('../prisma');
const midtransClient = require('midtrans-client');


exports.createOrder = async (req, res) => {
  try {
    const { tableNumber, items, note, paymentMethod } = req.body;

    console.log(`[createOrder] Request received for tableNumber: ${tableNumber}, paymentMethod: ${paymentMethod}`);

    // Ekstrak angka dari tableNumber secara tangguh jika bertipe string (contoh: "Table 15", "Meja 15")
    let parsedTableNumber = parseInt(tableNumber);
    if (isNaN(parsedTableNumber) && typeof tableNumber === 'string') {
      const match = tableNumber.match(/\d+/);
      if (match) {
        parsedTableNumber = parseInt(match[0]);
      }
    }

    if (isNaN(parsedTableNumber)) {
      parsedTableNumber = 1; // Default fallback ke meja 1 jika gagal parsing
    }

    // Find or create table
    let table = await prisma.table.findUnique({ where: { number: parsedTableNumber } });
    if (!table) {
      table = await prisma.table.create({
        data: { number: parsedTableNumber, qrCode: `TBL-${parsedTableNumber}` }
      });
    }

    // Calculate total and validate stock
    let subtotal = 0;
    const menuUpdates = [];
    
    for (let item of items) {
      const menu = await prisma.menu.findUnique({ where: { id: item.id } });
      if (!menu) {
        return res.status(400).json({ error: `Menu dengan ID ${item.id} tidak ditemukan.` });
      }
      if (menu.stock < item.quantity) {
        return res.status(400).json({ error: `Stok menu '${menu.name}' tidak mencukupi. Sisa stok: ${menu.stock}` });
      }
      subtotal += item.price * item.quantity;
      menuUpdates.push({ id: item.id, qty: item.quantity });
    }

    const tax = subtotal * 0.11;
    const serviceCharge = subtotal * 0.05;
    const total = subtotal + tax + serviceCharge;

    const orderNumber = `TRK-${Date.now()}`;

    // Update table status to OCCUPIED
    await prisma.table.update({
      where: { id: table.id },
      data: { status: 'OCCUPIED' }
    });

    // Decrement stock for each item
    for (let update of menuUpdates) {
      await prisma.menu.update({
        where: { id: update.id },
        data: { stock: { decrement: update.qty } }
      });
    }

    const isCash = paymentMethod === 'CASH';

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerName: 'Guest',
        tableId: table.id,
        subtotal,
        tax,
        serviceCharge,
        total,
        paymentMethod,
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        items: {
          create: items.map(i => ({
            menuId: i.id,
            quantity: i.quantity,
            price: i.price,
            note: i.note || ''
          }))
        }
      },
      include: { items: { include: { menu: true } }, table: true }
    });

    let snapToken = null;

    if (!isCash) {
      try {
        let snap = new midtransClient.Snap({
            isProduction : process.env.MIDTRANS_IS_PRODUCTION === 'true',
            serverKey : process.env.MIDTRANS_SERVER_KEY,
            clientKey : process.env.MIDTRANS_CLIENT_KEY
        });

        let parameter = {
            transaction_details: {
                order_id: orderNumber,
                gross_amount: Math.round(total)
            },
            customer_details: {
                first_name: "Pelanggan Meja " + parsedTableNumber
            }
        };

        snapToken = await snap.createTransactionToken(parameter);
      } catch (midtransErr) {
        console.error("Midtrans Error:", midtransErr.message);
        throw new Error("Gagal menghubungkan ke Midtrans. Silakan coba lagi atau gunakan Cash.");
      }
    }

    req.io.emit('new_order', order);
    
    res.status(201).json({ ...order, snapToken });
  } catch (err) {
    console.error("Create Order Error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, estimatedMinutes } = req.body;

    const updateData = { status };
    if (estimatedMinutes !== undefined) {
      updateData.estimatedMinutes = estimatedMinutes ? parseInt(estimatedMinutes) : null;
    }
    
    // Jika status diubah ke PAID, COOKING, READY, atau DONE, update paymentStatus juga
    if (status === 'PAID' || status === 'COOKING' || status === 'READY' || status === 'DONE') {
      updateData.paymentStatus = 'PAID';
    }

    const order = await prisma.order.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: { items: { include: { menu: true } }, table: true }
    });

    // Update Table Status & Restore Stock if needed
    if (status === 'DONE' || status === 'CANCELLED') {
      await prisma.table.update({
        where: { id: order.tableId },
        data: { status: 'AVAILABLE' }
      });
      
      if (status === 'CANCELLED') {
        for (let item of order.items) {
          await prisma.menu.update({
            where: { id: item.menuId },
            data: { stock: { increment: item.quantity } }
          });
        }
      }
    }

    req.io.emit('order_status_update', order);
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Konfirmasi pembayaran QRIS manual (untuk kasir / development)
exports.confirmPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.update({
      where: { id: parseInt(id) },
      data: { status: 'PAID', paymentStatus: 'PAID' },
      include: { items: { include: { menu: true } }, table: true }
    });

    // Cek apakah payment record sudah ada, jika belum buat baru
    const existingPayment = await prisma.payment.findFirst({
      where: { orderId: order.id }
    });
    if (!existingPayment) {
      await prisma.payment.create({
        data: {
          orderId: order.id,
          transactionId: `MAN-${Date.now()}`,
          paymentType: order.paymentMethod || 'MANUAL',
          grossAmount: order.total,
          transactionStatus: 'settlement'
        }
      });
      console.log(`[confirmPayment] Payment record manually created for Order ID: ${order.id}`);
    }

    req.io.emit('order_status_update', order);
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { menu: true } }, table: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Ambil 1 order by orderNumber (public, untuk halaman status pelanggan)
exports.getOrderByNumber = async (req, res) => {
  try {
    const { orderNumber } = req.params;
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: { include: { menu: true } }, table: true }
    });
    if (!order) return res.status(404).json({ error: 'Order tidak ditemukan' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Verifikasi pembayaran langsung ke Midtrans API (untuk simulator / dev)
// Dipanggil dari frontend setelah onSuccess Snap
exports.verifyPayment = async (req, res) => {
  try {
    const { orderNumber } = req.params;

    const core = new midtransClient.CoreApi({
      isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
      serverKey: process.env.MIDTRANS_SERVER_KEY,
      clientKey: process.env.MIDTRANS_CLIENT_KEY
    });

    let statusResponse;
    try {
      statusResponse = await core.transaction.status(orderNumber);
    } catch (midtransErr) {
      console.error('Midtrans status check error:', midtransErr.message);
      return res.status(400).json({ success: false, message: 'Transaksi belum ditemukan di Midtrans' });
    }

    const transactionStatus = statusResponse.transaction_status;
    const fraudStatus = statusResponse.fraud_status;

    console.log(`[verifyPayment] ${orderNumber} → status: ${transactionStatus}, fraud: ${fraudStatus}`);

    const isPaid =
      (transactionStatus === 'settlement' || transactionStatus === 'capture') &&
      (!fraudStatus || fraudStatus === 'accept');

    if (isPaid) {
      const orderToUpdate = await prisma.order.findUnique({
        where: { orderNumber }
      });

      if (orderToUpdate) {
        // Upsert record payment di database dari info midtrans
        await prisma.payment.upsert({
          where: { transactionId: statusResponse.transaction_id },
          update: { transactionStatus: transactionStatus },
          create: {
            orderId: orderToUpdate.id,
            transactionId: statusResponse.transaction_id,
            paymentType: statusResponse.payment_type,
            grossAmount: parseFloat(statusResponse.gross_amount),
            transactionStatus: transactionStatus
          }
        });
      }

      const order = await prisma.order.update({
        where: { orderNumber },
        data: { status: 'PAID', paymentStatus: 'PAID' },
        include: { items: { include: { menu: true } }, table: true }
      });
      req.io.emit('order_status_update', order);
      return res.json({ success: true, order });
    }

    // Belum lunas — kembalikan status sekarang
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: { include: { menu: true } }, table: true }
    });
    res.json({ success: false, status: transactionStatus, order });
  } catch (err) {
    console.error('Verify Payment Error:', err);
    res.status(500).json({ error: err.message });
  }
};
