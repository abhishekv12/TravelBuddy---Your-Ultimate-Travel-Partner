// passenger.js

let singleTicketFare = 0;

function createPassengerRow(passengerNumber) {
    const newRow = document.createElement("div");
    newRow.className = "passenger-row";
    newRow.innerHTML = `
        <h3>Passenger ${passengerNumber}</h3>
        <button type="button" class="remove-btn">✕</button>
        <div class="passenger-inputs">
            <input class="name" type="text" placeholder="Full Name*" required>
            <input class="age" type="number" placeholder="Age*" min="1" max="120" required>
            <select class="gen" required><option value="">Gender*</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select>
            <select class="Berth"><option>No Berth Preference</option><option>Lower</option><option>Middle</option><option>Upper</option><option>Side Lower</option><option>Side Upper</option></select>
        </div>
    `;
    newRow.querySelector(".remove-btn").addEventListener("click", () => {
        newRow.remove();
        updatePassengerNumbers();
        updateTotalFare();
    });
    return newRow;
}

function updatePassengerNumbers() {
    document.querySelectorAll(".passenger-row").forEach((row, index) => {
        row.querySelector("h3").textContent = `Passenger ${index + 1}`;
    });
}

function updateTotalFare() {
    const passengerCount = document.querySelectorAll(".passenger-row").length;
    const newTotalFare = singleTicketFare * (passengerCount || 1); // Ensure it's at least for 1 passenger if fare is loaded
    document.getElementById("ticketFare").textContent = `₹ ${newTotalFare.toFixed(2)}`;
    document.getElementById("totalFare").textContent = `₹ ${newTotalFare.toFixed(2)}`;
}
function autoFillContactDetails() {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    if (loggedInUser && loggedInUser.email) {
        const emailInput = document.querySelector(".email");
        if (emailInput) {
            emailInput.value = loggedInUser.email;
        }
    }
}
window.addEventListener("DOMContentLoaded", () => {
    const summary = JSON.parse(localStorage.getItem("trainBookingDetails"));
    const passengerList = document.querySelector(".p-list");

    if (!summary) {
        document.body.innerHTML = "<h1>Error: No booking summary found. Please start again.</h1>";
        return;
    }

    document.getElementById("train-summary").innerHTML = `
        <div class="level1">
            <p class="trainname">${summary.trainName}</p>
        </div>
        <div class="level2">
            <p class="dept">${summary.from} (${summary.departureTime})</p>
            <div class="selected-class">
                <span class="cl">CLASS</span>
                <span class="s-class">${summary.classType}</span>
            </div>
            <p class="arri">${summary.to} (${summary.arrivalTime})</p>
        </div>
    `;

    if (summary.price !== undefined) {
        singleTicketFare = parseFloat(summary.price);
    }

    passengerList.innerHTML = '';
    const initialRow = createPassengerRow(1);
    passengerList.appendChild(initialRow);
    updateTotalFare();

    autoFillContactDetails();

    document.getElementById("addPassenger").addEventListener("click", () => {
        const currentPassengers = passengerList.querySelectorAll(".passenger-row").length;
        if (currentPassengers >= 6) {
            alert("You can add a maximum of 6 passengers.");
            return;
        }
        const newRow = createPassengerRow(currentPassengers + 1);
        passengerList.appendChild(newRow);
        updateTotalFare();
    });

    // passenger.js

    // (Keep all the code above this line the same)
    // ...

    // --- 5. "Continue to Payment" Button Logic ---
    document.getElementById("continueBtn").addEventListener("click", function () {
        const passengerRows = document.querySelectorAll(".passenger-row");
        const passengers = [];
        let isValid = true;

        // Validate passenger details
        passengerRows.forEach(row => {
            const nameInput = row.querySelector(".name");
            const ageInput = row.querySelector(".age");
            const genderSelect = row.querySelector(".gen");

            // Reset previous errors
            nameInput.classList.remove('input-error');
            ageInput.classList.remove('input-error');
            genderSelect.classList.remove('input-error');

            const name = nameInput.value.trim();
            const age = ageInput.value.trim();
            const gender = genderSelect.value;
            const berth = row.querySelector(".Berth").value;

            let rowIsValid = true;

            if (!name) {
                rowIsValid = false;
                nameInput.classList.add('input-error');
            }

            // ✅ UPDATED LOGIC HERE: Check if age is empty OR less than 1
            if (!age || parseInt(age) < 1) {
                rowIsValid = false;
                ageInput.classList.add('input-error');
            }

            if (!gender) {
                rowIsValid = false;
                genderSelect.classList.add('input-error');
            }

            if (rowIsValid) {
                passengers.push({ name, age: parseInt(age), gender, berth });
            } else {
                isValid = false; // If any row is invalid, the whole form is invalid
            }
        });

        // Validate contact details
        const mobileInput = document.querySelector(".no");
        const emailInput = document.querySelector(".email");
        mobileInput.classList.remove('input-error');
        emailInput.classList.remove('input-error');
        const mobile = mobileInput.value.trim();
        const email = emailInput.value.trim();

        if (!mobile || !/^\d{10}$/.test(mobile)) {
            isValid = false;
            mobileInput.classList.add('input-error');
        }
        if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
            isValid = false;
            emailInput.classList.add('input-error');
        }

        if (!isValid) {
            alert("Please fill in all required fields (*) correctly. Age cannot be zero.");
            return;
        }

        const trainSummary = JSON.parse(localStorage.getItem("trainBookingDetails"));
        const finalTotalFare = singleTicketFare * passengers.length;

        const reviewData = {
            ...trainSummary,
            passengers,
            contactDetails: { mobile, email },
            totalFare: finalTotalFare
        };

        localStorage.setItem("reviewData", JSON.stringify(reviewData));
        window.location.href = "review.html"; // Or your review/payment page
    });
})