const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    roomId: { type: String, required: true, unique: true },
    type: { type: String, required: true }, // e.g., "Deluxe Room"
    size: { type: Number, required: true }, // e.g., 269
    bedType: { type: String, required: true }, // e.g., "1 King Bed"
    amenities: [String], // Amenities specific to the room
    plan: { type: String, required: true }, // e.g., "Free Cancellation"
    inclusions: [String], // e.g., ["Free Breakfast", "10% off..."]
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    taxes: { type: Number, required: true }
});

const hotelSchema = new mongoose.Schema({
    name: { type: String, required: true },
    location: { type: String, required: true },
    address: { type: String, required: true }, // Add a more specific address
    rating: { type: Number, required: true },
    reviews: { type: Number, required: true },
    images: [String], // Change to an array for a gallery
    rooms: [roomSchema] // Embed the rooms schema
});

const Hotel = mongoose.model('Hotel', hotelSchema);

module.exports = Hotel;