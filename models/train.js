const mongoose = require('mongoose');

// Schema for the nested 'classes' array
const ClassSchema = new mongoose.Schema({
    type: { type: String, required: true },
    price: { type: Number, required: true },
    
    // ✅ CHANGED: from 'available' to 'totalSeats'
    totalSeats: { type: Number, required: true }, 
});

// Main schema for the Train document
const TrainSchema = new mongoose.Schema({
    name: { type: String, required: true },
    
    runson: {
        type: [String], // e.g., ["S", "M", "T", "W", "T", "F", "S"]
        required: true 
    },

    from: { type: String, required: true },
    to: { type: String, required: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    duration: { type: String, required: true },
    departureStation: { type: String, required: true },
    arrivalStation: { type: String, required: true },
    classes: [ClassSchema]
}, { timestamps: true });

module.exports = mongoose.model('Train', TrainSchema);