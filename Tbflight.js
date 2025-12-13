// Data for airport stations
const stations = [
    { city: "Mumbai", country: "India", name: "Chhatrapati Shivaji International Airport", code: "BOM" },
    { city: "Delhi", country: "India", name: "Indira Gandhi International Airport", code: "DEL" },
    { city: "Bengaluru", country: "India", name: "Kempegowda International Airport", code: "BLR" },
    { city: "Varanasi", country: "India", name: "Lal Bahadur Shastri International Airport", code: "VNS"},
    { city: "Hyderabad", country: "India", name: "Rajiv Gandhi International Airport", code: "HYD" },
    { city: "Chennai", country: "India", name: "Chennai International Airport", code: "MAA" },
    { city: "Kolkata", country: "India", name: "Netaji Subhas Chandra Bose International Airport", code: "CCU" },
    { city: "Ahmedabad", country: "India", name: "Sardar Vallabhbhai Patel International Airport", code: "AMD" },
    { city: "Goa", country: "India", name: "Goa International Airport (Dabolim)", code: "GOI" },
    { city: "Lucknow", country: "India", name: "Chaudhary Charan Singh International Airport", code: "LKO" },
    { city: "Jaipur", country: "India", name: "Jaipur International Airport", code: "JAI" },
];

function suggestStations(type) {
    const input = document.getElementById(`${type}-station`);
    const suggestionsList = document.getElementById(`${type}-suggestions`);
    const airportNameDisplay = document.getElementById(`${type}-airport-name`);

    // ✅ NEW: Keep track of the full selected value for form submission
    const hiddenInput = document.getElementById(`${type}-station-value`);

    const inputValue = input.value.trim().toLowerCase();
    suggestionsList.innerHTML = ''; 
    
    if (!inputValue) {
        airportNameDisplay.innerText = '';
        hiddenInput.value = ''; // Clear hidden value
        suggestionsList.style.display = 'none';
        return;
    }

    const filteredStations = stations.filter(station =>
        station.city.toLowerCase().includes(inputValue) ||
        station.name.toLowerCase().includes(inputValue) ||
        station.code.toLowerCase().includes(inputValue)
    );

    if (filteredStations.length === 0) {
        suggestionsList.style.display = 'none';
        return;
    }

    filteredStations.forEach(station => {
        const li = document.createElement('li');
        
        li.innerHTML = `
            <div class="suggestion-item">
                <span class="city-code">${station.city} (${station.code})</span>
                <span class="airport-name">${station.name}</span>
            </div>
        `;

        // ✅ UPDATED: This is the key change for the new display style
        li.onclick = function () {
            // 1. Set the VISIBLE input to just the city name
            input.value = station.city;
            
            // 2. Set the display area to the code and full name
            airportNameDisplay.innerText = `${station.code}, ${station.name}`;
            
            // 3. Set the HIDDEN input's value for form submission
            hiddenInput.value = `${station.city}, ${station.country} (${station.code})`;

            // 4. Hide the suggestions list
            suggestionsList.style.display = 'none';
        };
        suggestionsList.appendChild(li);
    });

    suggestionsList.style.display = 'block';
}

// Redirect function to use the hidden value
function redirectToflightbooking() {
    const from = document.getElementById("from-station-value").value;
    const to = document.getElementById("to-station-value").value;
    const date = document.getElementById("date-input").value;

    if (from && to && date) {
        const queryString = `flightbooking.html?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&Date=${encodeURIComponent(date)}`;
        window.location.href = queryString;
    } else {
        alert("Please fill all fields before searching.");
    }
}

// --- Logic for the Swap Button ---

// 1. Find the swap button on the page
const swapBtn = document.querySelector(".swap-btn");

// 2. Add a 'click' event listener to it
swapBtn.addEventListener("click", () => {
    // 3. Get all the 'from' and 'to' input and display elements
    const fromInput = document.getElementById("from-station");
    const toInput = document.getElementById("to-station");

    const fromHiddenInput = document.getElementById("from-station-value");
    const toHiddenInput = document.getElementById("to-station-value");

    const fromAirportDisplay = document.getElementById("from-airport-name");
    const toAirportDisplay = document.getElementById("to-airport-name");

    // 4. Store the 'from' field values in temporary variables
    const tempVisibleValue = fromInput.value;
    const tempHiddenValue = fromHiddenInput.value;
    const tempDisplayValue = fromAirportDisplay.innerText;

    // 5. Set the 'from' fields to the 'to' field values
    fromInput.value = toInput.value;
    fromHiddenInput.value = toHiddenInput.value;
    fromAirportDisplay.innerText = toAirportDisplay.innerText;

    // 6. Set the 'to' fields to the stored temporary values
    toInput.value = tempVisibleValue;
    toHiddenInput.value = tempHiddenValue;
    toAirportDisplay.innerText = tempDisplayValue;
});