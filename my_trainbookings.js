import { auth } from './firebaseAuth.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

// 1. DEFINE ALL PAGE ELEMENTS AT THE TOP
const loggedInView = document.getElementById('logged-in-view');
const loggedOutView = document.getElementById('logged-out-view');
const loginPromptBtn = document.getElementById('login-prompt-btn');
const ticketModal = document.getElementById('ticket-modal-overlay');
const closeTicketModalBtn = document.getElementById('close-ticket-modal');

// --- MAIN SCRIPT EXECUTION ---
onAuthStateChanged(auth, (user) => {
    // This function runs automatically on page load and when login status changes.
    if (user) {
        // --- USER IS LOGGED IN ---
        loggedInView.style.display = 'block';
        loggedOutView.style.display = 'none';
        fetchAndDisplayTrainBookings(user.uid);
    } else {
        // --- USER IS LOGGED OUT ---
        loggedInView.style.display = 'none';
        loggedOutView.style.display = 'block';

        // ✅ FIX 1: Clear the content of all tabs when the user logs out.
        // This prevents old booking data from showing after logout or on page reload.
        document.getElementById('upcoming').innerHTML = '';
        document.getElementById('past').innerHTML = '';
        document.getElementById('all').innerHTML = '';
    }
});


// --- EVENT LISTENERS ---
if (loginPromptBtn) {
    loginPromptBtn.addEventListener('click', () => {
        document.getElementById('login-modal-overlay').style.display = 'flex';
    });
}

if (closeTicketModalBtn) {
    closeTicketModalBtn.addEventListener('click', () => ticketModal.style.display = 'none');
}

if (ticketModal) {
    ticketModal.addEventListener('click', (event) => {
        if (event.target === ticketModal) { // Close if clicked on the dark background
            ticketModal.style.display = 'none';
        }
    });
}

async function fetchAndDisplayTrainBookings(userId) {
    const upcomingContainer = document.getElementById('upcoming');
    const pastContainer = document.getElementById('past');
    const allContainer = document.getElementById('all');
    
    // Set a loading message and ensure correct initial display state
    upcomingContainer.innerHTML = "<p>Loading your train bookings...</p>";
    pastContainer.innerHTML = ""; 
    allContainer.innerHTML = "";
    upcomingContainer.style.display = 'block';
    pastContainer.style.display = 'none';
    allContainer.style.display = 'none';

    try {
        const response = await fetch(`http://localhost:3000/api/train-bookings/${userId}`, { cache: 'no-cache' });
        
        // This will now handle both a server error and a "not found" status for a new user.
        if (!response.ok || response.status === 204) { // 204 means No Content
             // Set the empty messages for each tab
            upcomingContainer.innerHTML = "<p>You have no upcoming journeys.</p>";
            pastContainer.innerHTML = "<p>You have no past journeys.</p>";
            allContainer.innerHTML = "<p>You have no train bookings yet.</p>";

            // ✅ THE FIX: Explicitly force the correct tab to be visible and hide the others.
            upcomingContainer.style.display = 'block';
            pastContainer.style.display = 'none';
            allContainer.style.display = 'none';
            return;
        }
        
        const trainBookings = await response.json();

        if (trainBookings.length === 0) {
            upcomingContainer.innerHTML = "<p>You have no upcoming journeys.</p>";
            pastContainer.innerHTML = "<p>You have no past journeys.</p>";
            allContainer.innerHTML = "<p>You have no train bookings yet.</p>";

            // ✅ THE FIX (applied here as well for consistency)
            upcomingContainer.style.display = 'block';
            pastContainer.style.display = 'none';
            allContainer.style.display = 'none';
            return;
        }
        
        // This part below runs only if there ARE bookings.
        const uniqueBookings = Array.from(
            new Map(trainBookings.map(booking => [booking._id, booking])).values()
        );

        uniqueBookings.sort((a, b) => new Date(b.journeyDate) - new Date(a.journeyDate));

        let upcomingHtml = '';
        let pastHtml = '';
        let allHtml = '';

        uniqueBookings.forEach(booking => {
            const cardHtml = createBookingCard(booking);
            allHtml += cardHtml;
            const journeyDate = new Date(booking.journeyDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (journeyDate >= today) {
                upcomingHtml += cardHtml;
            } else {
                pastHtml += cardHtml;
            }
        });

        upcomingContainer.innerHTML = upcomingHtml || '<p>You have no upcoming journeys.</p>';
        pastContainer.innerHTML = pastHtml || '<p>You have no past journeys.</p>';
        allContainer.innerHTML = allHtml;

    } catch (error) {
        console.error("Error fetching train bookings:", error);
        const errorMessage = `<p style="color:red;">Could not load your bookings. Please try again.</p>`;
        upcomingContainer.innerHTML = errorMessage;
        pastContainer.innerHTML = "";
        allContainer.innerHTML = "";
        upcomingContainer.style.display = 'block';
        pastContainer.style.display = 'none';
        allContainer.style.display = 'none';
    }
}
function createBookingCard(booking) {
    const journeyDate = new Date(booking.journeyDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let statusText = booking.status === 'CANCELLED' ? 'CANCELLED' : (journeyDate >= today ? 'UPCOMING' : 'PAST');
    let statusClass = booking.status === 'CANCELLED' ? 'cancelled' : (journeyDate >= today ? 'upcoming' : 'past');
    const formattedDate = journeyDate.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    const showCancelButton = (journeyDate >= today && booking.status !== 'CANCELLED');

    // Use the booking's unique database ID (_id) for the element ID and cancel function
    return `
        <div class="booking-card" id="${booking._id}">
            <div class="card-header">
                <h3>🚆 ${booking.trainName}</h3>
                <div class="pnr-section">
                    <span>PNR: <strong>${booking.bookingId}</strong></span>
                </div>
            </div>
            <div class="journey-details">
                <div class="station-info">
                    <div class="time">${booking.departureTime || 'N/A'}</div>
                    <div class="station-name">${booking.from}</div>
                </div>
                <div class="duration-info"><div>${formattedDate}</div></div>
                <div class="station-info" style="text-align: right;">
                    <div class="time">${booking.arrivalTime || 'N/A'}</div>
                    <div class="station-name">${booking.to}</div>
                </div>
            </div>
            <div class="card-footer">
                <div class="status ${statusClass}">${statusText}</div>
                <span>Class: <strong>${booking.classType || booking.selectedClass || 'N/A'}</strong></span>
                <div class="card-actions">
                    <button class="view-btn" onclick="window.showTicketDetails('${encodeURIComponent(JSON.stringify(booking))}')">View / Download</button>
                    ${showCancelButton ? `<button class="cancel-btn" onclick="window.cancelBooking('${booking._id}')">Cancel</button>` : ''}
                </div>
            </div>
        </div>
    `;
}

window.showTicketDetails = function (encodedBookingData) {
    const booking = JSON.parse(decodeURIComponent(encodedBookingData));

    document.getElementById('modal-from-station').textContent = booking.from;
    document.getElementById('modal-boarding-station').textContent = booking.from;
    document.getElementById('modal-to-station').textContent = booking.to;
    document.getElementById('modal-journey-date').textContent = new Date(booking.journeyDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    document.getElementById('modal-departure-time').textContent = booking.departureTime;
    document.getElementById('modal-pnr-number').textContent = booking.bookingId;
    document.getElementById('modal-train-info').textContent = `${booking.trainName} (${booking.number || ''})`;
    document.getElementById('modal-class-info').textContent = booking.classType || booking.selectedClass;
    document.getElementById('modal-booking-date').textContent = new Date(booking.bookingDate).toLocaleString('en-IN');
    
    const passengerTable = document.getElementById('modal-passenger-table');
    passengerTable.innerHTML = booking.passengers.map((p, i) => {
        const bookingStatus = booking.status === 'CANCELLED' ? 'CANCELLED' : p.seatInfo;
        return `
            <tr>
                <td>${i + 1}</td>
                <td>${p.name.toUpperCase()}</td>
                <td>${p.age}</td>
                <td>${p.gender}</td>
                <td>${bookingStatus}</td>
                <td>${bookingStatus}</td>
            </tr>
        `;
    }).join('');
    
    ticketModal.style.display = 'flex';
}

window.cancelBooking = async function (bookingDatabaseId) {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
        const response = await fetch(`http://localhost:3000/api/train-bookings/${bookingDatabaseId}`, { method: 'DELETE' });
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `Server error: ${response.status}`);
        }
        alert('Booking cancelled successfully!');
        const user = auth.currentUser;
        if (user) {
            fetchAndDisplayTrainBookings(user.uid);
        }
    } catch (error) {
        console.error('Cancellation failed:', error);
        alert(`Could not cancel booking: ${error.message}`);
    }
}

window.openTab = function (event, tabName) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.style.display = "none");
    document.querySelectorAll(".tab-link").forEach(link => link.classList.remove("active"));
    document.getElementById(tabName).style.display = "block";
    event.currentTarget.classList.add("active");
}