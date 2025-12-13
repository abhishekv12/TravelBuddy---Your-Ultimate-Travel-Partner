// In routes/train.js

const express = require('express');
const router = express.Router();
const Train = require('../models/train');
const TrainBooking = require('../models/trainBooking');

// This route can remain as is
router.get('/', async (req, res) => {
    try {
        const trains = await Train.find();
        res.status(200).json(trains);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching trains' });
    }
});

// This is the route with the final fix
router.get('/availability', async (req, res) => {
    const { from, to, date } = req.query;
    if (!from || !to || !date) {
        return res.status(400).json({ message: 'Missing required query parameters' });
    }

    try {
        // --- 1. Find relevant trains based on route and day ---
        const dayMap = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
        const journeyDate = new Date(date.replace(/-/g, '/'));
        const selectedDayInitial = dayMap[journeyDate.getDay()];
        const queryFrom = from.split('(')[0].trim();
        const queryTo = to.split('(')[0].trim();

        const relevantTrains = await Train.find({ 
            from: new RegExp(queryFrom, 'i'), 
            to: new RegExp(queryTo, 'i'),
            runson: selectedDayInitial
        });

        // --- 2. Find ONLY CONFIRMED bookings for that entire day ---
        const startDate = new Date(date);
        startDate.setUTCHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setUTCHours(23, 59, 59, 999);

        // ✅ THE FIX IS HERE: We only find bookings with the status "CONFIRMED"
        const bookingsOnDate = await TrainBooking.find({
            journeyDate: { $gte: startDate, $lte: endDate },
            status: 'CONFIRMED' 
        });

        // --- 3. Calculate and return the final availability ---
        const trainsWithAvailability = relevantTrains.map(train => {
            const updatedClasses = train.classes.map(trainClass => {
                const bookedPassengersCount = bookingsOnDate
                    .filter(booking => booking.trainName === train.name && booking.selectedClass === trainClass.type)
                    .reduce((total, booking) => total + (booking.passengers ? booking.passengers.length : 0), 0);

                const availableSeats = trainClass.totalSeats - bookedPassengersCount;
                return { ...trainClass.toObject(), available: availableSeats > 0 ? availableSeats : 0 };
            });
            return { ...train.toObject(), classes: updatedClasses };
        });

        res.status(200).json(trainsWithAvailability);

    } catch (error) {
        console.error("Error fetching train availability:", error);
        res.status(500).json({ message: 'Server error while fetching availability.' });
    }
});

module.exports = router;