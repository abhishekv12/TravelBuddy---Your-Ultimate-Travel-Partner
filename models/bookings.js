const mongoose = require('mongoose');

// Sub-schema for individual passengers
const passengerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, required: true },
}, { _id: false }); // _id: false prevents Mongoose from adding an _id to each passenger

const bookingSchema = new mongoose.Schema({
    bookingId: {
        type: String,
        required: true,
        unique: true, // Ensures every PNR is unique
    },
    userId: {
        type: String, // In a full app, this would be mongoose.Schema.Types.ObjectId and ref: 'User'
        required: true,
    },
    trainId: {
        type: String, // Should match the ID from your train data
        required: true,
    },
    trainName: String,
    classType: String,
    journeyDate: {
        type: Date,
        required: true,
    },
    from: String,
    to: String,
    passengers: [passengerSchema], // An array of passengers
    bookedAt: {
        type: Date,
        default: Date.now, // Automatically sets the booking timestamp
    },
});

module.exports = mongoose.model('Booking', bookingSchema);
