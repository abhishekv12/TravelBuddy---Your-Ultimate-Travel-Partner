// routes/cab.js

const express = require('express');
const Cab = require('../models/cab');
const router = express.Router();

router.get('/', async (req, res) => {
    const fullDestination = req.query.destination;

    if (!fullDestination) {
        return res.status(400).json({ message: 'A destination query parameter is required.' });
    }

    const destinationCity = fullDestination.split(',')[0].trim();

    try {
        const query = {};
        // This query correctly finds documents where the destination key exists in the map
        query[`pricingByRoute.${destinationCity}`] = { $exists: true };

        const availableCabs = await Cab.find(query);

        const formattedCabs = availableCabs.map(cab => {
            // ✨ CORRECTED LINE: Use the .get() method for Mongoose Maps
            const routePricing = cab.pricingByRoute.get(destinationCity);

            // Safety check in case something is wrong with the data
            if (!routePricing) {
                return null; // This will be filtered out later
            }

            return {
                _id: cab._id,
                carModel: cab.carModel,
                carType: cab.carType,
                capacity: cab.capacity,
                ac: cab.ac,
                inclusions: cab.inclusions,
                pricing: {
                    basePrice: routePricing.basePrice,
                    extraKmRate: routePricing.extraKmRate
                },
                isRecommended: cab.isRecommended,
                imageUrl: cab.imageUrl
            };
        }).filter(cab => cab !== null); // Remove any null entries

        res.json(formattedCabs);

    } catch (err) {
        console.error("API Error fetching cabs:", err);
        res.status(500).json({ message: "An error occurred while fetching cabs." });
    }
});

module.exports = router;