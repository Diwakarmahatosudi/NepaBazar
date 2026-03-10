const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        image: String,
        price: Number,
        quantity: { type: Number, required: true, min: 1 },
        variant: { name: String, option: String },
    }],
    shippingAddress: {
        fullName: String,
        phone: String,
        street: String,
        city: String,
        district: String,
        province: String,
        postalCode: String,
        landmark: String,
    },
    paymentMethod: { type: String, enum: ['esewa', 'khalti', 'card', 'cod'], required: true },
    paymentResult: {
        id: String,
        status: String,
        updateTime: String,
        email: String,
    },
    itemsPrice: { type: Number, required: true },
    shippingPrice: { type: Number, required: true, default: 0 },
    taxPrice: { type: Number, required: true, default: 0 },
    totalPrice: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    couponCode: { type: String },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'],
        default: 'pending',
    },
    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date },
    isDelivered: { type: Boolean, default: false },
    deliveredAt: { type: Date },
    trackingNumber: { type: String },
    estimatedDelivery: { type: Date },
    notes: { type: String },
}, { timestamps: true });

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

module.exports = mongoose.model('Order', orderSchema);
