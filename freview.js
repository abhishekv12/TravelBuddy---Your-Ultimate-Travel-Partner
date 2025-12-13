// freview.js (fixed)
document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Retrieve Data from Local Storage ---
    const flight = JSON.parse(localStorage.getItem('selectedFlight'));
    const selectedSeat = localStorage.getItem('selectedSeat');
    const selectedSeatPrice = parseInt(localStorage.getItem('selectedSeatPrice')) || 0;
    const selectedMeal = localStorage.getItem('selectedMeal');
    const selectedMealPrice = parseInt(localStorage.getItem('selectedMealPrice')) || 0;
    const finalTotal = parseInt(localStorage.getItem('finalTotal')) || 0;

    // --- 2. Check if essential flight data exists ---
    if (!flight) {
        alert("No flight data found. Redirecting to home page.");
        window.location.href = "Tbflight.html";
        return;
    }

    // --- 3. Populate Flight Itinerary ---
    document.getElementById('reviewAirlineLogo').src = flight.logo || '';
    document.getElementById('reviewAirline').textContent = flight.airline || '';
    document.getElementById('reviewFlightNo').textContent = flight.flightNo || '';
    document.getElementById('reviewDepTime').textContent = flight.departure || '';
    document.getElementById('reviewDepCity').textContent = flight.from || '';
    document.getElementById('reviewDepAirport').textContent = flight.fromAirport || '';
    document.getElementById('reviewDuration').textContent = flight.duration || '';
    document.getElementById('reviewArrTime').textContent = flight.arrival || '';
    document.getElementById('reviewArrCity').textContent = flight.to || '';
    document.getElementById('reviewArrAirport').textContent = flight.toAirport || '';

    // Format the date for display
    const date = new Date(localStorage.getItem('selectedDate'));
    document.getElementById('reviewDate').textContent = isNaN(date) ? '' :
        date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    // --- 4. Populate Traveller Information ---
    const firstName = localStorage.getItem("firstName");
    const lastName = localStorage.getItem("lastName");
    const email = localStorage.getItem("email");
    const mobile = localStorage.getItem("mobile");

    if (firstName && lastName) {
        document.getElementById("travellerName").textContent = `${firstName} ${lastName}`;
    }
    if (email) {
        document.getElementById("travellerEmail").textContent = email;
    }
    if (mobile) {
        document.getElementById("travellerMobile").textContent = mobile;
    }

    // --- 5. Populate Add-ons (Seat & Meal) ---
    if (selectedSeat) {
        document.getElementById('selectedSeat').textContent = `${selectedSeat} (+₹${selectedSeatPrice})`;
    }
    if (selectedMeal) {
        document.getElementById('selectedMeal').textContent = `${selectedMeal} (+₹${selectedMealPrice})`;
    }

    // --- 6. Populate Fare Summary ---
    const basePrice = parseInt((flight.price || '').toString().replace(/[^0-9]/g, ''), 10) || 0;
    const taxes = Math.floor(basePrice * 0.10);

    document.getElementById('summaryBaseFare').textContent = `₹ ${basePrice.toLocaleString()}`;
    document.getElementById('summaryTaxes').textContent = `₹ ${taxes.toLocaleString()}`;

    if (selectedSeatPrice > 0) {
        const seatRow = document.getElementById('summarySeatPriceRow');
        seatRow.classList.remove('hidden');
        document.getElementById('summarySeatPrice').textContent = `₹ ${selectedSeatPrice.toLocaleString()}`;
    }

    if (selectedMealPrice > 0) {
        const mealRow = document.getElementById('summaryMealPriceRow');
        mealRow.classList.remove('hidden');
        document.getElementById('summaryMealPrice').textContent = `₹ ${selectedMealPrice.toLocaleString()}`;
    }

    document.getElementById('summaryTotalFare').textContent = `₹ ${finalTotal.toLocaleString()}`;

    // --- 7. Payment Button Functionality (ONLY ONE handler) ---
    const paymentBtn = document.getElementById('paymentBtn');
    paymentBtn.addEventListener('click', () => {
        const amount = parseInt(localStorage.getItem('finalTotal')) || 0;
        if (amount <= 0) {
            alert('Invalid amount. Please re-check booking details.');
            return;
        }

        const fname = localStorage.getItem('firstName') || '';
        const lname = localStorage.getItem('lastName') || '';
        const email = localStorage.getItem('email') || '';
        const mobile = localStorage.getItem('mobile') || '';

        const options = {
            key: "rzp_test_RCMDkuJurvx3T6",
            amount: amount * 100,
            currency: "INR",
            name: "TravelBuddy",
            description: "Flight Booking Payment",
            image: "img/Adobe_Express_Photo_project-1-removebg-preview.png",
            handler: function (response) {
                // save payment id and redirect — do not clear other booking data here
                localStorage.setItem("paymentId", response.razorpay_payment_id);
                window.location.href = "flightticket.html";
            },
            prefill: {
                name: `${fname} ${lname}`,
                email: email,
                contact: mobile
            },
            theme: { color: "#3399cc" }
        };

        const rzp1 = new Razorpay(options);
        rzp1.open();
    });
});
