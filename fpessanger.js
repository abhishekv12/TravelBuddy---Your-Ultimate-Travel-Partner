document.addEventListener("DOMContentLoaded", () => {
    // --- 1. INITIAL DATA SETUP & VALIDATION ---
    const flight = JSON.parse(localStorage.getItem("selectedFlight"));
    if (!flight) {
        alert("No flight selected. Redirecting back to search...");
        window.location.href = "flightsearch.html";
        return;
    }
    const urlParams = new URLSearchParams(window.location.search);
    const selectedDate = urlParams.get("Date");
    localStorage.setItem('selectedDate', selectedDate);

    // --- 2. GET ALL PAGE ELEMENTS ---
    const baseFareElement = document.getElementById("baseFare");
    const taxFareElement = document.getElementById("taxFare");
    const seatPriceElement = document.getElementById("seatPrice");
    const mealPriceElement = document.getElementById("mealPrice");
    const totalFareElement = document.getElementById("totalFare");
    const seatPriceRow = document.getElementById("seatPriceRow");
    const mealPriceRow = document.getElementById("mealPriceRow");
    const continueBtn = document.getElementById("continueBtn");
    const continueBtn2 = document.querySelector(".conti2");
    const travellerFormSection = document.querySelector(".box5");
    const seatSection = document.getElementById("seatSection");
    const editTravellerBtn = document.querySelector(".Td .edit");
    const seatTab = document.querySelector('.set');
    const mealTab = document.querySelector('.mels');
    const seatContent = document.querySelector('.seatsel');
    const mealContent = document.querySelector('.mealselc');
    const seatTooltip = document.getElementById('seatTooltip');

    // --- 3. INITIAL UI POPULATION ---
    document.getElementById("fromCity").textContent = flight.from;
    document.getElementById("toCity").textContent = flight.to;
    document.getElementById("fromCity-top").textContent = flight.from;
    document.getElementById("toCity-top").textContent = flight.to;
    document.getElementById("duration").textContent = flight.duration;
    document.getElementById("stops").textContent = "Non Stop -";
    document.getElementById("airlineLogo").src = flight.logo;
    document.getElementById("pname").textContent = flight.airline;
    document.getElementById("flightNo").textContent = flight.flightNo;
    document.getElementById("classType").textContent = flight.classType || "Economy";
    document.getElementById("depTime").textContent = flight.departure;
    document.getElementById("depCity").innerHTML = `<span class="ff">${flight.from}</span> - ${flight.fromAirport}`;
    document.getElementById("arrTime").textContent = flight.arrival;
    document.getElementById("arrCity").innerHTML = `<span class="ff">${flight.to}</span> - ${flight.toAirport}`;
    const dateObj = new Date(selectedDate);
    document.getElementById("day").textContent = dateObj.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

    markBookedSeats();
    autoFillTravellerDetails();

    function autoFillTravellerDetails() {
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (loggedInUser) {
            console.log("Auto-filling email for logged-in user.");
            const emailInput = document.getElementById('email');
            if (emailInput) emailInput.value = loggedInUser.email || '';
        }
    }

    // --- 4. FARE & TAB HELPER FUNCTIONS ---
    let basePrice = parseInt((flight.price || '0').toString().replace(/[^0-9]/g, ''), 10);
    let taxes = Math.floor(basePrice * 0.10);
    let selectedSeatPrice = 0;
    let selectedMealPrice = 0;

    function updateTotalFare() {
        const total = basePrice + taxes + selectedSeatPrice + selectedMealPrice;
        baseFareElement.textContent = `₹ ${basePrice.toLocaleString()}`;
        taxFareElement.textContent = `₹ ${taxes.toLocaleString()}`;
        seatPriceRow.style.display = selectedSeatPrice > 0 ? "flex" : "none";
        seatPriceElement.textContent = `₹ ${selectedSeatPrice.toLocaleString()}`;
        mealPriceRow.style.display = selectedMealPrice > 0 ? "flex" : "none";
        mealPriceElement.textContent = `₹ ${selectedMealPrice.toLocaleString()}`;
        totalFareElement.textContent = `₹ ${total.toLocaleString()}`;
        localStorage.setItem("finalTotal", total);
    }

    function setActiveTab(isSeatActive) {
        seatContent.style.display = isSeatActive ? 'flex' : 'none';
        mealContent.style.display = isSeatActive ? 'none' : 'block';
        seatTab.classList.toggle('tab-active', isSeatActive);
        mealTab.classList.toggle('tab-active', !isSeatActive);
    }

    function markBookedSeats() {
        if (!flight || !selectedDate) return;

        // This part is the same: get the unique key and the list of booked seats
        const flightId = `${flight.flightNo}_${flight.from}_${flight.to}_${selectedDate}`;
        const bookedSeatsForFlight = JSON.parse(localStorage.getItem(flightId)) || [];

        // ✅ FIX: Iterate over ALL potential seat elements
        document.querySelectorAll(".r2, .r3, #pur").forEach(seat => {
            const seatId = getSeatId(seat); // Uses your existing helper to get "1A", "1B", etc.
            if (!seatId) return;

            // Check if this specific seat is in the booked list
            if (bookedSeatsForFlight.includes(seatId)) {
                // If it IS booked, apply the booked style
                seat.id = "not";
                seat.innerHTML = `<img src="svgs/cancel.svg" alt="Booked">`;
            } else {
                // If it is NOT booked, ensure it is in the available state
                seat.id = ""; // Remove the 'not' id
                seat.innerHTML = ""; // Remove the 'X' svg
            }
        });
    }
    function getSeatId(seatElement) {
        const rowElement = seatElement.closest('.row');
        if (!rowElement) return null;

        const rowNumber = rowElement.querySelector('.r1:first-child').textContent;
        const seatIndex = Array.from(rowElement.children).indexOf(seatElement);

        const headerRow = seatElement.closest('.white')?.querySelector('.row:nth-child(3)');
        if (!headerRow || !headerRow.children[seatIndex]) return null;

        const seatLetter = headerRow.children[seatIndex].textContent.trim();
        if (!rowNumber || !seatLetter) return null;

        return `${rowNumber}${seatLetter}`;
    }
    function saveBookedSeat() {
        const selectedSeat = localStorage.getItem("selectedSeat");
        if (selectedSeat) {
            const flight = JSON.parse(localStorage.getItem("selectedFlight"));
            const selectedDate = localStorage.getItem('selectedDate');
            const flightId = `${flight.flightNo}_${flight.from}_${flight.to}_${selectedDate}`;
            let bookedSeatsForFlight = JSON.parse(localStorage.getItem(flightId)) || [];
            if (!bookedSeatsForFlight.includes(selectedSeat)) {
                bookedSeatsForFlight.push(selectedSeat);
                localStorage.setItem(flightId, JSON.stringify(bookedSeatsForFlight));
                console.log(`Seat ${selectedSeat} has been saved as booked for flight ${flightId}.`);
            }
        }
    }

    updateTotalFare();

    // --- 5. EVENT LISTENERS ---
    continueBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const firstName = document.getElementById("first").value.trim();
        const lastName = document.getElementById("lastn").value.trim();
        const email = document.getElementById("email").value.trim();
        const mobile = document.getElementById("mobile").value.trim();
        if (!firstName || !lastName || !email || !mobile) {
            alert("Please fill all traveller details.");
            return;
        }
        localStorage.setItem("firstName", firstName);
        localStorage.setItem("lastName", lastName);
        localStorage.setItem("email", email);
        localStorage.setItem("mobile", mobile);
        travellerFormSection.style.display = "none";
        continueBtn.style.display = "none";
        seatSection.style.display = "block";
        continueBtn2.parentElement.style.display = "block";
        seatSection.scrollIntoView({ behavior: 'smooth' });
    });

    editTravellerBtn.addEventListener('click', () => {
        travellerFormSection.style.display = 'block';
        seatSection.style.display = 'none';
        continueBtn.style.display = 'block';
        continueBtn2.parentElement.style.display = 'none';
    });

    const seatPrices = { r2: 350, r3: 650, pur: 0 };
    document.querySelectorAll(".r2, .r3, #pur").forEach(seat => {
        seat.addEventListener("mouseenter", (e) => {
            if (seat.id === "not") {
                seatTooltip.innerHTML = `<span style="color:red;">Booked</span>`;
            } else {
                const seatClass = [...seat.classList].find(c => seatPrices.hasOwnProperty(c));
                const price = seatPrices[seatClass];
                seatTooltip.innerHTML = `Seat | <b>₹${price}</b>`;
            }
            seatTooltip.style.display = "block";
        });
        seat.addEventListener("mousemove", (e) => {
            seatTooltip.style.left = `${e.pageX + 15}px`;
            seatTooltip.style.top = `${e.pageY - 30}px`;
        });
        seat.addEventListener("mouseleave", () => {
            seatTooltip.style.display = "none";
        });
        seat.addEventListener("click", () => {
            if (seat.id === "not") return;
            const previouslySelected = document.querySelector(".seat-selected");
            if (previouslySelected) previouslySelected.classList.remove("seat-selected");
            seat.classList.add("seat-selected");
            const seatClass = [...seat.classList].find(c => seatPrices.hasOwnProperty(c));
            selectedSeatPrice = seatPrices[seatClass] || 0;
            const rowNumber = seat.closest('.row').querySelector('.r1:first-child').textContent;
            const seatLetter = seat.closest('.white').querySelector('.row:nth-child(3)').children[Array.from(seat.parentElement.children).indexOf(seat)].textContent;
            localStorage.setItem("selectedSeat", `${rowNumber}${seatLetter}`);
            localStorage.setItem("selectedSeatPrice", selectedSeatPrice);
            updateTotalFare();
        });
    });

    document.querySelectorAll(".meal-option").forEach(btn => {
        btn.addEventListener("click", () => {
            const isSelected = btn.classList.contains("meal-selected");
            document.querySelectorAll(".meal-option").forEach(b => {
                b.classList.remove("meal-selected");
                b.textContent = "ADD";
            });
            if (isSelected) {
                selectedMealPrice = 0;
                localStorage.removeItem("selectedMeal");
                localStorage.removeItem("selectedMealPrice");
            } else {
                btn.classList.add("meal-selected");
                btn.textContent = "REMOVE";
                selectedMealPrice = parseInt(btn.dataset.price, 10) || 0;
                const mealName = btn.closest('.sprice').querySelector('span').textContent;
                localStorage.setItem("selectedMeal", mealName);
                localStorage.setItem("selectedMealPrice", selectedMealPrice);
            }
            updateTotalFare();
        });
    });

    seatTab.addEventListener('click', () => setActiveTab(true));
    mealTab.addEventListener('click', () => setActiveTab(false));

    continueBtn2.addEventListener("click", () => {
        if (seatContent.style.display !== 'none') {
            setActiveTab(false);
            mealContent.scrollIntoView({ behavior: 'smooth' });
        } else {
            saveBookedSeat();
            window.location.href = "freview.html";
        }
    });
});