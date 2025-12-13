// In models/trainBooking.js

const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, required: true },
    berth: { type: String, default: 'No Preference' },

    // ✅ THIS FIELD WAS MISSING
    seatInfo: { type: String }
});

const bookingSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    bookingId: { type: String, required: true, unique: true },
    transactionId: { type: String, required: true },
    trainName: { type: String, required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    journeyDate: { type: Date, required: true },
    departureTime: { type: String },
    arrivalTime: { type: String },
    selectedClass: { type: String, required: true },
    passengers: [passengerSchema],

    // ✅ ADD THIS OBJECT TO YOUR SCHEMA
    contactDetails: {
        email: { type: String, required: true },
        mobile: { type: String, required: true }
    }, // This now uses the corrected schema above
    totalFareWithFee: { type: Number, required: true },
    bookingDate: { type: Date, default: Date.now },
    status: { type: String, default: 'CONFIRMED' }
});

module.exports = mongoose.model('TrainBooking', bookingSchema);