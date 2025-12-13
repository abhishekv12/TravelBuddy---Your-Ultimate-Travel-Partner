document.addEventListener('DOMContentLoaded', () => {
    // --- Get All Elements ---
    const hotelListingsContainer = document.getElementById('hotel-listings-container');
    const propertiesCountEl = document.getElementById('properties-count');
    
    // Header Display Elements
    const headerLocationDisplay = document.getElementById('header-location-display');
    const headerCheckinDisplay = document.getElementById('header-checkin-display');
    const headerCheckoutDisplay = document.getElementById('header-checkout-display');
    const headerGuestsDisplay = document.getElementById('header-guests-display');
    const displayElements = [headerLocationDisplay, headerCheckinDisplay, headerCheckoutDisplay, headerGuestsDisplay];

    // Header Input Elements
    const headerLocationInput = document.getElementById('header-location-input');
    const headerCheckinInput = document.getElementById('header-checkin-input');
    const headerCheckoutInput = document.getElementById('header-checkout-input');
    const headerGuestsSelect = document.getElementById('header-guests-select');
    const inputElements = [headerLocationInput, headerCheckinInput, headerCheckoutInput, headerGuestsSelect];

    const modifySearchBtn = document.getElementById('modify-search-btn');
    const headerSuggestionsBox = document.getElementById('header-suggestions-box');

    // --- City Data ---
    const cities = [
        'Mumbai, India', 'Delhi, India', 'Bangalore, India', 'Goa, India',
        'Chennai, India', 'Jaipur, India', 'Agra, India', 'Kolkata, India',
        'Pune, India', 'Hyderabad, India', 'Shimla, India', 'Manali, India'
    ];
    
    // --- Helper Functions ---
    const getQueryParam = (param) => new URLSearchParams(window.location.search).get(param);

    const formatDateForDisplay = (dateString) => {
        if (!dateString) return 'Not Set';
        const options = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
        const date = new Date(dateString.replace(/-/g, '/'));
        return date.toLocaleDateString('en-GB', options);
    };
    
    // --- Header Search Logic ---
    function populateSearchHeader() {
        const urlParams = new URLSearchParams(window.location.search);
        const location = urlParams.get('location') || 'Mumbai';
        const checkin = urlParams.get('checkin');
        const checkout = urlParams.get('checkout');
        const guests = urlParams.get('guests') || '1 Room, 2 Adults';

        headerLocationDisplay.textContent = location;
        headerCheckinDisplay.textContent = formatDateForDisplay(checkin);
        headerCheckoutDisplay.textContent = formatDateForDisplay(checkout);
        headerGuestsDisplay.textContent = guests;

        headerLocationInput.value = location;
        headerCheckinInput.value = checkin;
        headerCheckoutInput.value = checkout;
        headerGuestsSelect.value = guests;
    }

    function toggleSearchMode(event) {
        const btn = event.target;
        if (btn.textContent === 'MODIFY') {
            displayElements.forEach(el => el.classList.add('hidden'));
            inputElements.forEach(el => el.classList.remove('hidden'));
            btn.textContent = 'SEARCH';
            btn.style.backgroundColor = 'var(--orange-color)';
        } else {
            const params = new URLSearchParams();
            params.set('location', headerLocationInput.value);
            params.set('checkin', headerCheckinInput.value);
            params.set('checkout', headerCheckoutInput.value);
            params.set('guests', headerGuestsSelect.value);
            window.location.search = params.toString(); // Refreshes the current list page
        }
    }
    
    function displaySuggestions(suggestionList) {
        headerSuggestionsBox.innerHTML = '';
        if (suggestionList.length > 0) {
            suggestionList.forEach(city => {
                const item = document.createElement('div');
                item.className = 'suggestion-item';
                item.textContent = city;
                item.addEventListener('click', () => {
                    headerLocationInput.value = city;
                    headerSuggestionsBox.classList.add('hidden');
                });
                headerSuggestionsBox.appendChild(item);
            });
            headerSuggestionsBox.classList.remove('hidden');
        } else {
            headerSuggestionsBox.classList.add('hidden');
        }
    }

    // --- Hotel List Fetching & Rendering Logic ---
    async function fetchAndRenderHotels() {
        const location = getQueryParam('location');
        if (!location) {
            hotelListingsContainer.innerHTML = '<p class="loading-text">No location specified. Please start a search.</p>';
            propertiesCountEl.textContent = '0 Properties Found';
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/hotels?location=${encodeURIComponent(location)}`);
            if (!response.ok) throw new Error('Network response was not ok');
            
            const hotels = await response.json();
            hotelListingsContainer.innerHTML = '';

            if (hotels.length === 0) {
                hotelListingsContainer.innerHTML = `<p class="loading-text">No properties found in ${location}.</p>`;
                propertiesCountEl.textContent = '0 Properties Found';
            } else {
                propertiesCountEl.textContent = `${hotels.length} Properties in ${location}`;
                hotels.forEach(hotel => {
                    const hotelCard = createHotelCard(hotel);
                    hotelListingsContainer.appendChild(hotelCard);
                });
            }
        } catch (error) {
            console.error('Error fetching hotels:', error);
            hotelListingsContainer.innerHTML = '<p class="loading-text">Failed to load hotels. Please try again later.</p>';
        }
    }

    function createHotelCard(hotel) {
        const card = document.createElement('div');
        card.className = 'hotel-card';
        const lowestPrice = Math.min(...hotel.rooms.map(room => room.price));
        const originalPrice = hotel.rooms.find(room => room.price === lowestPrice)?.originalPrice || lowestPrice * 1.2;

        card.innerHTML = `
            <div class="hotel-image-gallery">
                <img src="${hotel.images[0] || 'img/placeholder.png'}" alt="${hotel.name}" class="main-image">
            </div>
            <div class="hotel-details">
                <h3 class="hotel-name">${hotel.name}</h3>
                <p class="hotel-location">${hotel.address}</p>
                <div class="amenities-list">
                    <span><i class="fa-solid fa-wifi"></i> WiFi</span>
                    <span><i class="fa-solid fa-square-parking"></i> Parking</span>
                </div>
            </div>
            <div class="booking-info">
                <div class="rating-box">${hotel.rating.toFixed(1)} <span>(${hotel.reviews} Ratings)</span></div>
                <div class="price-section">
                    <span class="original-price">₹${Math.floor(originalPrice).toLocaleString('en-IN')}</span>
                    <h2 class="current-price">₹${lowestPrice.toLocaleString('en-IN')}</h2>
                    <p class="price-note">Per Night</p>
                </div>
                <button class="view-rooms-btn" data-hotel-id="${hotel._id}">View Rooms</button>
            </div>`;

        // --- THE FIX IS APPLIED HERE ---
        card.querySelector('.view-rooms-btn').addEventListener('click', (e) => {
            const hotelId = e.target.getAttribute('data-hotel-id');
            const currentParams = new URLSearchParams(window.location.search);
            const nextParams = new URLSearchParams();
            nextParams.set('id', hotelId);
            
            // Carry forward all existing search parameters
            for (const [key, value] of currentParams.entries()) {
                nextParams.set(key, value);
            }
            
            window.location.href = `hoteldetails.html?${nextParams.toString()}`;
        });
        return card;
    }

    // --- Event Listeners ---
    if(modifySearchBtn) {
        modifySearchBtn.addEventListener('click', toggleSearchMode);
    }
    
    if(headerLocationInput) {
        headerLocationInput.addEventListener('keyup', () => displaySuggestions(cities.filter(c => c.toLowerCase().includes(headerLocationInput.value.toLowerCase()))));
        headerLocationInput.addEventListener('focus', () => displaySuggestions(cities));
    }
    
    document.addEventListener('click', (e) => {
        if (headerSuggestionsBox && headerLocationInput && !headerLocationInput.contains(e.target) && !headerSuggestionsBox.contains(e.target)) {
            headerSuggestionsBox.classList.add('hidden');
        }
    });

    // --- Initial Script Execution ---
    if (headerLocationDisplay) {
        populateSearchHeader();
    }
    fetchAndRenderHotels();
});