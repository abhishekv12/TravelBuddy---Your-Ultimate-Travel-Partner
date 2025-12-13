// Import Firebase auth to get the current user's ID
/**
 * ----------------------------------------------------------------
 * MAIN LOGIC: Runs after the page content is loaded
 * ----------------------------------------------------------------
 */
document.addEventListener('DOMContentLoaded', () => {
    // --- SECTION 1: Read all booking data from the page's URL ---
    const params = new URLSearchParams(window.location.search);
    const bookingDetails = {
        propertyName: params.get('propertyName'),
        propertyId: params.get('propertyId'),
        roomName: params.get('roomName'),
        guests: parseInt(params.get('guests'), 10),
        checkinDate: params.get('checkin'),
        checkoutDate: params.get('checkout'),
        totalAmount: parseFloat(params.get('totalPrice')),
        paymentDetails: {
            paymentId: params.get('paymentId'),
            orderId: params.get('orderId'),
            signature: params.get('signature')
        }
    };

    // --- SECTION 2: Display the confirmation details to the user ---
    displayBookingDetails(bookingDetails);

    // --- SECTION 3: Get the logged-in user and save the booking ---
    onAuthStateChanged(auth, (user) => {
        if (user) {
            bookingDetails.userId = user.uid; // Add the user's ID to the booking data
            saveBookingToDatabase(bookingDetails); // Send the complete data to the server
        } else {
            console.error("CRITICAL: No user logged in. Booking cannot be saved.");
            // You might want to show a message to the user here
        }
    });
});


/**
 * ----------------------------------------------------------------
 * PAGE DISPLAY FUNCTIONS
 * ----------------------------------------------------------------
 */

/**
 * Populates the success page's HTML with the complete booking details.
 * NOTE: Ensure your HTML elements have the correct IDs used below.
 */
function displayBookingDetails(details) {
    document.getElementById('property-name').textContent = details.propertyName || 'N/A';
    
    // ✅ CORRECTED IDs
    document.getElementById('room-name').textContent = details.roomName || 'N/A'; 
    document.getElementById('guests').textContent = details.guests ? `${details.guests} Adult(s)` : 'N/A';
    document.getElementById('check-in-date').textContent = formatDate(details.checkinDate);
    document.getElementById('check-out-date').textContent = formatDate(details.checkoutDate);
    
    document.getElementById('total-paid').textContent = formatCurrency(details.totalAmount);
    document.getElementById('payment-id').textContent = details.paymentDetails.paymentId || 'N/A';
}

/**
 * ----------------------------------------------------------------
 * DATABASE AND HELPER FUNCTIONS
 * ----------------------------------------------------------------
 */

/**
 * Sends the complete booking data to your backend server to be saved.
 */
async function saveBookingToDatabase(payload) {
    // Prevent saving duplicates if the user refreshes the success page
    if (sessionStorage.getItem('bookingSaved_' + payload.paymentDetails.paymentId)) {
        console.log("Booking has already been saved for this session.");
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/api/homestay-bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error('Server responded with an error during save.');
        }

        console.log('✅ Booking saved to database successfully!');
        // Mark as saved for this session
        sessionStorage.setItem('bookingSaved_' + payload.paymentDetails.paymentId, 'true');

    } catch (error) {
        console.error('❌ Failed to save booking to database:', error);
    }
}

/**
 * Formats a date string (e.g., "2025-10-07") into a readable format.
 */
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    const date = new Date(dateString + 'T00:00:00'); // Prevents timezone issues
    return date.toLocaleDateString('en-IN', options);
}

/**
 * Formats a number as Indian Rupee currency.
 */
function formatCurrency(amount) {
    if (isNaN(amount)) return 'N/A';
    return `₹ ${amount.toLocaleString('en-IN')}`;
}