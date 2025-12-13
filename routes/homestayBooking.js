const express = require('express');
const router = express.Router();
const HomestayBooking = require('../models/homestayBooking'); // Adjust path if needed

// GET all bookings for a specific user ID
router.post('/', async (req, res) => {
    try {
        const newBooking = new HomestayBooking(req.body);
        await newBooking.save();
        res.status(201).json({ message: 'Booking saved successfully', booking: newBooking });
    } catch (error) {
        console.error('Error saving homestay booking:', error);
        res.status(500).json({ message: 'Server error while saving booking' });
    }
});

router.get('/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;

        // Find all bookings that match the userId and sort them by the most recent
        const bookings = await HomestayBooking.find({ userId: userId })
                                              .sort({ bookingDate: -1 });

        if (!bookings) {
            return res.status(404).json({ message: 'No bookings found for this user.' });
        }

        res.json(bookings);

    } catch (error) {
        console.error('Error fetching user bookings:', error);
        res.status(500).json({ message: 'Server error while fetching bookings.' });
    }
});

module.exports = router;