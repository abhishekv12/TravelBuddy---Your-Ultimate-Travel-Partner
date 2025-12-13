// In models/flightBooking.js

const mongoose = require('mongoose');

const flightBookingSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    pnr: { type: String, required: true, unique: true },
    bookingId: { type: String, required: true },
    bookingDate: { type: Date, default: Date.now },
    journeyDate: { type: Date, required: true },
    
    flightDetails: {
        airline: { type: String, required: true },
        flightNo: { type: String, required: true },
        logo: { type: String }
    },
    departure: {
        city: { type: String, required: true },
        airport: { type: String, required: true },
        time: { type: String, required: true }
    },
    arrival: {
        city: { type: String, required: true },
        airport: { type: String, required: true },
        time: { type: String, required: true }
    },
    duration: { type: String, required: true },
    passengerDetails: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        mobile: { type: String, required: true }
    },
    addOns: {
        seat: { type: String, default: 'Not Selected' }
    },
    fare: {
        total: { type: Number, required: true }
    },
    // ✅ ADD THIS LINE
    status: { type: String, default: 'CONFIRMED' } 
});

module.exports = mongoose.model('FlightBooking', flightBookingSchema);