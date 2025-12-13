const express = require("express");
const router = express.Router();
const Hotel = require("../models/hotel"); // MongoDB model for Hotels

// ✅ GETS a LIST of hotels (all or by location)
// Handles: GET /api/hotels and GET /api/hotels?location=Mumbai
router.get("/", async (req, res) => {
    try {
        const { location } = req.query;
        let query = {};

        if (location) {
            // Case-insensitive search by location
            query.location = { $regex: new RegExp(location, "i") };
        }

        const hotels = await Hotel.find(query);
        res.json(hotels);

    } catch (err) {
        console.error("Error fetching hotels:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

// ❌ PROBLEM WAS HERE: You had another router.get("/") which was a conflict.
router.post('/', async (req, res) => {
    try {
        const newBooking = new HotelBooking(req.body);
        await newBooking.save();
        res.status(201).json({ message: 'Booking saved successfully!', booking: newBooking });
    } catch (error) {
        console.error('Error saving hotel booking:', error); // This is the important log to check!

        // NEW: More detailed error handling
        if (error.name === 'ValidationError') {
            // If it's a Mongoose validation error, send a 400 Bad Request
            return res.status(400).json({ 
                message: 'Booking data is invalid. Please check the details.',
                details: error.errors 
            });
        }
        
        // For all other errors, send a 500 Internal Server Error
        res.status(500).json({ message: 'Server error while saving booking.' });
    }
});

// ✅ SOLUTION: A new route to GET a SINGLE hotel by its ID.
// Handles: GET /api/hotels/some-unique-id
router.get("/:id", async (req, res) => {
    try {
        // Find the hotel in the database using the ID from the URL
        const hotel = await Hotel.findById(req.params.id);

        if (!hotel) {
            // If no hotel is found with that ID, send a 404 Not Found error
            return res.status(404).json({ error: "Hotel not found" });
        }

        res.json(hotel); // Send the single hotel object as the response

    } catch (err) {
        console.error("Error fetching hotel by ID:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

module.exports = router;