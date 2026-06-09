const prisma = require('../prisma');
const midtransClient = require('midtrans-client');

let snap = new midtransClient.Snap({
    isProduction : process.env.MIDTRANS_IS_PRODUCTION === 'true',
    serverKey : process.env.MIDTRANS_SERVER_KEY,
    clientKey : process.env.MIDTRANS_CLIENT_KEY
});

exports.midtransWebhook = async (req, res) => {
    try {
        const notificationJson = req.body;
        
        const statusResponse = await snap.transaction.notification(notificationJson);
        const orderId = statusResponse.order_id;
        const transactionStatus = statusResponse.transaction_status;
        const fraudStatus = statusResponse.fraud_status;
        const grossAmount = statusResponse.gross_amount;
        const paymentType = statusResponse.payment_type;
        const transactionId = statusResponse.transaction_id;

        console.log(`Transaction notification received. Order ID: ${orderId}. Transaction status: ${transactionStatus}. Fraud status: ${fraudStatus}`);

        const order = await prisma.order.findUnique({
            where: { orderNumber: orderId },
        });

        if (!order) {
            return res.status(404).send('Order not found');
        }

        await prisma.payment.upsert({
            where: { transactionId: transactionId },
            update: { transactionStatus: transactionStatus },
            create: {
                orderId: order.id,
                transactionId: transactionId,
                paymentType: paymentType,
                grossAmount: parseFloat(grossAmount),
                transactionStatus: transactionStatus
            }
        });

        if (transactionStatus === 'capture' || transactionStatus === 'settlement') {
            if (fraudStatus === 'accept' || !fraudStatus) {
                // Langsung set PAID agar masuk antrean dapur
                const updatedOrder = await prisma.order.update({
                    where: { id: order.id },
                    data: { 
                        status: 'PAID',
                        paymentStatus: 'PAID'
                    },
                    include: { items: { include: { menu: true } }, table: true }
                });

                req.io.emit('order_status_update', updatedOrder);
                console.log(`[Webhook] Order ${orderId} updated: PAID + PAID`);
            }
        } else if (transactionStatus === 'deny' || transactionStatus === 'cancel' || transactionStatus === 'expire') {
            await prisma.order.update({
                where: { id: order.id },
                data: { paymentStatus: 'FAILED' }
            });
            console.log(`[Webhook] Order ${orderId} payment FAILED: ${transactionStatus}`);
        }

        res.status(200).send('OK');
    } catch (error) {
        console.error('Midtrans Webhook Error:', error);
        res.status(500).send('Internal Server Error');
    }
};
