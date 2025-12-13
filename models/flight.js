// model/flight.js
const mongoose = require("mongoose");

const flightSchema = new mongoose.Schema({
    airline: String,
    flightNo: String,
    logo: String,
    from: String,
    to: String,
    departure: String,
    arrival: String,
    duration: String,
    price: Number,
    fromAirport: String, 
    toAirport: String,
});

module.exports = mongoose.model("Flight", flightSchema);
