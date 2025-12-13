const express = require('express');
const router = express.Router();
// This path is correct based on your file structure.
const Bus = require('../models/bus');

// @route   GET /api/buses
// @desc    Get all available buses
// @access  Public
router.get('/', async (req, res) => {
    try {
        // Create a filter object from the query parameters
        const { from, to } = req.query;
        const filter = {};

        // The search is now case-insensitive.
        if (from) {
            filter.from = { $regex: new RegExp(from.split(',')[0], 'i') };
        }
        if (to) {
            filter.to = { $regex: new RegExp(to.split(',')[0], 'i') };
        }

        // --- DEBUGGING LOGS ---
        // These will show in your Node.js server terminal.
        console.log('--- New Bus Search ---');
        console.log('Received Query Params:', req.query);
        console.log('Constructed MongoDB Filter:', JSON.stringify(filter));

        // Use the filter object in the find() method
        const buses = await Bus.find(filter);

        console.log('Buses Found:', buses.length);
        console.log('----------------------');

        res.json(buses);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/buses
// @desc    Add a new bus to the database
// @access  Private (should be protected in a real app)
router.post('/', async (req, res) => {
    try {
        // The bus data will be sent in the request body
        const newBus = new Bus(req.body);

        // Save the new bus to the database
        const bus = await newBus.save();

        // --- FIX ---
        // Changed buses to bus to match the variable above.
        res.status(201).json(bus);

    } catch (err) {
        console.error(err.message);
        // Handle potential validation errors or if a busId already exists
        if (err.code === 11000) { // MongoDB duplicate key error
            return res.status(400).json({ msg: 'Error: A bus with this busId already exists.' });
        }
        res.status(500).send('Server Error');
    }
});
router.get('/availability', async (req, res) => {
    const { from, to, date } = req.query;
    if (!from || !to || !date) {
        return res.status(400).json({ message: 'Missing required query parameters' });
    }

    try {
        // --- 1. Find all buses that run on the requested route ---
        const relevantBuses = await Bus.find({
            from: new RegExp(from, 'i'),
            to: new RegExp(to, 'i')
        });

        // --- 2. Find all CONFIRMED bookings for the specified date ---
        const startDate = new Date(date);
        startDate.setUTCHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setUTCHours(23, 59, 59, 999);

        const bookingsOnDate = await BusBooking.find({
            departureDateTime: { $gte: startDate.toISOString(), $lte: endDate.toISOString() },
            status: 'CONFIRMED' // ✅ THIS LINE IS CRITICAL
        });

        // --- 3. Calculate and return final availability for each bus ---
        const busesWithAvailability = relevantBuses.map(bus => {
            // Count how many seats are booked for this specific bus
            const bookedSeatsCount = bookingsOnDate
                .filter(booking => booking.busId === bus.busId) // Filter bookings for this bus
                .reduce((total, booking) => total + (booking.passengers ? booking.passengers.length : 0), 0);

            const availableSeats = bus.totalSeats - bookedSeatsCount;

            // Return a new bus object with the updated seat count
            return {
                ...bus.toObject(),
                seatsAvailable: availableSeats > 0 ? availableSeats : 0
            };
        });

        res.status(200).json(busesWithAvailability);

    } catch (error) {
        console.error("Error fetching bus availability:", error);
        res.status(500).json({ message: 'Server error while fetching availability.' });
    }
});


module.exports = router;

