const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    // These fields are still required to identify the booking
    userId: { type: String, required: true },
    propertyId: { type: String, required: true },
    propertyName: { type: String, required: true },
    checkinDate: { type: Date, required: true },
    checkoutDate: { type: Date, required: true },
    guests: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    bookingDate: { type: Date, default: Date.now },

    // ✅ This is the key change: Payment details are now OPTIONAL
    paymentDetails: {
        orderId: { type: String },    // No longer required
        paymentId: { type: String },   // No longer required
        signature: { type: String }  // No longer required
    }
});

module.exports = mongoose.model('Booking', bookingSchema); // Use your model name