// models/cab.js (Updated to include route-based pricing)

const mongoose = require('mongoose');

const cabSchema = new mongoose.Schema({
    carModel: { type: String, required: true },
    carType: { type: String, required: true },
    capacity: {
        seats: { type: Number, required: true },
        bags: { type: Number, required: true }
    },
    ac: { type: Boolean, default: true },
    inclusions: { type: [String], required: true },
    // A nested document for route-specific pricing
    pricingByRoute: {
        type: Map,
        of: {
            basePrice: { type: Number, required: true },
            extraKmRate: { type: Number, required: true }
        }
    },
    isRecommended: { type: Boolean, default: false },
    imageUrl: { type: String, required: true }
});

module.exports = mongoose.model('Cab', cabSchema);