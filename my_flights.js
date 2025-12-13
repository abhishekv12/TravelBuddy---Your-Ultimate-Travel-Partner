import { auth } from './firebaseAuth.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    const loggedInView = document.getElementById('logged-in-view');
    const loggedOutView = document.getElementById('logged-out-view');
    const ticketModal = document.getElementById('ticket-modal-overlay');
    const closeTicketModalBtn = document.getElementById('close-ticket-modal');
    const downloadBtn = document.getElementById('download-btn');
    const loginPromptBtn = document.getElementById('login-prompt-btn');

    if (loginPromptBtn) {
        loginPromptBtn.addEventListener('click', () => {
            document.getElementById('login-modal-overlay').style.display = 'flex';
        });
    }
    if (closeTicketModalBtn) {
        closeTicketModalBtn.addEventListener('click', () => ticketModal.style.display = 'none');
    }
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            const boardingPassElement = document.getElementById('boarding-pass');
            const passengerName = document.getElementById('bp-main-passenger-name').textContent.replace(/\s+/g, '-');
            const flightNumber = document.getElementById('bp-main-flight').textContent.replace(/\s+/g, '-');
            html2canvas(boardingPassElement, { scale: 2.5 }).then(canvas => {
                const imgData = canvas.toDataURL('image/png');
                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF({ orientation: 'landscape', unit: 'px', format: [canvas.width, canvas.height] });
                pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
                pdf.save(`Boarding-Pass-${flightNumber}-${passengerName}.pdf`);
            });
        });
    }

    if (loggedInView && loggedOutView) {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                loggedInView.style.display = 'block';
                loggedOutView.style.display = 'none';
                fetchAndDisplayFlightBookings(user.uid);
            } else {
                loggedInView.style.display = 'none';
                loggedOutView.style.display = 'block';
            }
        });
    }
});

async function fetchAndDisplayFlightBookings(userId) {
    const upcomingContainer = document.getElementById('upcoming');
    const pastContainer = document.getElementById('past');
    upcomingContainer.innerHTML = "<p>Loading...</p>";
    pastContainer.innerHTML = "<p>Loading...</p>";

    try {
        const response = await fetch(`http://localhost:3000/api/flight-bookings/${userId}`);
        if (!response.ok) throw new Error('Failed to fetch bookings.');
        const flightBookings = await response.json();

        if (!flightBookings || flightBookings.length === 0) {
            upcomingContainer.innerHTML = "<p>You have no flight bookings yet.</p>";
            pastContainer.innerHTML = "<p>You have no past flights.</p>";
            return;
        }

        flightBookings.sort((a, b) => new Date(b.journeyDate) - new Date(a.journeyDate));

        let upcomingHtml = '';
        let pastHtml = '';
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        flightBookings.forEach(booking => {
            const cardHtml = createBookingCard(booking);
            if (new Date(booking.journeyDate) >= today) {
                upcomingHtml += cardHtml;
            } else {
                pastHtml += cardHtml;
            }
        });

        upcomingContainer.innerHTML = upcomingHtml || "<p>You have no upcoming flights.</p>";
        pastContainer.innerHTML = pastHtml || "<p>You have no past or cancelled flights.</p>";
    } catch (error) {
        console.error("Error fetching flight bookings:", error);
        upcomingContainer.innerHTML = `<p style="color:red;">Could not load your bookings.</p>`;
        pastContainer.innerHTML = `<p style="color:red;">Could not load your bookings.</p>`;
    }
}

function createBookingCard(booking) {
    const journeyDate = new Date(booking.journeyDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isUpcoming = journeyDate >= today;

    let statusText, statusClass;
    if (booking.status === 'CANCELLED') {
        statusText = 'CANCELLED';
        statusClass = 'cancelled';
    } else if (isUpcoming) {
        statusText = 'UPCOMING';
        statusClass = 'upcoming';
    } else {
        statusText = 'PAST';
        statusClass = 'past';
    }

    return `
        <div class="booking-card" id="${booking._id}">
            <div class="card-header">
                <h3>✈️ ${booking.flightDetails.airline} (${booking.flightDetails.flightNo})</h3>
                <div class="status ${statusClass}">${statusText}</div>
            </div>
            <div class="journey-details">
                <div class="station-info">
                    <div class="time">${booking.departure.time}</div>
                    <div class="station-name">${booking.departure.city}</div>
                </div>
                <div class="duration-info"><div>${journeyDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</div></div>
                <div class="station-info" style="text-align: right;">
                    <div class="time">${booking.arrival.time}</div>
                    <div class="station-name">${booking.arrival.city}</div>
                </div>
            </div>
            <div class="card-footer">
                <span>Passenger: <strong>${booking.passengerDetails.name}</strong></span>
                <div class="card-actions">
                    <button class="view-btn" onclick="window.showBoardingPass('${encodeURIComponent(JSON.stringify(booking))}')">View / Download</button>
                    ${isUpcoming && booking.status !== 'CANCELLED' ? `<button class="cancel-btn" onclick="window.cancelBooking('${encodeURIComponent(JSON.stringify(booking))}')">Cancel</button>` : ''}
                </div>
            </div>
        </div>
    `;
}

window.openTab = function (event, tabName) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.style.display = "none");
    document.querySelectorAll(".tab-link").forEach(link => link.classList.remove("active"));
    document.getElementById(tabName).style.display = "block";
    event.currentTarget.classList.add("active");
};

window.showBoardingPass = function (encodedBookingData) {
    const booking = JSON.parse(decodeURIComponent(encodedBookingData));
    const journeyDate = new Date(booking.journeyDate);
    document.getElementById('bp-main-logo').src = booking.flightDetails.logo || '';
    document.getElementById('bp-stub-logo').src = booking.flightDetails.logo || '';
    document.getElementById('bp-main-passenger-name').textContent = booking.passengerDetails.name;
    document.getElementById('bp-stub-passenger-name').textContent = booking.passengerDetails.name;
    document.getElementById('bp-main-from-city').textContent = booking.departure.city;
    document.getElementById('bp-main-from-airport').textContent = booking.departure.airport;
    document.getElementById('bp-main-to-city').textContent = booking.arrival.city;
    document.getElementById('bp-main-to-airport').textContent = booking.arrival.airport;
    document.getElementById('bp-main-flight').textContent = booking.flightDetails.flightNo;
    document.getElementById('bp-stub-flight').textContent = booking.flightDetails.flightNo;
    document.getElementById('bp-main-date').textContent = journeyDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    document.getElementById('bp-main-departs').textContent = booking.departure.time;
    document.getElementById('bp-stub-from').textContent = booking.departure.airportCode || '';
    document.getElementById('bp-stub-to').textContent = booking.arrival.airportCode || '';
    const stubDate = (journeyDate.getDate() + journeyDate.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase() + journeyDate.getFullYear());
    document.getElementById('bp-stub-date').textContent = stubDate;

    if (booking.status === 'CANCELLED') {
        document.querySelector('.bp-main .bp-header span').textContent = 'Cancelled Itinerary';
        document.getElementById('bp-main-gate').textContent = 'N/A';
        document.getElementById('bp-main-seat').textContent = 'CANCELLED';
        document.getElementById('bp-main-class').textContent = 'CANCELLED';
        document.getElementById('bp-stub-seat').textContent = 'CANCELLED';
        document.getElementById('bp-main-barcode').style.display = 'none';
        document.getElementById('bp-stub-qrcode').style.display = 'none';
        document.getElementById('download-btn').style.display = 'none';
    } else {
        document.querySelector('.bp-main .bp-header span').textContent = 'Boarding Pass';
        document.getElementById('bp-main-gate').textContent = 'H4';
        document.getElementById('bp-main-seat').textContent = booking.addOns.seat;
        document.getElementById('bp-main-class').textContent = 'ECONOMY';
        document.getElementById('bp-stub-seat').textContent = booking.addOns.seat;
        const pnr = booking.pnr || 'PNR123456';
        const qrData = `PNR: ${pnr}, Name: ${booking.passengerDetails.name}, Flight: ${booking.flightDetails.flightNo}`;
        document.getElementById('bp-main-barcode').src = `https://barcode.tec-it.com/barcode.ashx?data=${pnr}&code=Code128&dpi=96`;
        document.getElementById('bp-stub-qrcode').src = `https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(qrData)}`;
        document.getElementById('bp-main-barcode').style.display = 'block';
        document.getElementById('bp-stub-qrcode').style.display = 'block';
        document.getElementById('download-btn').style.display = 'block';
    }
    document.getElementById('ticket-modal-overlay').style.display = 'flex';
};

window.cancelBooking = async function (encodedBookingData) {
    const booking = JSON.parse(decodeURIComponent(encodedBookingData));
    if (!confirm('Are you sure you want to cancel this flight booking?')) return;

    try {
        // STEP 1: Update status on the server (does not delete)
        const response = await fetch(`http://localhost:3000/api/flight-bookings/${booking._id}/cancel`, {
            method: 'PATCH'
        });
        if (!response.ok) throw new Error('Server cancellation failed.');

        // STEP 2: Unlock seat in localStorage using the correct LOCAL date
        const canceledSeat = booking.addOns.seat;
        if (canceledSeat && canceledSeat !== 'Not Selected') {
            
            // --- FIX for Timezone Issue ---
            const d = new Date(booking.journeyDate); // Creates date in your local timezone
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const localJourneyDate = `${year}-${month}-${day}`; // Correctly gets local YYYY-MM-DD
            
            const flightId = `${booking.flightDetails.flightNo}_${booking.departure.city}_${booking.arrival.city}_${localJourneyDate}`;
            
            let bookedSeats = JSON.parse(localStorage.getItem(flightId)) || [];
            bookedSeats = bookedSeats.filter(seat => seat !== canceledSeat);
            localStorage.setItem(flightId, JSON.stringify(bookedSeats));
            
            console.log(`Seat ${canceledSeat} for flight ${flightId} unlocked.`);
        }

        alert('Booking cancelled & seat unlocked!');

        // STEP 3: Update UI directly
        const card = document.getElementById(booking._id);
        if (card) {
            card.querySelector('.status').textContent = 'CANCELLED';
            card.querySelector('.status').className = 'status cancelled';
            card.querySelector('.cancel-btn')?.remove();
        }

    } catch (error) {
        console.error('Cancellation error:', error);
        alert(`Could not cancel booking: ${error.message}`);
    }
};