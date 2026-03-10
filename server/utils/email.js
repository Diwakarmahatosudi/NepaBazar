const nodemailer = require('nodemailer');

const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
};

const sendEmail = async ({ to, subject, html }) => {
    try {
        if (process.env.NODE_ENV === 'development') {
            console.log(`📧 Email (dev mode): To: ${to}, Subject: ${subject}`);
            return { success: true, dev: true };
        }
        const transporter = createTransporter();
        await transporter.sendMail({
            from: `"NepaBazar" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
        });
        return { success: true };
    } catch (error) {
        console.error('Email error:', error);
        return { success: false, error: error.message };
    }
};

const sendOrderConfirmation = (to, order) => {
    return sendEmail({
        to,
        subject: `Order Confirmed - #${order._id}`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #FF6B35, #F7931E); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">NepaBazar</h1>
        </div>
        <div style="padding: 20px;">
          <h2>Order Confirmed! 🎉</h2>
          <p>Your order <strong>#${order._id}</strong> has been placed successfully.</p>
          <p><strong>Total:</strong> NPR ${order.totalPrice}</p>
          <p><strong>Payment:</strong> ${order.paymentMethod.toUpperCase()}</p>
          <p><strong>Items:</strong> ${order.items.length} item(s)</p>
          <hr>
          <p>Thank you for shopping at NepaBazar!</p>
        </div>
      </div>
    `,
    });
};

const sendShippingUpdate = (to, order) => {
    return sendEmail({
        to,
        subject: `Order Shipped - #${order._id}`,
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #FF6B35, #F7931E); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">NepaBazar</h1>
        </div>
        <div style="padding: 20px;">
          <h2>Order Shipped! 🚚</h2>
          <p>Your order <strong>#${order._id}</strong> has been shipped.</p>
          ${order.trackingNumber ? `<p><strong>Tracking:</strong> ${order.trackingNumber}</p>` : ''}
          <p><strong>Estimated Delivery:</strong> ${order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : '3-5 business days'}</p>
        </div>
      </div>
    `,
    });
};

module.exports = { sendEmail, sendOrderConfirmation, sendShippingUpdate };
