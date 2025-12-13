document.addEventListener('DOMContentLoaded', () => {
    const bookingsContainer = document.getElementById('bookings-container');
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

    if (!loggedInUser || !loggedInUser.uid) {
        bookingsContainer.innerHTML = '<p class="loading-text">Please log in to view your bookings.</p>';
        return;
    }

    const fetchMyBookings = async () => {
        try {
            const response = await fetch(`http://localhost:3000/api/hotel-bookings/${loggedInUser.uid}`);
            if (!response.ok) {
                if (response.status === 404) {
                    bookingsContainer.innerHTML = '<p class="loading-text">You have no hotel bookings yet.</p>';
                    return;
                }
                throw new Error('Failed to fetch bookings.');
            }
            const bookings = await response.json();
            
            bookingsContainer.innerHTML = ''; 
            if (bookings.length === 0) {
                 bookingsContainer.innerHTML = '<p class="loading-text">You have no hotel bookings yet.</p>';
            } else {
                bookings.forEach(booking => {
                    const bookingCard = createBookingCard(booking);
                    bookingsContainer.appendChild(bookingCard);
                });
            }
        } catch (error) {
            console.error(error);
            bookingsContainer.innerHTML = '<p class="loading-text">Could not load your bookings.</p>';
        }
    };

    const createBookingCard = (booking) => {
        const card = document.createElement('div');
        card.className = 'booking-card';

        // --- NEW: Status Logic ---
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Normalize today's date to the beginning of the day
        const checkinDate = new Date(booking.dates.checkin.replace(/-/g, '/'));
        
        const isUpcoming = checkinDate >= today;
        const statusText = isUpcoming ? 'Upcoming' : 'Completed';
        const statusClass = isUpcoming ? 'upcoming' : 'completed';

        card.innerHTML = `
            <img src="${booking.hotel.image}" alt="${booking.hotel.name}">
            <div class="booking-details">
                <div class="card-header">
                    <h3>${booking.hotel.name}</h3>
                    <div class="status ${statusClass}">${statusText}</div>
                </div>
                <p>${booking.hotel.address}</p>
                <p><strong>Check-in:</strong> ${new Date(booking.dates.checkin.replace(/-/g, '/')).toDateString()}</p>
                <p><strong>Check-out:</strong> ${new Date(booking.dates.checkout.replace(/-/g, '/')).toDateString()}</p>
                <div class="booking-footer">
                    <span>Booking ID: ${booking.bookingId}</span>
                    <span>Amount: ₹${booking.payment.totalAmount.toLocaleString('en-IN')}</span>
                </div>
            </div>
            <div class="booking-actions">
                ${isUpcoming ? `<button class="cancel-btn" data-booking-id="${booking._id}">Cancel Booking</button>` : ''}
            </div>
        `;
        return card;
    };

    // --- NEW: Cancel Booking Logic ---
    async function cancelBooking(bookingId) {
        if (!confirm('Are you sure you want to cancel this booking?')) {
            return;
        }
        
        try {
            const response = await fetch(`http://localhost:3000/api/hotel-bookings/${bookingId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Cancellation failed on the server.');
            }

            alert('Booking cancelled successfully!');
            fetchMyBookings(); // Refresh the list of bookings
        } catch (error) {
            console.error('Cancellation error:', error);
            alert('Could not cancel the booking. Please try again.');
        }
    }

    // Use event delegation for cancel buttons
    bookingsContainer.addEventListener('click', (event) => {
        if (event.target.classList.contains('cancel-btn')) {
            const bookingId = event.target.dataset.bookingId;
            cancelBooking(bookingId);
        }
    });

    fetchMyBookings();
});