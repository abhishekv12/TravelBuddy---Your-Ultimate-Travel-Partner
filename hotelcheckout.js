document.addEventListener('DOMContentLoaded', () => {

    const bookingPageContent = document.getElementById('booking-page-content');
    const loadingText = document.getElementById('loading-text');

    const getQueryParam = (param) => new URLSearchParams(window.location.search).get(param);

    const initializeBookingPage = async () => {
        const hotelId = getQueryParam('hotelId');
        const roomId = getQueryParam('roomId');
        const checkin = getQueryParam('checkin');
        const checkout = getQueryParam('checkout');

        if (!hotelId || !roomId || !checkin || !checkout) {
            loadingText.textContent = 'Booking details are incomplete. Please start over.';
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/hotels/${hotelId}`);
            if (!response.ok) throw new Error('Could not find hotel information.');
            const hotel = await response.json();
            
            const selectedRoom = hotel.rooms.find(room => room.roomId === roomId);
            if (!selectedRoom) throw new Error('Selected room is not available.');

            const checkinDate = new Date(checkin);
            const checkoutDate = new Date(checkout);
            const nights = Math.max(1, Math.round((checkoutDate - checkinDate) / (1000 * 60 * 60 * 24)));

            renderBookingPage(hotel, selectedRoom, { checkin, checkout, nights });
            
        } catch (error) {
            loadingText.textContent = `Error: ${error.message}`;
            console.error('Initialization failed:', error);
        }
    };

    const renderBookingPage = (hotel, room, dates) => {
        bookingPageContent.innerHTML = '';

        const basePrice = room.price * dates.nights;
        const totalTaxes = room.taxes * dates.nights;
        const finalAmount = basePrice + totalTaxes;

        const mainContent = document.createElement('div');
        mainContent.className = 'main-content';

        const sidebar = document.createElement('aside');
        sidebar.className = 'sidebar';

        mainContent.innerHTML = `
            <div class="card hotel-summary-card">
                <img src="${hotel.images[0]}" alt="${hotel.name}">
                <div>
                    <h3>${hotel.name}</h3>
                    <p>${hotel.address}</p>
                    <div class="dates-summary">
                        <div class="date-item"><p>CHECK-IN</p><strong>${new Date(dates.checkin.replace(/-/g, '/')).toDateString()}</strong></div>
                        <div class="date-item"><p>CHECK-OUT</p><strong>${new Date(dates.checkout.replace(/-/g, '/')).toDateString()}</strong></div>
                        <div class="date-item"><p>NIGHTS</p><strong>${dates.nights}</strong></div>
                    </div>
                </div>
            </div>
            <div class="card guest-form">
                <h2>Guest Details</h2>
                <form id="guest-details-form">
                    <div class="form-grid">
                        <div class="form-group">
                            <label>TITLE</label>
                            <select id="guest-title"><option>Mr</option><option>Mrs</option><option>Ms</option></select>
                        </div>
                        <div class="form-group">
                            <label>FULL NAME</label>
                            <input type="text" id="guest-name" placeholder="Enter your name" required>
                        </div>
                        <div class="form-group full-width">
                            <label>EMAIL ADDRESS</label>
                            <input type="email" id="guest-email" placeholder="Booking voucher will be sent here" required>
                        </div>
                        <div class="form-group full-width">
                            <label>MOBILE NUMBER</label>
                            <input type="tel" id="guest-mobile" placeholder="Your contact number" required>
                        </div>
                    </div>
                </form>
            </div>
            <div class="card">
                <h2>Payment Options</h2>
                <div class="payment-option selected"><input type="radio" name="payment" checked><div><p><strong>Pay Now</strong></p><p class="price-amount">Pay ₹${finalAmount.toLocaleString('en-IN')}</p></div></div>
            </div>
        `;

        sidebar.innerHTML = `
            <div class="card price-breakup">
                <h2>Price Breakup</h2>
                <div class="price-row"><span>${dates.nights} Night(s) x 1 Room</span><span class="price-amount">₹${basePrice.toLocaleString('en-IN')}</span></div>
                <div class="price-row"><span>Hotel Taxes & Fees</span><span class="price-amount">₹${totalTaxes.toLocaleString('en-IN')}</span></div>
                <div class="price-row total-row"><span>Total Amount to be paid</span><span class="price-amount">₹${finalAmount.toLocaleString('en-IN')}</span></div>
            </div>
            <button id="proceed-to-pay-btn" class="proceed-btn">PROCEED TO PAY</button>
        `;

        bookingPageContent.appendChild(mainContent);
        bookingPageContent.appendChild(sidebar);

        autoFillEmail();
        
        const proceedButton = document.getElementById('proceed-to-pay-btn');
        // --- ✅ FIX #1: Pass all the necessary data to the payment function ---
        proceedButton.addEventListener('click', () => {
            initiatePayment(finalAmount, hotel, room, dates);
        });
    };

    function autoFillEmail() {
        const emailInput = document.getElementById('guest-email');
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (loggedInUser && loggedInUser.email && emailInput) {
            emailInput.value = loggedInUser.email;
        }
    }

    function initiatePayment(amount, hotel, room, dates) {
        // --- ✅ FIX #2: Check if all parameters were received correctly ---
        if (!hotel || !room || !dates) {
            console.error("Payment initiation failed: Missing hotel, room, or dates data.");
            alert("An error occurred. Please try again.");
            return;
        }

        const guestTitle = document.getElementById('guest-title').value;
        const guestName = document.getElementById('guest-name').value;
        const guestEmail = document.getElementById('guest-email').value;
        const guestMobile = document.getElementById('guest-mobile').value;

        if (!guestName || !guestEmail || !guestMobile) {
            alert('Please fill in all guest details before proceeding.');
            return;
        }

        const options = {
            key: "rzp_test_RCMDkuJurvx3T6", // **Replace with your Key ID**
            "amount": amount * 100,
            "currency": "INR",
            "name": "TravelBuddy",
            "description": "Hotel Booking Payment",
            "image": "img/Adobe_Express_Photo_project-1-removebg-preview.png",
            "handler": function (response) {
                const bookingDetails = {
                    hotel: {
                        name: hotel.name,
                        address: hotel.address,
                        rating: hotel.rating,
                        image: hotel.images[0]
                    },
                    room: {
                        type: room.type,
                        inclusions: room.inclusions
                    },
                    dates: {
                        checkin: dates.checkin,
                        checkout: dates.checkout,
                        nights: dates.nights
                    },
                    guest: {
                        name: `${guestTitle} ${guestName}`,
                        email: guestEmail,
                        mobile: guestMobile
                    },
                    payment: {
                        totalAmount: amount,
                        paymentId: response.razorpay_payment_id,
                        bookingId: `TB${Math.floor(100000 + Math.random() * 900000)}`
                    }
                };
                localStorage.setItem('bookingConfirmation', JSON.stringify(bookingDetails));
                window.location.href = 'hbookingsuc.html';
            },
            "prefill": {
                "name": guestName,
                "email": guestEmail,
                "contact": guestMobile
            },
            "theme": {
                "color": "#007BFF"
            }
        };
        const rzp1 = new Razorpay(options);
        rzp1.open();
    }

    initializeBookingPage();
});


async function initiatePayment(amount, hotel, room, dates) {
    // ... (keep the guest detail validation at the top)
    const guestTitle = document.getElementById('guest-title').value;
    const guestName = document.getElementById('guest-name').value;
    const guestEmail = document.getElementById('guest-email').value;
    const guestMobile = document.getElementById('guest-mobile').value;

    if (!guestName || !guestEmail || !guestMobile) {
        alert('Please fill in all guest details before proceeding.');
        return;
    }

    const options = {
        "key": "YOUR_RAZORPAY_KEY_ID", // **Replace with your Key ID**
        "amount": amount * 100,
        "currency": "INR",
        "name": "TravelBuddy",
        "handler": async function (response) {
            const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
            
            const bookingDetails = {
                userId: loggedInUser ? loggedInUser.uid : 'GUEST', // Get user ID
                bookingId: `TB${Math.floor(100000 + Math.random() * 900000)}`,
                paymentId: response.razorpay_payment_id,
                hotel: { name: hotel.name, address: hotel.address, image: hotel.images[0] },
                room: { type: room.type, inclusions: room.inclusions },
                dates: { checkin: dates.checkin, checkout: dates.checkout, nights: dates.nights },
                guest: { name: `${guestTitle} ${guestName}`, email: guestEmail, mobile: guestMobile },
                payment: { totalAmount: amount }
            };

            try {
                // --- THIS IS THE NEW PART ---
                // Save the booking to the database by calling your API
                const saveResponse = await fetch('http://localhost:3000/api/hotel-bookings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bookingDetails)
                });

                if (!saveResponse.ok) {
                    throw new Error('Failed to save booking to the server.');
                }
                
                console.log('Booking saved successfully!');
                
                // Now, proceed to the success page
                localStorage.setItem('bookingConfirmation', JSON.stringify(bookingDetails));
                window.location.href = 'hbookingsuc.html';

            } catch (error) {
                console.error('Error during booking save:', error);
                alert('Payment was successful, but there was an error saving your booking. Please contact support.');
            }
        },
        "prefill": {
            "name": guestName,
            "email": guestEmail,
            "contact": guestMobile
        },
        "theme": { "color": "#007BFF" }
    };
    const rzp1 = new Razorpay(options);
    rzp1.open();
}
