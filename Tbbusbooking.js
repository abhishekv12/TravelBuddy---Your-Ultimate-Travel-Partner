//Tbbusbooking.js
document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const routeTitleEl = document.getElementById('route-title');
    const travelDateEl = document.getElementById('travel-date');
    const busListingsContainer = document.getElementById('bus-listings-container');

    // --- State Variable ---
    // This will store the bus data fetched from our server.
    // We use 'let' because its value will be reassigned after the fetch.
    let allBuses = []; 

    // --- URL Parameters for Route Info ---
    const params = new URLSearchParams(window.location.search);
    const from = params.get('from') || 'Not specified';
    const to = params.get('to') || 'Not specified';
    const date = params.get('date');

    // Display route and date information from the URL
    routeTitleEl.textContent = `${from.split(',')[0]} → ${to.split(',')[0]}`;
    if (date) {
        const travelDate = new Date(date);
        travelDateEl.textContent = `On ${travelDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`;
    }

    /**
     * UPDATED: Fetches bus data from your backend API,
     * now sending the 'from' and 'to' locations to filter the results.
     */
    async function fetchBuses() {
        // Construct the URL with query parameters for filtering
        const apiUrl = new URL('http://localhost:3000/api/buses');
        if (from && from !== 'Not specified') {
            apiUrl.searchParams.append('from', from);
        }
        if (to && to !== 'Not specified') {
            apiUrl.searchParams.append('to', to);
        }

        try {
            // Fetch data from the constructed URL (e.g., /api/buses?from=CityA&to=CityB)
            const response = await fetch(apiUrl);
            // If the server responds with an error (e.g., 500), throw an error
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const buses = await response.json();
            return buses;
        } catch (error) {
            console.error("Could not fetch buses:", error);
            // Display a user-friendly error message on the page
            busListingsContainer.innerHTML = '<p class="placeholder error">Sorry, we could not load bus information. Please try again later.</p>';
            return []; // Return an empty array on error to prevent further issues
        }
    }

    /**
     * Renders an array of bus objects into HTML cards.
     * This function is mostly the same, but now uses 'busId' from the database.
     */
    function renderBuses(buses) {
        busListingsContainer.innerHTML = ''; // Clear previous listings or loading message
        if (buses.length === 0) {
            busListingsContainer.innerHTML = '<p class="placeholder">No buses found for this route or filters.</p>';
            return;
        }

        buses.forEach(bus => {
            const busCard = document.createElement('div');
            busCard.className = 'bus-card';
            // IMPORTANT: The button now uses `bus.busId` which comes from your MongoDB model.
            busCard.innerHTML = `
                <div class="operator-section">
                    <span class="operator-name">${bus.operator}</span>
                    <span class="bus-type">${bus.busType}</span>
                </div>
                <div class="departure-section">
                    <span class="time">${bus.departure}</span>
                    <span>Departure</span>
                </div>
                <div class="duration-section">
                    <span class="duration">${bus.duration}</span>
                </div>
                <div class="arrival-section">
                    <span class="time">${bus.arrival}</span>
                    <span>Arrival</span>
                </div>
                <div class="price-section">
                    <span class="rating">★ ${bus.rating}</span>
                    <span class="price">₹ ${bus.price}</span>
                    <span class="seats-available">${bus.seatsAvailable} seats left</span>
                </div>
                <button class="select-seats-btn" data-bus-id="${bus.busId}">Select Seats</button>
            `;
            busListingsContainer.appendChild(busCard);
        });
    }

    /**
     * Filters and sorts the buses based on user selections.
     * This now operates on the `allBuses` array fetched from the server.
     */
    function applyFiltersAndSort() {
        // Create a copy of the original data to avoid modifying it
        let filteredBuses = [...allBuses];

        // --- Filtering Logic (No changes needed here) ---
        const checkedBusTypes = document.querySelectorAll('input[name="busType"]:checked');
        if (checkedBusTypes.length > 0) {
            const selectedTypes = Array.from(checkedBusTypes).map(cb => cb.value);
            filteredBuses = filteredBuses.filter(bus => selectedTypes.some(type => bus.busType.includes(type)));
        }

        // --- Sorting Logic (No changes needed here) ---
        const sortBy = document.querySelector('input[name="sort"]:checked').value;
        switch (sortBy) {
            case 'price': filteredBuses.sort((a, b) => a.price - b.price); break;
            case 'departure': filteredBuses.sort((a, b) => a.departure.localeCompare(b.departure)); break;
            case 'duration': filteredBuses.sort((a, b) => a.duration.localeCompare(b.duration)); break;
            case 'rating': filteredBuses.sort((a, b) => b.rating - a.rating); break;
        }

        renderBuses(filteredBuses);
    }

    // --- EVENT LISTENERS ---

    // Listener for the "Select Seats" button clicks (uses event delegation)
    busListingsContainer.addEventListener('click', function(event) {
        if (event.target.classList.contains('select-seats-btn')) {
            const busId = event.target.getAttribute('data-bus-id');
            // Find the selected bus from our master `allBuses` array
            const selectedBus = allBuses.find(bus => bus.busId === busId);

            if (selectedBus) {
                // The rest of the logic to navigate to the next page is the same
                const queryString = new URLSearchParams({
                    from: from,
                    to: to,
                    date: date,
                    busId: selectedBus.busId, // Use busId from our data
                    operator: selectedBus.operator,
                    busType: selectedBus.busType,
                    price: selectedBus.price
                }).toString();

                window.location.href = `buspassenger.html?${queryString}`;
            }
        }
    });

    // Add listeners to all filter and sort controls
    const controls = document.querySelectorAll('.filters-sidebar input');
    controls.forEach(control => control.addEventListener('change', applyFiltersAndSort));


    /**
     * NEW: Main function to initialize the page.
     * It orchestrates the fetching and initial rendering of data.
     */
    async function initializePage() {
        // 1. Show a loading message to the user immediately.
        busListingsContainer.innerHTML = '<p class="placeholder">Searching for buses...</p>';

        // 2. Fetch the data from the server and store it in our state variable.
        allBuses = await fetchBuses();

        // 3. Apply default sorting and render the buses to the screen.
        applyFiltersAndSort();
    }

    // --- SCRIPT EXECUTION STARTS HERE ---
    initializePage();
});

