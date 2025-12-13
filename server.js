const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/TravelBuddy", {});
const db = mongoose.connection;

db.once("open", () => console.log("MongoDB connected successfully"));
db.on("error", console.error.bind(console, "MongoDB connection error:"));

// --- Route Imports ---
const flightRoutes = require("./routes/flight");
const hotelRoutes = require("./routes/hotel");
const trainRoutes = require("./routes/train");// For Trains
const authRoutes = require("./routes/authentication");
const busRoutes = require("./routes/bus");
const cabRoutes = require("./routes/cab");

const homestayRoutes = require('./routes/Homestay'); // Changed to match your file
const busBookingRoutes = require('./routes/busbookh');
const flightBookingRoutes = require('./routes/flightBooking');
const cabBookingRoutes = require('./routes/cabBooking');
const trainBookingRoutes = require('./routes/trainBooking');
const hotelBookingRoutes = require('./routes/hotelBooking');
const homestayBookingRoutes = require('./routes/homestayBooking');




// --- Route Usage ---
app.use("/api/flights", flightRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/trains", trainRoutes);
app.use("/api", authRoutes);
app.use("/api/buses", busRoutes);
app.use("/api/cabs", cabRoutes);
app.use('/api/bus-bookings', busBookingRoutes);
app.use('/api/flight-bookings',flightBookingRoutes);
app.use("/api/cab-bookings",cabBookingRoutes);
app.use("/api/train-bookings",trainBookingRoutes);
app.use("/api/hotel-bookings",hotelBookingRoutes);
app.use('/api/homestays', homestayRoutes);
app.use('/api/homestay-bookings', homestayBookingRoutes);



// Test route
app.get("/api/status", (req, res) => {
    res.send("API is working and all routes are connected.");
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
