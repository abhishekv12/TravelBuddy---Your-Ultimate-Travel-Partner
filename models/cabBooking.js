const mongoose = require('mongoose');

const cabBookingSchema = new mongoose.Schema({
    // ✨ THIS IS THE ONLY LINE THAT NEEDS TO CHANGE
    userId: { type: String, required: true }, 

    bookingId: { type: String, required: true, unique: true }, // From Razorpay
    pnr: { type: String, required: true, unique: true },
    bookingDate: { type: Date, default: Date.now },
    journeyDate: { type: String, required: true },
    route: {
        from: { type: String, required: true },
        to: { type: String, required: true }
    },
    passengerDetails: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        mobile: { type: String, required: true }
    },
    cabDetails: {
        carModel: { type: String, required: true },
        carType: { type: String, required: true },
        imageUrl: { type: String, required: true }
    },
    fare: {
        total: { type: Number, required: true }
    }
});

module.exports = mongoose.model('CabBooking', cabBookingSchema);