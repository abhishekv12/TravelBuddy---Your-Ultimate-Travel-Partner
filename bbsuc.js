// bbsuc.js

document.addEventListener('DOMContentLoaded', () => {
    // 1. Get the PNR of the booking we just made from localStorage
    const pnr = localStorage.getItem('lastBusBookingPnr');

    // If there's no PNR, we can't fetch the ticket, so show an error.
    if (!pnr) {
        displayError("We couldn't find a booking reference. This can happen if the page is reloaded. Please check 'My Bookings' for your ticket.");
        return;
    }

    // 2. Fetch the confirmed booking details from the server using the PNR
    fetchAndDisplayTicket(pnr);
});

/**
 * Fetches the complete booking details from the server and displays them.
 * @param {string} pnr The PNR of the booking to fetch.
 */
async function fetchAndDisplayTicket(pnr) {
    try {
        // This requires a new endpoint on your server: GET /api/bus-bookings/pnr/:pnr
        const response = await fetch(`http://localhost:3000/api/bus-bookings/pnr/${pnr}`);

        if (!response.ok) {
            throw new Error('The confirmed booking could not be found on the server.');
        }

        const bookingDetails = await response.json();
        console.log('✅ Booking successfully fetched from database:', bookingDetails);

        // 3. Display the ticket using the confirmed data from the server
        displayBusTicket(bookingDetails);

        // 4. Make the download button functional
        const downloadButton = document.getElementById('download-btn');
        if (downloadButton) {
            downloadButton.addEventListener('click', () => {
                downloadTicketAsPDF(bookingDetails.pnr);
            });
        }
    } catch (error) {
        console.error('❌ Error fetching final ticket:', error);
        displayError(error.message);
    } finally {
        // 5. Clean up the temporary PNR from localStorage
        localStorage.removeItem('lastBusBookingPnr');
    }
}

/**
 * Displays an error message on the page.
 * @param {string} message The error message to show.
 */
function displayError(message) {
     document.body.innerHTML = `
        <div class="action-buttons" style="text-align: center; padding: 40px; border-top: none;">
            <h1>Oops! Something went wrong.</h1>
            <p>${message}</p>
            <a href="travel.html" class="home-btn">Go to Homepage</a>
        </div>`;
}


// --- PASTE YOUR EXISTING DISPLAY AND DOWNLOAD FUNCTIONS BELOW ---
// These two functions are perfect and do not need to be changed.

function displayBusTicket(data) {
    // Header & Booking Info
    document.getElementById('pnr-number').textContent = data.pnr;
    document.getElementById('booking-id').textContent = data.bookingId; // This is the Razorpay Payment ID
    // Check if bookingDate exists before formatting
    document.getElementById('booking-date').textContent = data.bookingDate 
        ? new Date(data.bookingDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) 
        : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    
    if (data.operatorLogoUrl) {
        document.getElementById('operator-logo').src = data.operatorLogoUrl;
    }

    // Journey Info
    document.getElementById('from-city').textContent = data.fromCity;
    document.getElementById('to-city').textContent = data.toCity;
    document.getElementById('boarding-point').innerHTML = data.boardingPoint.replace(', ', '<br>');
    document.getElementById('dropping-point').innerHTML = data.droppingPoint.replace(', ', '<br>');
    
    // Correctly formatted departure date & time
    const departureDate = new Date(data.departureDateTime);
    const formattedDeparture = departureDate.toLocaleString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
    document.getElementById('departure-datetime').textContent = formattedDeparture;
    
    document.getElementById('arrival-datetime').textContent = data.arrivalDateTime;

    // Bus & Passenger Info
    document.getElementById('bus-operator').textContent = data.busOperator;
    document.getElementById('bus-type').textContent = data.busType;
    
    const passengerList = document.getElementById('passenger-list');
    passengerList.innerHTML = '';
    data.passengers.forEach((p, index) => {
        const row = `
            <tr>
                <td>${index + 1}</td>
                <td>${p.name.toUpperCase()}</td>
                <td>${p.age} / ${p.gender.charAt(0)}</td>
                <td>${p.seat}</td>
                <td><strong>Confirmed</strong></td>
            </tr>
        `;
        passengerList.innerHTML += row;
    });

    // Fare Info
    document.getElementById('base-fare').textContent = `₹ ${data.fare.base.toFixed(2)}`;
    document.getElementById('taxes-fees').textContent = `₹ ${data.fare.taxes.toFixed(2)}`;
    document.getElementById('total-fare').textContent = `₹ ${data.fare.total.toFixed(2)}`;

    // QR Code & Footer
    const qrData = `PNR:${data.pnr}, From:${data.fromCity}, To:${data.toCity}, Seats:${data.passengers.map(p => p.seat).join(',')}`;
    document.getElementById('qr-code-img').src = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}`;
    
    if (data.contact) {
        document.getElementById('operator-contact').textContent = data.contact.operator;
        document.getElementById('care-contact').textContent = data.contact.customerCare;
    }
}

function downloadTicketAsPDF(pnr) {
    const ticketElement = document.getElementById('busTicket');
    const { jsPDF } = window.jspdf;

    html2canvas(ticketElement, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`TravelBuddy-Ticket-${pnr}.pdf`);
    });
}