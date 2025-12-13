//buspassenger
document.addEventListener("DOMContentLoaded", function () {
    // --- MOCK DATA (In a real app, this would come from a server based on the busId) ---
    const boardingPoints = ["09:00 PM - Dadar (E)", "09:45 PM - Chembur", "10:30 PM - Vashi"];
    const droppingPoints = ["05:30 AM - Wakad", "06:15 AM - Hinjewadi", "07:00 AM - Swargate"];
    const bookedSeats = ["L2", "L5", "U1", "U6", "U7"];

    // --- GET ELEMENTS ---
    const params = new URLSearchParams(window.location.search);
    const pricePerSeat = parseInt(params.get('price')) || 1000;
    const summaryBoardingEl = document.getElementById('summary-boarding');
    const summaryDroppingEl = document.getElementById('summary-dropping');
    const summarySeatsEl = document.getElementById('summary-seats');
    const summaryTotalAmountEl = document.getElementById('summary-total-amount');
    const proceedBtn = document.getElementById('proceed-btn');
    const boardingSelect = document.getElementById('boarding-point');
    const droppingSelect = document.getElementById('dropping-point');

    let selectedSeats = [];
    let selectedBoarding = '';
    let selectedDropping = '';

    // --- POPULATE PAGE WITH DATA FROM URL ---
    document.getElementById('bus-operator').textContent = `${params.get('operator')} (${params.get('busType')})`;
    document.getElementById('trip-details').textContent = `From ${params.get('from').split(',')[0]} to ${params.get('to').split(',')[0]} on ${new Date(params.get('date')).toDateString()}`;

    // Populate dropdowns
    boardingSelect.innerHTML = '<option value="">Select a boarding point</option>' + boardingPoints.map(p => `<option value="${p}">${p}</option>`).join('');
    droppingSelect.innerHTML = '<option value="">Select a dropping point</option>' + droppingPoints.map(p => `<option value="${p}">${p}</option>`).join('');

    // --- FUNCTIONS ---
    function checkProceedButton() {
        if (selectedSeats.length > 0 && selectedBoarding && selectedDropping) {
            proceedBtn.disabled = false;
        } else {
            proceedBtn.disabled = true;
        }
    }

    function updateSummary() {
        summaryBoardingEl.textContent = selectedBoarding || "Please Select";
        summaryDroppingEl.textContent = selectedDropping || "Please Select";
        summarySeatsEl.textContent = selectedSeats.length > 0 ? selectedSeats.join(', ') : "None";
        summaryTotalAmountEl.textContent = (selectedSeats.length * pricePerSeat).toLocaleString('en-IN');
        checkProceedButton();
    }

    function generateSeats(deckElement, deckPrefix) {
        for (let i = 1; i <= 9; i++) {
            const seatNumber = `${deckPrefix}${i}`;
            const seat = document.createElement('div');
            seat.className = 'seat';
            seat.dataset.seat = seatNumber;
            seat.textContent = seatNumber;
            if (bookedSeats.includes(seatNumber)) {
                seat.classList.add('booked');
            } else {
                seat.classList.add('available');
            }
            deckElement.appendChild(seat);
            if (i % 3 === 2) {
                deckElement.innerHTML += '<div class="seat gap"></div><div class="seat gap"></div>';
            }
        }
    }

    // --- EVENT LISTENERS ---
    document.querySelector('.bus-layout').addEventListener('click', (e) => {
        if (e.target.classList.contains('available') || e.target.classList.contains('selected')) {
            const seatNumber = e.target.dataset.seat;
            e.target.classList.toggle('selected');
            if (e.target.classList.contains('selected')) {
                selectedSeats.push(seatNumber);
            } else {
                selectedSeats = selectedSeats.filter(s => s !== seatNumber);
            }
            selectedSeats.sort();
            updateSummary();
        }
    });

    boardingSelect.addEventListener('change', (e) => {
        selectedBoarding = e.target.value;
        updateSummary();
    });

    droppingSelect.addEventListener('change', (e) => {
        selectedDropping = e.target.value;
        updateSummary();
    });

    proceedBtn.addEventListener('click', () => {
        // Redirect to the payment/passenger info page, passing all collected data
        const busId = params.get('busId'); // 👈 Make sure busId is in the URL of this page

        const finalParams = new URLSearchParams({
            ...Object.fromEntries(params),
            busId: busId, // ✅ ADD THE BUS ID HERE
            seats: selectedSeats.join(','),
            boarding: selectedBoarding,
            dropping: selectedDropping,
            amount: selectedSeats.length * pricePerSeat
        });
        window.location.href = `bpinfo.html?${finalParams.toString()}`;
    });

    // --- INITIALIZE ---
    generateSeats(document.getElementById('lower-deck'), 'L');
    generateSeats(document.getElementById('upper-deck'), 'U');
    updateSummary();
});