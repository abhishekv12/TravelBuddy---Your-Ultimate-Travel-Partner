const express = require("express");
const router = express.Router();
const Flight = require("../models/flight"); // MongoDB model

// Search flights by from/to
router.get("/search", async (req, res) => {
    try {
        const { from, to } = req.query;
        const flights = await Flight.find({
            from: { $regex: new RegExp(from, "i") },
            to: { $regex: new RegExp(to, "i") }
        });
        res.json(flights);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

// Get flight by _id
router.get("/:id", async (req, res) => {
    try {
        const flight = await Flight.findById(req.params.id);
        if (!flight) return res.status(404).json({ error: "Flight not found" });
        res.json(flight);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Internal server error" });
    }
});

module.exports = router;
