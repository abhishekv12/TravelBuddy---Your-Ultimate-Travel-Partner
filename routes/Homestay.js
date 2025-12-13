const express = require('express');
const router = express.Router();
const Homestay = require('../models/Homestay');

// @route   GET /api/homestays
// @desc    Get all homestays with powerful filtering
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { city, minPrice, maxPrice, minRating, minBedrooms, propertyType } = req.query;

        // --- Build the query object dynamically based on filters ---
        const query = {};

        if (city) {
            query['location.city'] = new RegExp(city, 'i'); // Case-insensitive search
        }

        // Price filtering
        if (minPrice || maxPrice) {
            query.pricePerNight = {};
            if (minPrice) query.pricePerNight.$gte = parseInt(minPrice);
            if (maxPrice) query.pricePerNight.$lte = parseInt(maxPrice);
        }

        // Rating filtering (e.g., "Very Good: 3.5+")
        if (minRating) {
            query['rating.value'] = { $gte: parseFloat(minRating) };
        }

        // Minimum bedrooms filtering
        if (minBedrooms) {
            query.bedrooms = { $gte: parseInt(minBedrooms) };
        }
        
        // Property type filtering
        if (propertyType) {
            query.type = propertyType;
        }

        const homestays = await Homestay.find(query).sort({ 'rating.value': -1 });
        
        res.status(200).json(homestays);

    } catch (error) {
        console.error('Error fetching homestays:', error);
        res.status(500).json({ message: 'Server error while fetching data.' });
    }
});
router.get('/:id', async (req, res) => {
    try {
        const homestay = await Homestay.findById(req.params.id);
        if (!homestay) {
            return res.status(404).json({ message: 'Property not found' });
        }
        res.status(200).json(homestay);
    } catch (error) {
        console.error('Error fetching homestay by ID:', error);
        res.status(500).json({ message: 'Server error' });
    }
});
module.exports = router;