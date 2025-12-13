const mongoose = require('mongoose');

const busSchema = new mongoose.Schema({
    // Using a simple, unique string for the ID you use on the frontend
    from: { type: String, required: true },
    to: { type: String, required: true },
    busId: {
        type: String,
        required: true,
        unique: true
    },
    operator: {
        type: String,
        required: true
    },
    busType: {
        type: String,
        required: true
    },
    departure: {
        type: String,
        required: true
    },
    arrival: {
        type: String,
        required: true
    },
    duration: {
        type: String,
        required: true
    },
    rating: {
        type: Number,
        default: 0
    },
    price: {
        type: Number,
        required: true
    },
    seatsAvailable: {
        type: Number,
        required: true
    },
    // You can add these fields later to filter by route
    // from: { type: String, required: true },
    // to: { type: String, required: true },
});

const Bus = mongoose.model('Bus', busSchema);

module.exports = Bus;
