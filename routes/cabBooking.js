const express = require('express');
const router = express.Router();
const CabBooking = require('../models/cabBooking'); // Adjust path if needed

// POST /api/cab-bookings - SAVE A NEW CAB BOOKING
router.post('/', async (req, res) => {
    try {
        const newBooking = new CabBooking(req.body);
        await newBooking.save();
        res.status(201).json({ message: 'Cab booking saved successfully!', bookingDetails: newBooking });
    } catch (error) {
        console.error('Error saving cab booking:', error);
        res.status(500).json({ message: 'Failed to save cab booking.', error: error.message });
    }
});

// GET /api/cab-bookings/:userId - FETCH BOOKINGS FOR A USER
router.get('/:userId', async (req, res) => {
    try {
        const bookings = await CabBooking.find({ userId: req.params.userId }).sort({ bookingDate: -1 });
        res.status(200).json(bookings);
    } catch (error) {
        console.error('Error fetching cab bookings:', error);
        res.status(500).json({ message: 'Failed to fetch cab bookings.', error: error.message });
    }
});
router.get('/pnr/:pnr', async (req, res) => {
    try {
        const booking = await CabBooking.findOne({ pnr: req.params.pnr });
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }
        res.status(200).json(booking);
    } catch (error) {
        console.error('Error fetching cab booking by PNR:', error);
        res.status(500).json({ message: 'Server error while fetching booking.' });
    }
});
module.exports = router;