// In routes/trainBooking.js

const express = require('express');
const router = express.Router();
const TrainBooking = require('../models/trainBooking');

// POST route (to save a booking)
const { sendTrainConfirmationEmail } = require('../emailService');

// This is your route for saving a new booking
router.post('/', async (req, res) => {
    try {
        const newBooking = new TrainBooking(req.body);
        await newBooking.save();

        // ✅ 2. Call the email function right after a successful save
        sendTrainConfirmationEmail(newBooking);

        res.status(201).json({ message: 'Booking saved successfully!' });
    } catch (error) {
        console.error("Error saving booking:", error);
        res.status(400).json({ error: 'Failed to save booking' });
    }
});

// GET route (to fetch user's bookings)
router.get('/:userId', async (req, res) => {
    try {
        const bookings = await TrainBooking.find({ userId: req.params.userId }).sort({ journeyDate: -1 });
        res.status(200).json(bookings);
    } catch (error) {
        console.error("Error fetching bookings:", error);
        res.status(500).json({ error: 'Server error' });
    }
});

// ✅ ADD THIS ENTIRE BLOCK TO HANDLE CANCELLATIONS
// Handles DELETE requests to /api/train-bookings/:id
router.delete('/:id', async (req, res) => {
    try {
        const bookingId = req.params.id;
        
        // Find the booking by its unique database ID and update its status
        const updatedBooking = await TrainBooking.findByIdAndUpdate(
            bookingId,
            { status: 'CANCELLED' },
            { new: true } // This option returns the updated document
        );

        if (!updatedBooking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }

        console.log(`Booking ${bookingId} has been cancelled.`);
        res.status(200).json({ message: 'Booking cancelled successfully!', booking: updatedBooking });

    } catch (error) {
        console.error('Error cancelling booking:', error);
        res.status(500).json({ message: 'Server error while cancelling booking.' });
    }
});

module.exports = router;