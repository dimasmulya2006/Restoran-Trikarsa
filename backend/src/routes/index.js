const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const menuController = require('../controllers/menuController');
const orderController = require('../controllers/orderController');
const tableController = require('../controllers/tableController');
const reportController = require('../controllers/reportController');
const webhookController = require('../controllers/webhookController');

const { verifyToken, isAdmin, isAdminOrCashier } = require('../middlewares/auth');
const { uploadSingleImage } = require('../middlewares/upload');

// Auth Routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/qr-login', authController.qrLogin);

// Menu Routes
router.get('/menu', menuController.getAllMenus);
router.post('/menu', verifyToken, isAdmin, uploadSingleImage, menuController.createMenu);
router.put('/menu/:id', verifyToken, isAdmin, uploadSingleImage, menuController.updateMenu);
router.delete('/menu/:id', verifyToken, isAdmin, menuController.deleteMenu);

// Category Routes
router.get('/categories', menuController.getCategories);
router.post('/categories', verifyToken, isAdmin, menuController.createCategory);
router.put('/categories/:id', verifyToken, isAdmin, menuController.updateCategory);
router.delete('/categories/:id', verifyToken, isAdmin, menuController.deleteCategory);

// Table Routes
router.get('/tables', verifyToken, tableController.getAllTables);
router.post('/tables', verifyToken, isAdminOrCashier, tableController.createTable);
router.put('/tables/:id', verifyToken, isAdminOrCashier, tableController.updateTable);
router.delete('/tables/:id', verifyToken, isAdminOrCashier, tableController.deleteTable);

// Order Routes
router.post('/orders', orderController.createOrder);                              // public for customers
router.get('/orders/detail/:orderNumber', orderController.getOrderByNumber);      // public - status pelanggan
router.post('/orders/:orderNumber/verify-payment', orderController.verifyPayment); // public - verifikasi Midtrans
router.get('/orders', verifyToken, orderController.getOrders);                    // admin/cashier/kitchen
router.put('/orders/:id/status', verifyToken, orderController.updateOrderStatus);
router.put('/orders/:id/confirm-payment', verifyToken, orderController.confirmPayment); // kasir konfirmasi QRIS manual

// Report Routes
router.get('/reports/sales', verifyToken, isAdmin, reportController.getSalesReport);

// Webhook
router.post('/webhook/midtrans', webhookController.midtransWebhook);

module.exports = router;
