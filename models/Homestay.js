const mongoose = require('mongoose');

const roomOptionSchema = new mongoose.Schema({
    name: { type: String, required: true }, // e.g., "2 Beds Combo", "Deluxe Room Only"
    description: { type: String, default: "" }, // e.g., "2 x Mixed Dorm | 1 Bed in a 8-Bunk Bed AC Dorm"
    image: { type: String, default: "https://placehold.co/300x200?text=Room" },
    guests: { type: Number, default: 1 }, // e.g., 2 Adults
    bedDetails: { type: String, default: "" }, // e.g., "1 Bunk Bed", "1 Double Bed"
    isRefundable: { type: Boolean, default: false }, // "Non-Refundable"
    basePrice: { type: Number, required: true }, // The starting or actual price
    originalPrice: { type: Number, default: 0 }, // The strikethrough price (if applicable)
    inclusions: [String], // e.g., ["Free Cancellation", "Near Airport", "Free WiFi"]
    // You can add more specific details like 'acType', 'bathroomType' if needed
});

const homestaySchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    type: { 
        type: String, 
        required: true,
        enum: ['Villa', 'Apartment', 'Private Room', 'House', 'Cottage', 'Hostel'] // Added Hostel
    },
    location: {
        city: { type: String, required: true, index: true },
        area: { type: String, required: true },
        address: { type: String, required: true }
    },
    pricePerNight: { type: Number, required: true }, // This will be used for general search results
    rating: {
        value: { type: Number, default: 0, min: 0, max: 5 },
        count: { type: Number, default: 0 }
    },
    bedrooms: { type: Number, default: 1, min: 0 }, // Can be 0 for dorms
    maxGuests: { type: Number, default: 1, min: 1 },
    amenities: [String],
    images: {
        main: { type: String, required: true },
        gallery: [String]
    },
    description: { type: String, required: true },
    isLuxe: { type: Boolean, default: false },
    rooms: [roomOptionSchema] // ✅ NEW: Array of room options for this property
}, { timestamps: true });

module.exports = mongoose.model('Homestay', homestaySchema);