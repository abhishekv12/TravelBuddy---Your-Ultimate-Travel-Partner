//my_filght.js
// --- GLOBAL STATE ---
let allFlights = []; // This will store the original, unfiltered list of flights.
const activeFilters = {
    departureTime: [], // Stores selected time ranges, e.g., ["6-12", "12-18"]
    airlines: []       // Stores selected airline names, e.g., ["IndiGo"]
};
const flightResultsContainer = document.getElementById("flight-results");

// --- UTILITY FUNCTIONS ---
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

function extractCity(locationStr) {
    return locationStr ? locationStr.split(',')[0].trim() : '';
}

// --- ✅ CORRECTED FUNCTION TO UPDATE THE HEADER ---
function updateResultsHeader() {
    const fromRaw = getQueryParam("from");
    const toRaw = getQueryParam("to");
    const dateStr = getQueryParam("Date");

    const fromCity = extractCity(fromRaw);
    const toCity = extractCity(toRaw);

    const headerTitle = document.querySelector('.results-header h1');
    const headerDate = document.querySelector('.results-header p');

    // Update the flight route title
    if (fromCity && toCity) {
        headerTitle.textContent = `Flights from ${fromCity} to ${toCity}`;
        const departureCitySpan = document.getElementById('departure-city');
        if (departureCitySpan) {
            departureCitySpan.textContent = fromCity;
        }
    } else {
        headerTitle.textContent = 'Available Flights';
    }

    // Format and update the date
    if (dateStr) {
        // Create a new Date object. Replacing hyphens with slashes is more reliable across browsers.
        const dateObj = new Date(dateStr.replace(/-/g, '/'));

        // *** THIS IS THE FIX ***
        // Check if the created date is valid before trying to format it.
        if (!isNaN(dateObj.getTime())) {
            const options = {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                weekday: 'long'
            };
            const formattedDate = dateObj.toLocaleDateString('en-GB', options);
            headerDate.innerHTML = `<strong>Date:</strong> ${formattedDate}`;
        } else {
            // If the date is still invalid for some reason, show a fallback message.
            headerDate.innerHTML = `<strong>Date:</strong> Not specified`;
            console.error("Could not parse date from URL:", dateStr);
        }
    }
}

// --- RENDERING LOGIC ---
// In flightbooking.js

function renderFlights(flights) {
    flightResultsContainer.innerHTML = ''; // Clear previous content

    if (flights.length > 0) {
        flights.forEach(flight => {
            const card = document.createElement("div");
            card.className = "card";
            // The innerHTML for the card remains the same as your original code
            card.innerHTML = `
                <div class="level1">
                    <div class="lgandname">
                        <img class="companylogo" src="${flight.logo}" alt="${flight.airline} logo">
                        <div class="cnameandfno">
                            <span class="companyname">${flight.airline}</span>
                            <span class="flightno">${flight.flightNo}</span>
                        </div>
                    </div>
                    <div class="journey-details">
                        <div class="Deptloc">
                            <span class="deptime">${flight.departure}</span>
                            <span>${flight.from}</span>
                        </div>
                        <div class="totaltime">
                            <span>${flight.duration}</span>
                            <div id="bord"></div>
                            <span>Non-Stop</span>
                        </div>
                        <div class="arrtloc">
                            <span class="deptime">${flight.arrival}</span>
                            <span>${flight.to}</span>
                        </div>
                    </div>
                    <div class="fare-details">
                        <div>
                            <span class="price">₹ ${flight.price.toLocaleString('en-IN')}</span>
                            <span>Per Adult</span>
                        </div>
                        <button class="booknow-btn">Book Now</button>
                    </div>
                </div>
                <div class="dis">
                    <span id="dot"></span>
                    <p>FLAT ₹442 OFF using code GIRUSH | Get Flat 10% OFF with select cards</p>
                </div>
            `;

            // ✅ MODIFIED: Event listener for the "Book Now" button
            card.querySelector('.booknow-btn').addEventListener('click', () => {
                const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));

                if (loggedInUser && loggedInUser.uid) {
                    // --- USER IS LOGGED IN ---
                    // Proceed with booking
                    localStorage.setItem("selectedFlight", JSON.stringify(flight));
                    const selectedDate = getQueryParam('Date');
                    window.location.href = `fpessanger.html?Date=${selectedDate}`;
                } else {
                    // --- USER IS NOT LOGGED IN ---
                    // Show the login modal and stop the booking process
                    alert("Please log in to book a flight.");
                    document.getElementById('login-modal-overlay').style.display = 'flex';
                }
            });

            flightResultsContainer.appendChild(card);
        });
    } else {
        // (Your existing code for 'No flights found' remains here)
        if (allFlights.length > 0) {
            flightResultsContainer.innerHTML = `<p class="no-flights-message">No flights match your current filters.</p>`;
        } else {
            flightResultsContainer.innerHTML = `<p class="no-flights-message">No flights found for this route.</p>`;
        }
    }
}

// --- FILTERING LOGIC ---
function applyFiltersAndRender() {
    let filteredFlights = [...allFlights];

    if (activeFilters.departureTime.length > 0) {
        filteredFlights = filteredFlights.filter(flight => {
            const departureHour = parseInt(flight.departure.split(':')[0]);
            return activeFilters.departureTime.some(range => {
                const [start, end] = range.split('-').map(Number);
                return departureHour >= start && departureHour < end;
            });
        });
    }

    if (activeFilters.airlines.length > 0) {
        filteredFlights = filteredFlights.filter(flight =>
            activeFilters.airlines.includes(flight.airline)
        );
    }

    renderFlights(filteredFlights);
}

// --- EVENT LISTENER SETUP ---
function setupFilterListeners() {
    document.querySelectorAll('.time-slots .slot').forEach(slot => {
        slot.addEventListener('click', () => {
            const range = slot.dataset.range;
            slot.classList.toggle('active');

            if (activeFilters.departureTime.includes(range)) {
                activeFilters.departureTime = activeFilters.departureTime.filter(r => r !== range);
            } else {
                activeFilters.departureTime.push(range);
            }
            applyFiltersAndRender();
        });
    });

    document.querySelectorAll('.airline-list input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            const airlineName = checkbox.value;
            if (checkbox.checked) {
                activeFilters.airlines.push(airlineName);
            } else {
                activeFilters.airlines = activeFilters.airlines.filter(a => a !== airlineName);
            }
            applyFiltersAndRender();
        });
    });

    document.getElementById('reset-filters-link').addEventListener('click', (e) => {
        e.preventDefault();
        activeFilters.departureTime = [];
        activeFilters.airlines = [];

        document.querySelectorAll('.time-slots .slot.active').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.airline-list input:checked').forEach(c => c.checked = false);

        applyFiltersAndRender();
    });
}

// --- INITIAL DATA FETCH ---
async function fetchFlights() {
    const fromRaw = getQueryParam("from");
    const toRaw = getQueryParam("to");
    const fromCity = extractCity(fromRaw);
    const toCity = extractCity(toRaw);

    flightResultsContainer.innerHTML = '<p class="loading-message">Loading flights...</p>';

    try {
        const apiUrl = `http://localhost:3000/api/flights/search?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}`;
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const flights = await response.json();
        allFlights = flights;
        applyFiltersAndRender();
    } catch (error) {
        console.error("Error fetching flights:", error);
        flightResultsContainer.innerHTML = `<p class="error-message">Failed to load flights. Please try again.</p>`;
    }
}

// --- PAGE INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    updateResultsHeader();
    fetchFlights();
    setupFilterListeners();
});