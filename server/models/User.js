const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['buyer', 'seller', 'admin'], default: 'buyer' },
    avatar: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: {
        street: String,
        city: String,
        district: String,
        province: String,
        postalCode: String,
    },
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    gamification: {
        points: { type: Number, default: 0 },
        streak: { type: Number, default: 0 },
        lastLogin: { type: Date },
        badges: [{ name: String, earnedAt: Date, icon: String }],
        level: { type: Number, default: 1 },
    },
    language: { type: String, enum: ['en', 'ne'], default: 'en' },
    isVerified: { type: Boolean, default: false },
    oauthProvider: { type: String },
    oauthId: { type: String },
}, { timestamps: true });

userSchema.index({ role: 1 });

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
