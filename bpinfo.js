// ✅ Correct
import { auth } from './firebaseAuth.js'; // Ensure this path is correct for your project structure


document.addEventListener("DOMContentLoaded", function () {
    // --- 1. GET DATA FROM URL AND POPULATE THE UI ---
    const params = new URLSearchParams(window.location.search);
    const busId = params.get('busId');
    // Extract all trip details from the URL
    const fromCity = params.get('from')?.split(',')[0] || "Source";
    const toCity = params.get('to')?.split(',')[0] || "Destination";
    const travelDateStr = params.get('date');
    const operator = params.get('operator') || "Bus Operator";
    const busType = params.get('busType') || "Bus Type";
    const seats = params.get('seats')?.split(',') || [];
    const boardingPoint = params.get('boarding') || "Not Selected";
    const droppingPoint = params.get('dropping') || "Not Selected";
    const totalAmount = parseInt(params.get('amount')) || 0;

    // Immediately stop if essential data is missing
    if (seats.length === 0 || !travelDateStr) {
        document.body.innerHTML = "<h1>Error: Missing booking details. Please go back and try again.</h1>";
        return;
    }

    // Format the date for display
    const travelDate = new Date(travelDateStr).toLocaleDateString('en-US', {
        weekday: 'short', month: 'long', day: 'numeric'
    });

    // Populate the trip summary sidebar
    document.getElementById('summary-operator').textContent = operator;
    document.getElementById('summary-bus-type').textContent = busType;
    document.getElementById('summary-route').textContent = `${fromCity} → ${toCity}`;
    document.getElementById('summary-date').textContent = travelDate;
    document.getElementById('summary-boarding').textContent = boardingPoint;
    document.getElementById('summary-dropping').textContent = droppingPoint;
    document.getElementById('seat-count').textContent = seats.length;
    document.getElementById('summary-seats').textContent = seats.join(', ');
    document.getElementById('summary-total-amount').textContent = totalAmount.toLocaleString('en-IN');

    // Dynamically generate passenger input forms for each selected seat
    const formsContainer = document.getElementById('passenger-forms-container');
    formsContainer.innerHTML = '';
    seats.forEach((seat, index) => {
        const formHTML = `
            <fieldset class="passenger-form">
                <legend>Passenger ${index + 1} (Seat ${seat})</legend>
                <div class="form-row">
                    <div class="form-group" style="flex: 2;">
                        <label for="name-${index}">Full Name</label>
                        <input type="text" id="name-${index}" class="passenger-name" placeholder="As per government ID" required>
                    </div>
                    <div class="form-group">
                        <label for="age-${index}">Age</label>
                        <input type="number" id="age-${index}" class="passenger-age" placeholder="e.g., 25" min="1" max="100" required>
                    </div>
                    <div class="form-group">
                        <label for="gender-${index}">Gender</label>
                        <select id="gender-${index}" class="passenger-gender" required>
                            <option value="">Select</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                    </div>
                </div>
            </fieldset>
        `;
        formsContainer.innerHTML += formHTML;
    });

    // --- 2. HANDLE THE PAYMENT PROCESS ---
    const payButton = document.getElementById('pay-btn');
    payButton.addEventListener('click', () => {
        // A. Gather and validate all form data
        const passengers = [];
        let allValid = true;
        document.querySelectorAll('.passenger-form').forEach((form, index) => {
            const name = form.querySelector(`#name-${index}`).value.trim();
            const age = form.querySelector(`#age-${index}`).value.trim();
            const gender = form.querySelector(`#gender-${index}`).value;
            if (!name || !age || !gender) {
                allValid = false;
            }
            passengers.push({ name, age: parseInt(age), gender, seat: seats[index] });
        });

        const email = document.getElementById('email').value.trim();
        const mobile = document.getElementById('mobile').value.trim();
        if (!email || !mobile.match(/^\d{10}$/)) { // Simple 10-digit mobile validation
            allValid = false;
        }

        if (!allValid) {
            alert("Please fill in all passenger and contact details correctly.");
            return;
        }

        const currentUser = auth.currentUser;
        if (!currentUser) {
            alert("You must be logged in to complete the booking.");
            // Optional: trigger your login modal here
            return;
        }

        // B. Construct the final booking data object
        const departureTimeStr = boardingPoint.split(' - ')[0];
        const arrivalTimeStr = droppingPoint.split(' - ')[0];
        const departureDateTime = new Date(`${travelDateStr} ${departureTimeStr}`);

        const finalBookingData = {
            busId: busId,
            userId: currentUser.uid,
            pnr: `TB${Date.now()}`.slice(0, 12), // Creates a unique PNR
            fromCity,
            toCity,
            boardingPoint,
            droppingPoint,
            departureDateTime: departureDateTime.toISOString(),
            arrivalDateTime: arrivalTimeStr,
            busOperator: operator,
            busType,
            passengers,
            fare: {
                base: parseFloat((totalAmount / 1.08).toFixed(2)),
                taxes: parseFloat((totalAmount - (totalAmount / 1.08)).toFixed(2)),
                total: totalAmount
            },
            contact: {
                operator: "+91-9876543210",
                customerCare: "1800-123-4567"
            }
        };

        // C. Initiate Razorpay payment
        const options = {
            key: "rzp_test_RCMDkuJurvx3T6", // Replace with your actual Razorpay Key ID
            amount: totalAmount * 100, // Amount in the smallest currency unit (paise)
            currency: "INR",
            name: "TravelBuddy",
            description: `Bus Ticket: ${fromCity} to ${toCity}`,
            handler: function (response) {
                // --- PAYMENT SUCCESSFUL ---
                // Add Razorpay's payment ID to our booking data
                finalBookingData.bookingId = response.razorpay_payment_id;

                // Temporarily store the PNR for the success page to retrieve
                localStorage.setItem('lastBusBookingPnr', finalBookingData.pnr);

                // Now, save the complete, confirmed booking to our database
                saveBookingToServer(finalBookingData);
            },
            prefill: {
                name: passengers[0]?.name || '',
                email: email,
                contact: mobile,
            },
            theme: {
                color: "#1E90FF" // A nice blue color for the checkout
            }
        };
        
        const rzp = new Razorpay(options);

        // Handle payment failure
        rzp.on('payment.failed', function (response) {
            alert(`Payment failed. Reason: ${response.error.description}`);
        });

        rzp.open();
    });
});

/**
 * Sends the final booking data to the server to be saved in the database.
 * This function is called ONLY after a successful payment.
 * @param {object} bookingData The complete booking information.
 */
async function saveBookingToServer(bookingData) {
    try {
        const response = await fetch('http://localhost:3000/api/bus-bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookingData),
        });

        if (!response.ok) {
            const errorResult = await response.json();
            throw new Error(errorResult.message || 'Server failed to save the booking.');
        }
        
        console.log('✅ Booking saved to DB. Redirecting to success page...');
        
        // Only redirect to the success page after the server confirms the save.
        window.location.href = "bbsuc.html";

    } catch (error) {
        console.error('CRITICAL ERROR:', error);
        // This is a critical state: payment was taken but booking failed.
        // It's essential to inform the user and provide them with a reference.
        alert(`Your payment was successful, but we failed to save your booking. Please contact support immediately with Payment ID: ${bookingData.bookingId}`);
    }
}