const mongoose = require('mongoose');

// Sub-schema for individual passengers
const passengerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, required: true },
    seat: { type: String, required: true }
}, { _id: false });

const busBookingSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    pnr: { type: String, required: true, unique: true },
    bookingId: { type: String, required: true },
    bookingDate: { type: Date, default: Date.now },
    fromCity: { type: String, required: true },
    toCity: { type: String, required: true },
    // ✅ Correct Schema Definition
    busId: { type: String, required: true },
    boardingPoint: { type: String, required: true },
    droppingPoint: { type: String, required: true },
    departureDateTime: { type: String, required: true },
    arrivalDateTime: { type: String, required: true },
    busOperator: { type: String, required: true },
    busType: { type: String, required: true },
    passengers: [passengerSchema],
    fare: {
        base: { type: Number, required: true },
        taxes: { type: Number, required: true },
        total: { type: Number, required: true }
    },
    contact: {
        operator: { type: String },
        customerCare: { type: String }
    },
    status: {
        type: String,
        required: true,
        enum: ['CONFIRMED', 'CANCELLED'],
        default: 'CONFIRMED'
    }
});

module.exports = mongoose.model('BusBooking', busBookingSchema);
