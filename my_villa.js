import { auth } from './firebaseAuth.js'; // Adjust the path to your firebase config
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    const loggedOutView = document.getElementById('logged-out-view');
    const bookingsList = document.getElementById('bookings-list');

    onAuthStateChanged(auth, (user) => {
        if (user) {
            // User is signed in, fetch and display their bookings
            loggedOutView.style.display = 'none';
            bookingsList.style.display = 'block';
            fetchAndDisplayBookings(user.uid);
        } else {
            // User is signed out
            loggedOutView.style.display = 'block';
            bookingsList.style.display = 'none';
        }
    });
});

async function fetchAndDisplayBookings(userId) {
    const container = document.getElementById('bookings-list');
    container.innerHTML = '<p>Loading your bookings...</p>';

    try {
        const response = await fetch(`http://localhost:3000/api/homestay-bookings/${userId}`);
        if (!response.ok) {
            throw new Error('Could not fetch bookings.');
        }

        const bookings = await response.json();

        if (bookings.length === 0) {
            container.innerHTML = '<p>You have no villa or homestay bookings yet.</p>';
            return;
        }

        // Clear loading message and build cards
        container.innerHTML = '';
        bookings.forEach(booking => {
            const cardHTML = createBookingCard(booking);
            container.innerHTML += cardHTML;
        });

    } catch (error) {
        console.error("Fetch error:", error);
        container.innerHTML = '<p style="color: red;">Sorry, we could not load your bookings at this time.</p>';
    }
}

function createBookingCard(booking) {
    // ✅ ROBUST HELPER FUNCTIONS: These now handle missing data.
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A'; // Return 'N/A' if date is missing
        return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const formatCurrency = (amount) => {
        // Return 'N/A' if amount is missing or not a number
        if (amount == null || isNaN(amount)) {
            return 'N/A';
        }
        return `₹ ${amount.toLocaleString('en-IN')}`;
    };

    return `
        <div class="booking-card">
            <div class="card-header">
                <h2>${booking.propertyName || 'Property Name Missing'}</h2>
                <span class="status confirmed">${booking.status || 'CONFIRMED'}</span>
            </div>
            <div class="card-body">
                <div class="detail-item">
                    <span>Check-in</span>
                    <strong>${formatDate(booking.checkinDate)}</strong>
                </div>
                <div class="detail-item">
                    <span>Check-out</span>
                    <strong>${formatDate(booking.checkoutDate)}</strong>
                </div>
                <div class="detail-item">
                    <span>Guests</span>
                    <strong>${booking.guests || 'N/A'}</strong>
                </div>
                <div class="detail-item">
                    <span>Amount Paid</span>
                    <strong>${formatCurrency(booking.totalAmount)}</strong>
                </div>
                <div class="detail-item">
                    <span>Booked On</span>
                    <strong>${formatDate(booking.bookingDate)}</strong>
                </div>
                 <div class="detail-item">
                    <span>Payment ID</span>
                    // ✅ SAFE ACCESS: The '?.' prevents an error if paymentDetails is missing.
                    <strong>${booking.paymentDetails?.paymentId || 'N/A'}</strong>
                </div>
            </div>
        </div>
    `;
}