document.addEventListener('DOMContentLoaded', async () => {
    // --- 1. Retrieve All Data from Local Storage ---
    const flight = JSON.parse(localStorage.getItem('selectedFlight'));
    const selectedDate = localStorage.getItem('selectedDate');
    const firstName = localStorage.getItem('firstName');
    const lastName = localStorage.getItem('lastName');
    const email = localStorage.getItem('email');
    const mobile = localStorage.getItem('mobile');
    const selectedSeat = localStorage.getItem('selectedSeat');
    const paymentId = localStorage.getItem('paymentId');
    const finalTotal = parseInt(localStorage.getItem('finalTotal'));

    // ✅ THIS IS THE FIX: Get the user ID from the 'loggedInUser' object
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    const userId = loggedInUser ? loggedInUser.uid : null;
    
    
    // --- 2. Validate Essential Data ---
    // This check will now work correctly with the proper userId
    if (!flight || !selectedDate || !firstName || !userId) {
        document.body.innerHTML = `
            <div style="text-align: center; padding: 40px; font-family: sans-serif;">
                <h1>Oops! Something went wrong.</h1>
                <p>We couldn't find your booking details. This might happen if the page was reloaded.</p>
                <a href="travel.html" style="display: inline-block; background: #6c757d; color: white; padding: 12px 20px; border-radius: 8px; text-decoration: none; margin-top: 20px;">Go to Homepage</a>
            </div>`;
        return;
    }

    // --- 3. Prepare Data for Display ---
    const passengerName = `${firstName.toUpperCase()} ${lastName.toUpperCase()}`;
    const pnr = `TB${Math.floor(100000 + Math.random() * 900000)}`;
    const gate = `${String.fromCharCode(65 + Math.floor(Math.random() * 8))}${Math.floor(1 + Math.random() * 15)}`;
    const journeyDate = new Date(selectedDate);
    const formattedDate = journeyDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
    const finalBookingId = paymentId || pnr;

    // --- 4. Populate the Ticket ---
    // (This section remains unchanged)
    document.getElementById('ticketAirlineLogo').src = flight.logo || '';
    document.getElementById('ticketAirline').textContent = flight.airline;
    document.getElementById('ticketPassengerName').textContent = passengerName;
    document.getElementById('ticketBookingId').textContent = finalBookingId;
    document.getElementById('ticketFromCity').textContent = flight.from;
    document.getElementById('ticketFromAirport').textContent = flight.fromAirport;
    document.getElementById('ticketToCity').textContent = flight.to;
    document.getElementById('ticketToAirport').textContent = flight.toAirport;
    document.getElementById('ticketFlightNo').textContent = flight.flightNo;
    document.getElementById('ticketDate').textContent = formattedDate;
    document.getElementById('ticketDepTime').textContent = flight.departure;
    document.getElementById('ticketGate').textContent = gate;
    document.getElementById('ticketSeat').textContent = selectedSeat || "Awaiting";
    document.getElementById('ticketClass').textContent = "ECONOMY";
    document.getElementById('stubAirlineLogo').src = flight.logo || '';
    document.getElementById('stubPassengerName').textContent = passengerName;
    document.getElementById('stubFlightNo').textContent = flight.flightNo;
    document.getElementById('stubDate').textContent = formattedDate.split(' ').join('');
    document.getElementById('stubFromCity').textContent = flight.from.substring(0, 3).toUpperCase();
    document.getElementById('stubToCity').textContent = flight.to.substring(0, 3).toUpperCase();
    document.getElementById('stubSeat').textContent = selectedSeat || "N/A";
    const qrData = `PNR: ${pnr}, Passenger: ${passengerName}, Flight: ${flight.flightNo}, Date: ${formattedDate}, Seat: ${selectedSeat}`;
    document.getElementById('barcode').src = `https://barcode.tec-it.com/barcode.ashx?data=${pnr}&code=Code128&dpi=96`;
    document.getElementById('qrCode').src = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(qrData)}`;

    // --- 5. Save Booking to Database (Backend) ---
    // (This section remains unchanged)
    const bookingData = {
        userId: userId, pnr: pnr, bookingId: finalBookingId, journeyDate: new Date(selectedDate),
        flightDetails: { airline: flight.airline, flightNo: flight.flightNo, logo: flight.logo },
        departure: { city: flight.from, airport: flight.fromAirport, time: flight.departure },
        arrival: { city: flight.to, airport: flight.toAirport, time: flight.arrival },
        duration: flight.duration,
        passengerDetails: { name: `${firstName} ${lastName}`, email: email, mobile: mobile },
        addOns: { seat: selectedSeat || 'Not Selected' },
        fare: { total: finalTotal }
    };

    try {
        const response = await fetch('http://localhost:3000/api/flight-bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData),
        });
        if (!response.ok) {
            const errorResult = await response.json();
            throw new Error(errorResult.message || 'Failed to save booking. Server responded with an error.');
        }
        const result = await response.json();
        console.log('✅ Flight booking successfully saved:', result);
    } catch (error) {
        console.error('❌ Error saving flight booking:', error);
    }

    // --- 6. Save Booked Seat for UI ---
    // (This section remains unchanged)
     if (flight && selectedDate && selectedSeat) {
        // ✅ UPDATED: The flightId now includes the route for better accuracy
        const flightId = `${flight.flightNo}_${flight.from}_${flight.to}_${selectedDate}`;
        
        let bookedSeatsForFlight = JSON.parse(localStorage.getItem(flightId)) || [];
        if (!bookedSeatsForFlight.includes(selectedSeat)) {
            bookedSeatsForFlight.push(selectedSeat);
        }
        localStorage.setItem(flightId, JSON.stringify(bookedSeatsForFlight));
    }

    // --- 7. Setup "Download as PDF" Button ---
    // (This section remains unchanged)
    document.getElementById('download-btn').addEventListener('click', () => {
        const ticketElement = document.getElementById('flightTicket');
        const { jsPDF } = window.jspdf;
        html2canvas(ticketElement, { scale: 2.5 }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`TravelBuddy-Ticket-${pnr}.pdf`);
        });
    });

    // --- 8. Clean up Temporary Local Storage ---
    // (This section remains unchanged)
    ['selectedFlight', 'selectedDate', 'firstName', 'lastName', 'email', 'mobile', 'selectedSeat', 'selectedSeatPrice', 'selectedMeal', 'selectedMealPrice', 'finalTotal', 'paymentId']
        .forEach(item => localStorage.removeItem(item));
});