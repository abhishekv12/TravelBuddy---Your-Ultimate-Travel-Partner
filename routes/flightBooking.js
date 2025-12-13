const express = require('express');
const router = express.Router();
const FlightBooking = require('../models/flightBooking'); // Make sure this path is correct


// Import the email service
const { sendBookingConfirmationEmail } = require('../emailService'); // Adjust path if needed

// POST a new flight booking
router.post('/', async (req, res) => {
    try {
        const newBooking = new FlightBooking(req.body);
        
        // First, save the booking to the database
        await newBooking.save();
        
        // Then, send the confirmation email
        sendBookingConfirmationEmail(newBooking);

        // Finally, send a success response to the front-end
        res.status(201).json({ 
            message: 'Flight booking saved successfully!', 
            bookingDetails: newBooking 
        });

    } catch (error) {
        console.error('Error saving flight booking:', error);
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Duplicate PNR error. Please try again.' });
        }
        res.status(500).json({ message: 'Server error while saving booking.', error: error.message });
    }
});

// GET all flight bookings for a specific user
router.get('/:userId', async (req, res) => {
    try {
        const bookings = await FlightBooking.find({ userId: req.params.userId }).sort({ journeyDate: -1 });
        res.status(200).json(bookings);
    } catch (error) {
        console.error('Error fetching flight bookings:', error);
        res.status(500).json({ message: 'Server error while fetching bookings.' });
    }
});

// ✅ FIX: The route should be attached to 'router', not 'app'.
// DELETE a flight booking by its ID
router.patch('/:id/cancel', async (req, res) => {
    try {
        const booking = await FlightBooking.findByIdAndUpdate(
            req.params.id,
            { $set: { status: 'CANCELLED' } },
            { new: true }
        );

        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        res.json({ message: 'Booking cancelled successfully', booking });

    } catch (error) {
        console.error('Error cancelling booking:', error);
        res.status(500).json({ message: 'Server error while trying to cancel booking.' });
    }
});
module.exports = router;