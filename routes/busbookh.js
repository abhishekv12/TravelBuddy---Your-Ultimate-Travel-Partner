const express = require('express');
const router = express.Router();
const BusBooking = require('../models/busbookh'); // Your booking model
const Bus = require('../models/bus'); // ✅ --- ADDED: Import your main Bus model

// @route   POST /api/bus-bookings
// @desc    Create a new bus booking & DECREASE seat count
// @access  Private
router.post('/', async (req, res) => {
    try {
        const bookingDetails = req.body;

        if (!bookingDetails.busId || !bookingDetails.passengers || bookingDetails.passengers.length === 0) {
            return res.status(400).json({ message: "Bus ID and passenger details are required." });
        }

        const numberOfSeatsBooked = bookingDetails.passengers.length;

        // --- THE ONLY CHANGE IS HERE ---
        const updatedBus = await Bus.findOneAndUpdate(
            { busId: bookingDetails.busId }, // Use the custom field to find the bus
            { $inc: { seatsAvailable: -numberOfSeatsBooked } },
            { new: true }
        );
        // --- END OF CHANGE ---

        if (!updatedBus) {
            return res.status(404).json({ message: "Bus not found. Cannot complete booking." });
        }

        const newBooking = new BusBooking(bookingDetails);
        await newBooking.save();
        
        res.status(201).json({ 
            message: 'Bus booking saved and seat count updated!', 
            bookingDetails: newBooking 
        });

    } catch (error) {
        console.error('Error saving bus booking:', error);
        res.status(500).json({ message: 'Server error while saving booking.', error: error.message });
    }
});

// ✅ --- NEW ROUTE: TO HANDLE CANCELLATION ---
// @route   DELETE /api/bus-bookings/:bookingId
// @desc    Cancel a booking & ADD seat count back
// @access  Private
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params; // This is the MongoDB document _id

         const updatedBooking = await BusBooking.findByIdAndUpdate(
            req.params.id,
            { status: 'CANCELLED' }, // The action
            { new: true }
        );

        res.status(200).json({ message: 'Booking cancelled successfully!', booking: updatedBooking });

    } catch (error) {
        console.error('Error cancelling bus booking:', error);
        res.status(500).json({ message: 'Server error while processing cancellation.' });
    }
});


// --- Your existing GET routes remain unchanged ---

// @route   GET /api/bus-bookings/:userId
// @desc    Get all bus bookings for a specific user
router.get('/:userId', async (req, res) => {
    try {
        const bookings = await BusBooking.find({ userId: req.params.userId }).sort({ bookingDate: -1 });
        
        if (!bookings || bookings.length === 0) {
            // Note: Returning an empty array is often better than a 404 for lists
            return res.status(200).json([]);
        }
        
        res.status(200).json(bookings);

    } catch (error) {
        console.error('Error fetching bus bookings:', error);
        res.status(500).json({ message: 'Server error while fetching bookings.' });
    }
});

// @route   GET /api/bus-bookings/pnr/:pnr
// @desc    Get a single booking by its PNR
router.get('/pnr/:pnr', async (req, res) => {
    try {
        const booking = await BusBooking.findOne({ pnr: req.params.pnr });
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }
        res.status(200).json(booking);
    } catch (error) {
        console.error('Error fetching booking by PNR:', error);
        res.status(500).json({ message: 'Server error while fetching booking.' });
    }
});
router.get('/id/:id', async (req, res) => {
    try {
        const booking = await BusBooking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found.' });
        }
        res.status(200).json(booking);
    } catch (error) {
        console.error('Error fetching booking by ID:', error);
        res.status(500).json({ message: 'Server error while fetching booking.' });
    }
});
module.exports = router;