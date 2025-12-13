// cabpassenger.js

import { auth } from './firebaseAuth.js'; // Import Firebase Auth

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. GET DATA FROM STORAGE & URL ---
    const selectedCab = JSON.parse(localStorage.getItem('selectedCab'));
    const queryParams = new URLSearchParams(window.location.search);
    const origin = queryParams.get('from') || 'Unknown Origin';
    const destination = queryParams.get('to') || 'Unknown Destination';
    const date = queryParams.get('date') || 'No Date';

    // --- 2. VALIDATE DATA ---
    if (!selectedCab) {
        document.querySelector('main').innerHTML = `<h2>Oops! No cab selected.</h2>`;
        return;
    }

    // --- 3. POPULATE REVIEW & SUMMARY DETAILS ---
    document.querySelector('#review-route span').textContent = `${origin.split(',')[0]} to ${destination.split(',')[0]}`;
    document.querySelector('#review-pickup-date span').textContent = date;
    document.getElementById('review-cab-image').src = selectedCab.imageUrl;
    document.getElementById('review-cab-model').textContent = `${selectedCab.carModel} (${selectedCab.carType})`;
    document.getElementById('review-cab-specs').textContent = `${selectedCab.capacity.seats} Seater | ${selectedCab.capacity.bags} Bags | AC`;
    const basePrice = selectedCab.pricing.basePrice;
    const taxes = Math.round(basePrice * 0.10);
    const totalFare = basePrice + taxes;
    document.getElementById('summary-base-fare').textContent = `₹ ${basePrice.toLocaleString()}`;
    document.getElementById('summary-taxes').textContent = `₹ ${taxes.toLocaleString()}`;
    document.getElementById('summary-total-fare').textContent = `₹ ${totalFare.toLocaleString()}`;

    // --- 4. HANDLE FORM SUBMISSION WITH RAZORPAY ---
    const passengerForm = document.getElementById('passenger-form');
    passengerForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('email').value.trim();
        const mobile = document.getElementById('mobile').value.trim();

        if (!firstName || !lastName || !email || !mobile) {
            alert('Please fill out all the details.');
            return;
        }
        
        // ✅ Check for logged-in user BEFORE payment
        const currentUser = auth.currentUser;
        if (!currentUser) {
            alert("You must be logged in to book a cab.");
            return;
        }
        
        const options = {
            key: "rzp_test_RCMDkuJurvx3T6", // Your Razorpay Key
            amount: totalFare * 100,
            currency: "INR",
            name: "TravelBuddy",
            description: `Cab booking for ${selectedCab.carModel}`,
            handler: function(response) {
                // --- PAYMENT SUCCESSFUL ---
                console.log('Payment successful. Preparing to save booking...');

                // Create the final booking data object
                const bookingData = {
                    userId: currentUser.uid, // Use the real, authenticated User ID
                    bookingId: response.razorpay_payment_id,
                    pnr: `TB-CAB-${Date.now().toString().slice(-6)}`,
                    journeyDate: new Date(date).toISOString(),
                    route: {
                        from: origin.split(',')[0],
                        to: destination.split(',')[0]
                    },
                    passengerDetails: {
                        name: `${firstName} ${lastName}`,
                        email: email,
                        mobile: mobile
                    },
                    cabDetails: {
                        carModel: selectedCab.carModel,
                        carType: selectedCab.carType,
                        imageUrl: selectedCab.imageUrl
                    },
                    fare: {
                        total: totalFare
                    }
                };
                
                // Temporarily store the PNR for the next page
                localStorage.setItem('lastCabPnr', bookingData.pnr);
                
                // Now, save this complete object to your database
                saveCabBookingToServer(bookingData);
            },
            prefill: {
                name: `${firstName} ${lastName}`,
                email: email,
                contact: mobile
            },
            theme: { color: "#007bff" }
        };

        const rzp1 = new Razorpay(options);
        rzp1.on('payment.failed', (err) => {
            alert("Payment Failed: " + err.error.description);
        });
        rzp1.open();
    });
});

/**
 * Sends the final cab booking data to the server AFTER successful payment.
 * @param {object} bookingData The complete booking object.
 */
async function saveCabBookingToServer(bookingData) {
    try {
        const response = await fetch('http://localhost:3000/api/cab-bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData),
        });
        if (!response.ok) {
            throw new Error('Server failed to save the booking.');
        }
        const result = await response.json();
        console.log('✅ Cab booking successfully saved:', result);

        // ONLY redirect after the server confirms the save
        window.location.href = `cabsuc.html`;

    } catch (error) {
        console.error('❌ CRITICAL ERROR saving cab booking:', error);
        alert(`Your payment was successful, but we failed to save your booking. Please contact support with Payment ID: ${bookingData.bookingId}`);
    }
}