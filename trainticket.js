// success.js

document.addEventListener("DOMContentLoaded", () => {
    // --- 1. GET ALL DATA FROM LOCALSTORAGE ---
    const reviewData = JSON.parse(localStorage.getItem("reviewData"));
    const paymentId = localStorage.getItem("paymentId");
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    const userId = loggedInUser ? loggedInUser.uid : null;

    // --- 2. VALIDATE DATA ---
    if (!reviewData || !paymentId || !userId) {
        document.querySelector('.action-bar').innerHTML = "<h1>Error: Booking data not found.</h1>";
        document.querySelector('.ticket-wrapper').style.display = 'none';
        return;
    }

    /**
     * Generates a random, unique seat/coach number for a passenger.
     * @param {string} travelClass - The class of travel (e.g., "Sleeper (SL)").
     * @returns {string} A formatted seat string (e.g., "CNF / S5-32").
     */
    const usedSeats = new Set();
    function allocateSeat(travelClass) {
        let coachPrefix = 'S', maxSeats = 72, maxCoaches = 12;
        if (travelClass.includes('3A') || travelClass.includes('3E')) { coachPrefix = 'B'; maxSeats = 72; maxCoaches = 15; }
        else if (travelClass.includes('2A')) { coachPrefix = 'A'; maxSeats = 46; maxCoaches = 5; }
        else if (travelClass.includes('1A')) { coachPrefix = 'H'; maxSeats = 24; maxCoaches = 2; }
        let coachNumber, seatNumber, fullSeat;
        do {
            coachNumber = Math.floor(Math.random() * maxCoaches) + 1;
            seatNumber = Math.floor(Math.random() * maxSeats) + 1;
            fullSeat = `${coachPrefix}${coachNumber}-${seatNumber}`;
        } while (usedSeats.has(fullSeat));
        usedSeats.add(fullSeat);
        return `CNF / ${fullSeat}`;
    }
    
    // --- 3. PREPARE ALL DATA ---

    // Correctly allocates seats only ONCE per passenger.
    const passengersWithSeats = reviewData.passengers.map(p => ({
        ...p,
        seatInfo: allocateSeat(reviewData.classType)
    }));

    const pnr = `TB${Math.floor(100000 + Math.random() * 900000)}`;
    const convenienceFee = 17.70;
    const totalFare = (reviewData.price || 0) * passengersWithSeats.length + convenienceFee;

    // Correctly formats dates to avoid timezone bugs.
    const journeyDate = new Date(reviewData.journeyDate.replace(/-/g, '/'));
    const journeyDateFormatted = journeyDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const bookingDate = new Date();
    const bookingDateFormatted = bookingDate.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    // --- 4. POPULATE THE TICKET HTML ---
    const fromStation = reviewData.from.split('(')[0].trim();
    const toStation = reviewData.to.split('(')[0].trim();

    document.getElementById("from-station-header").textContent = fromStation;
    document.getElementById("boarding-station-header").textContent = fromStation;
    document.getElementById("to-station-header").textContent = toStation;
    document.getElementById("journey-date-header").textContent = journeyDateFormatted;
    document.getElementById("departure-time-header").textContent = reviewData.departureTime;
    document.getElementById("pnr-number").textContent = pnr;
    document.getElementById("train-info").textContent = `${reviewData.trainName} (${reviewData.number || ''})`;
    document.getElementById("class-info").textContent = reviewData.classType;
    document.getElementById("distance-info").textContent = reviewData.distance ? `${reviewData.distance} km` : 'N/A';
    document.getElementById("booking-date").textContent = bookingDateFormatted;

    // Use the passengersWithSeats array to ensure the displayed seat matches the saved seat.
    document.getElementById("passenger-table-body").innerHTML = passengersWithSeats.map((p, i) => `
        <tr>
            <td>${i + 1}</td><td>${p.name.toUpperCase()}</td><td>${p.age}</td><td>${p.gender}</td><td>${p.seatInfo}</td><td>${p.seatInfo}</td>
        </tr>`).join("");

    document.getElementById("transaction-id").textContent = paymentId;
    document.getElementById("ticket-fare").textContent = ((reviewData.price || 0) * passengersWithSeats.length).toFixed(2);
    document.getElementById("conv-fee").textContent = convenienceFee.toFixed(2);
    document.getElementById("total-fare").textContent = totalFare.toFixed(2);
    
    // ... (rest of the population logic for GST and QR code)

    // --- 5. SAVE FINAL BOOKING TO DATABASE ---
    const finalBookingObject = {
        ...reviewData,
        passengers: passengersWithSeats, // Use the array that includes the correct seat info
        userId,
        bookingId: pnr,
        transactionId: paymentId,
        totalFareWithFee: totalFare,
        bookingDate: bookingDate.toISOString(),
        from: fromStation,
        to: toStation,
        selectedClass: reviewData.classType
    };
    delete finalBookingObject.classType;
    saveBookingToDatabase(finalBookingObject);

    // --- 6. CLEAN UP LOCALSTORAGE ---
    localStorage.removeItem("reviewData");
    localStorage.removeItem("paymentId");
    localStorage.removeItem("trainBookingDetails");
});

/**
 * Sends the final booking object to the server to be saved in the database.
 * @param {object} data - The complete booking data object.
 */
async function saveBookingToDatabase(data) {
    try {
        const response = await fetch('http://localhost:3000/api/train-bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            throw new Error(`Failed to save booking. Server responded with ${response.status}`);
        }
        console.log("Booking saved successfully to history!");
    } catch (error) {
        console.error("Error saving booking:", error);
    }
}