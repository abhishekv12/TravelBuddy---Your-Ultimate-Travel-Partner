const express = require('express');
const router = express.Router();
const HotelBooking = require('../models/hotelBooking');

// @route   POST /api/hotel-bookings
// @desc    Save a new hotel booking
router.post('/', async (req, res) => {
    try {
        const newBooking = new HotelBooking(req.body);
        await newBooking.save();
        res.status(201).json({ message: 'Booking saved successfully!', booking: newBooking });
    } catch (error) {
        console.error('Error saving hotel booking:', error);
        res.status(500).json({ message: 'Server error while saving booking.' });
    }
});

// @route   GET /api/hotel-bookings/:userId
// @desc    Get all bookings for a specific user
router.get('/:userId', async (req, res) => {
    try {
        const bookings = await HotelBooking.find({ userId: req.params.userId }).sort({ bookingDate: -1 });
        res.status(200).json(bookings);
    } catch (error) {
        console.error('Error fetching hotel bookings:', error);
        res.status(500).json({ message: 'Server error while fetching bookings.' });
    }
});

module.exports = router;