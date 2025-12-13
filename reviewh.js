// 📄 reviewh.js (Client-Side Only Payment)

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------
    // SECTION 1: DATA RETRIEVAL AND DISPLAY
    // ----------------------------------------------------------------

    const params = new URLSearchParams(window.location.search);
    const propertyName = params.get('propertyName');
    const roomName = params.get('roomName');
    const basePrice = parseFloat(params.get('basePrice')) || 0;
    const guests = params.get('guests');
    const checkin = params.get('checkin');
    const checkout = params.get('checkout');
    const propertyId = params.get('propertyId');
    const numberOfNights = calculateNights(checkin, checkout);
    const roomCharges = basePrice * numberOfNights;
    const taxes = roomCharges * 0.18;
    const totalPrice = roomCharges + taxes;

    // Populate the page with booking details
    document.getElementById('property-name-review').textContent = propertyName || 'Property not found';
    document.getElementById('room-name-review').textContent = roomName || 'N/A';
    document.getElementById('guests-review').textContent = `${guests || '1'} Adult(s)`;
    document.getElementById('check-in-review').textContent = formatDate(checkin);
    document.getElementById('check-out-review').textContent = formatDate(checkout);

    document.querySelector('.price-summary .price-line span').textContent = `Room Charges (${numberOfNights} night${numberOfNights > 1 ? 's' : ''})`;
    document.getElementById('price-base').textContent = formatAsCurrency(roomCharges);
    document.getElementById('price-taxes').textContent = formatAsCurrency(taxes);
    document.getElementById('price-total').textContent = formatAsCurrency(totalPrice);

    // ----------------------------------------------------------------
    // SECTION 2: CLIENT-SIDE RAZORPAY INTEGRATION
    // ----------------------------------------------------------------

    const paymentButton = document.getElementById('payment-btn');

    paymentButton.addEventListener('click', (event) => {
        event.preventDefault();

        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();

        if (!fullName || !email || !phone) {
            alert('Please fill in all guest details before proceeding.');
            return;
        }

        // Configure Razorpay options directly on the client-side
        const options = {
            key: "rzp_test_RCMDkuJurvx3T6", // ⚠️ IMPORTANT: Replace with your actual Key ID
            amount: totalPrice * 100,     // Amount in paise (e.g., 50000 for ₹500.00)
            currency: 'INR',
            name: 'TravelBuddy',
            description: `Booking for ${propertyName}`,

            // This function is called on a successful payment
            // In reviewh.js, find the 'handler' function and replace it with this:

            handler: function (response) {
                // This function is called on a successful payment.
                // Instead of just an alert, we will now redirect.

                // 1. Create a query string with all the booking details.
                const queryString = new URLSearchParams({
                    propertyId: propertyId,
                    propertyName: propertyName,
                    roomName: roomName,
                    guests: guests,
                    checkin: checkin,
                    checkout: checkout,
                    totalPrice: totalPrice,
                    paymentId: response.razorpay_payment_id // Get the payment ID from Razorpay
                }).toString();

                // 2. Redirect the user to the success page with the data.
                window.location.href = `villasuc.html?${queryString}`;
            },
            prefill: {
                name: fullName,
                email: email,
                contact: phone,
            },
            theme: {
                color: '#007bff',
            },
        };

        // Create a new Razorpay instance and open the checkout modal
        const rzp = new Razorpay(options);

        rzp.on('payment.failed', function (response) {
            alert('Payment failed. Please try again or use another payment method.');
            console.error('Razorpay Payment Failed:', response.error);
        });

        rzp.open();
    });
});


// ----------------------------------------------------------------
// SECTION 3: HELPER FUNCTIONS
// ----------------------------------------------------------------

function calculateNights(startDate, endDate) {
    if (!startDate || !endDate) return 1;
    const checkinDate = new Date(startDate);
    const checkoutDate = new Date(endDate);
    const timeDiff = checkoutDate.getTime() - checkinDate.getTime();
    const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return dayDiff > 0 ? dayDiff : 1;
}

function formatAsCurrency(amount) {
    return `₹ ${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('en-IN', options);
}