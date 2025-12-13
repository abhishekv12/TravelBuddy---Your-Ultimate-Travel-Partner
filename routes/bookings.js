const express = require('express');
const router = express.Router();
const Booking = require('../models/bookings');
const Train = require('../models/train'); // Assuming you have a Train model like 'models/train.js'

// --- Endpoint to CREATE a new booking ---
router.post('/', async (req, res) => {
    const { userId, trainId, classId, journeyDate, passengers } = req.body;

    if (!userId || !trainId || !classId || !passengers || passengers.length === 0) {
        return res.status(400).json({ message: 'Missing required booking information.' });
    }

    try {
        const train = await Train.findOne({ id: trainId });
        if (!train) {
            return res.status(404).json({ message: 'Train not found.' });
        }

        // Find class either by id (preferred) or by type (fallback)
        const trainClass = train.classes.find(c => c.id === classId || c.type === classId);

        if (!trainClass) {
            return res.status(404).json({ message: 'Class not found for this train.' });
        }


        // Check for seat availability
        if (trainClass.available < passengers.length) {
            return res.status(400).json({ message: 'Not enough seats available.' });
        }

        // Reduce seat count
        trainClass.available -= passengers.length;
        await train.save(); // Save the updated train document

        // Create the new booking
        const newBooking = new Booking({
            bookingId: `PNR${Date.now()}`,
            userId,
            trainId,
            trainName: train.name,
            classType: trainClass.type,
            journeyDate,
            from: train.from,
            to: train.to,
            passengers,
        });

        await newBooking.save(); // Save the booking to the database

        res.status(201).json({ message: 'Booking successful!', bookingDetails: newBooking });

    } catch (error) {
        res.status(500).json({ message: 'Server error during booking.', error: error.message });
    }
});

// --- Endpoint to GET all bookings for a user ---
router.get('/:userId', async (req, res) => {
    try {
        const userBookings = await Booking.find({ userId: req.params.userId }).sort({ bookedAt: -1 });

        if (!userBookings || userBookings.length === 0) {
            return res.status(404).json({ message: 'No bookings found for this user.' });
        }

        res.status(200).json(userBookings);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching bookings.', error: error.message });
    }
});


module.exports = router;
