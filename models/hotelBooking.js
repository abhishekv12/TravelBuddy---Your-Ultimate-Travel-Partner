const mongoose = require('mongoose');

const hotelBookingSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    bookingId: { type: String, required: true, unique: true },
    paymentId: { type: String, required: true },
    bookingDate: { type: Date, default: Date.now },

    hotel: {
        name: String,
        address: String,
        image: String
    },
    // This 'room' section is now correct
    room: {
        type: { type: String },
        inclusions: [String]
    },
    dates: {
        checkin: String,
        checkout: String,
        nights: Number
    },
    guest: {
        name: String,
        email: String,
        mobile: String
    },
    payment: {
        totalAmount: Number
    }
});

const HotelBooking = mongoose.model('HotelBooking', hotelBookingSchema);

module.exports = HotelBooking;