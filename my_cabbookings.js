// my_cabbookings.js

import { auth } from './firebaseAuth.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

// --- Get Element References ---
const loggedInView = document.getElementById('logged-in-view');
const loggedOutView = document.getElementById('logged-out-view');

// ✅ This is the core fix: We check the user's real login status first.
onAuthStateChanged(auth, (user) => {
    if (user) {
        // --- USER IS LOGGED IN ---
        loggedInView.style.display = 'block';
        loggedOutView.style.display = 'none';
        // Now that we're sure the user is logged in, fetch their bookings using their real UID.
        fetchAndDisplayCabBookings(user.uid);
    } else {
        // --- USER IS LOGGED OUT ---
        loggedInView.style.display = 'none';
        loggedOutView.style.display = 'block';
    }
});


async function fetchAndDisplayCabBookings(userId) {
    const upcomingContainer = document.getElementById('upcoming');
    const pastContainer = document.getElementById('past');
    const allContainer = document.getElementById('all');

    upcomingContainer.innerHTML = pastContainer.innerHTML = allContainer.innerHTML = "<p>Loading your cab bookings...</p>";

    try {
        // You'll need an API route on your server like: GET /api/cab-bookings/:userId
        const response = await fetch(`http://localhost:3000/api/cab-bookings/${userId}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch cab bookings');
        }

        const cabBookings = await response.json();

        if (cabBookings.length === 0) {
            upcomingContainer.innerHTML = pastContainer.innerHTML = allContainer.innerHTML = "<p>You have no cab bookings yet.</p>";
            return;
        }

        cabBookings.sort((a, b) => new Date(b.journeyDate) - new Date(a.journeyDate));

        upcomingContainer.innerHTML = '';
        pastContainer.innerHTML = '';
        allContainer.innerHTML = '';

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        cabBookings.forEach(booking => {
            const cardHtml = createCabBookingCard(booking);
            allContainer.insertAdjacentHTML('beforeend', cardHtml);

            const journeyDate = new Date(booking.journeyDate);
            if (!isNaN(journeyDate) && journeyDate >= today) {
                upcomingContainer.insertAdjacentHTML('beforeend', cardHtml);
            } else {
                pastContainer.insertAdjacentHTML('beforeend', cardHtml);
            }
        });

        if (upcomingContainer.innerHTML === '') upcomingContainer.innerHTML = '<p>No upcoming journeys.</p>';
        if (pastContainer.innerHTML === '') pastContainer.innerHTML = '<p>No past journeys.</p>';

    } catch (error) {
        console.error("Error fetching cab bookings:", error);
        allContainer.innerHTML = `<p style="color:red;">Could not load bookings.</p>`;
    }
}

function createCabBookingCard(booking) {
    const journeyDate = new Date(booking.journeyDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const isDateValid = !isNaN(journeyDate.getTime());
    const isUpcoming = isDateValid && journeyDate >= today;
    const statusText = isUpcoming ? 'UPCOMING' : 'PAST';
    const statusClass = isUpcoming ? 'booked' : 'past';
    
    const formattedDate = isDateValid ? journeyDate.toLocaleDateString('en-GB', {
        weekday: 'short', day: 'numeric', month: 'short'
    }) : 'Date Not Available';

    return `
        <div class="booking-card" id="${booking.pnr}">
            <div class="card-header">
                <h3>🚖 ${booking.cabDetails.carModel}</h3>
                <div class="pnr-section">
                    <span>PNR: <strong>${booking.pnr}</strong></span>
                    <button class="download-btn" onclick="window.downloadCardAsPDF('${booking.pnr}')" title="Download Voucher">
                        <img src="svgs/download-icon.svg" alt="Download">
                    </button>
                </div>
            </div>
            <div class="journey-details">
                <div class="station-info">
                    <div class="station-name">${booking.route.from}</div>
                </div>
                <div class="duration-info">
                    <span>→</span>
                    <div>${formattedDate}</div>
                </div>
                <div class="station-info" style="text-align: right;">
                    <div class="station-name">${booking.route.to}</div>
                </div>
            </div>
            <div class="card-footer">
                <div class="status ${statusClass}">${statusText}</div>
                <div class="boarding-station">Pickup: ${booking.route.from}</div>
            </div>
        </div>
    `;
}

// Attach functions to the window object so onclick attributes can find them
window.downloadCardAsPDF = function(pnr) {
    const ticketElement = document.getElementById(pnr);
    if (!ticketElement) {
        console.error("Could not find element to download for PNR:", pnr);
        return;
    }
    const { jsPDF } = window.jspdf;

    html2canvas(ticketElement, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('l', 'mm', 'a5');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`TravelBuddy-Cab-Voucher-${pnr}.pdf`);
    });
}

window.openTab = function(event, tabName) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.style.display = "none");
    document.querySelectorAll(".tab-link").forEach(link => link.classList.remove("active"));
    document.getElementById(tabName).style.display = "block";
    event.currentTarget.classList.add("active");
}