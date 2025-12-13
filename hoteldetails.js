document.addEventListener('DOMContentLoaded', () => {

    // --- Get All Page Elements ---
    const hotelContent = document.getElementById('hotel-content');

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

    // --- Data for Suggestions ---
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
            window.location.href = `hotellist.html?${params.toString()}`;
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

    // --- Hotel Details Fetching & Rendering Logic ---
    const fetchHotelDetails = async () => {
        const hotelId = getQueryParam('id');
        if (!hotelId) {
            hotelContent.innerHTML = '<p class="loading-text">Hotel ID not found. Please go back and select a hotel.</p>';
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/hotels/${hotelId}`);
            if (!response.ok) {
                throw new Error('Hotel not found or server error.');
            }
            const hotel = await response.json();
            renderPage(hotel);
        } catch (error) {
            console.error('Failed to fetch hotel details:', error);
            hotelContent.innerHTML = `<p class="loading-text">${error.message}</p>`;
        }
    };

    const renderPage = (hotel) => {
        hotelContent.innerHTML = '';
        const stars = '★'.repeat(Math.floor(hotel.rating)) + '☆'.repeat(5 - Math.floor(hotel.rating));
        const roomCardsHTML = hotel.rooms.map(room => createRoomCard(room, hotel._id)).join('');

        hotelContent.innerHTML = `
            <div class="hotel-header">
                <h1 class="hotel-title">${hotel.name}</h1>
                <span class="star-rating">${stars}</span>
            </div>
            <div class="image-gallery">
                <div class="gallery-item main-image"><img src="${hotel.images[0]}" alt="Main view"></div>
                <div class="gallery-item"><img src="${hotel.images[1]}" alt="View 1"></div>
                <div class="gallery-item">
                    <img src="${hotel.images[2]}" alt="View 2">
                    <div class="gallery-overlay">+${hotel.images.length - 3} Photos</div>
                </div>
            </div>
            <div class="main-details-grid">
                <div class="primary-info">
                    <section class="section"><h2>About Property</h2><p>Close to the airport, this boutique property offers tidy rooms, a lively sports bar, and a host of amenities. It is an ideal stay for business and leisure travelers looking for a comfortable stay.</p></section>
                    <section class="section amenities">
                        <h2>Amenities</h2>
                        <ul class="amenities-list">
                            <li><i class="fa-solid fa-wifi"></i> Free WiFi</li>
                            <li><i class="fa-solid fa-square-parking"></i> Parking</li>
                            <li><i class="fa-solid fa-utensils"></i> Restaurant</li>
                            <li><i class="fa-solid fa-bell-concierge"></i> Room Service</li>
                            <li><i class="fa-solid fa-suitcase"></i> Luggage Storage</li>
                        </ul>
                    </section>
                    <section class="section room-options">
                        <h2>Select Your Room</h2>
                        <div class="room-options-header">
                            <button class="filter-tag active">All Rooms</button>
                            <button class="filter-tag">Free Cancellation</button>
                            <button class="filter-tag">Breakfast Included</button>
                        </div>
                        <div id="rooms-container">${roomCardsHTML}</div>
                    </section>
                </div>
                <div class="secondary-info">
                    <div class="sidebar-card"><h3>Very Good <span>(${hotel.reviews} reviews)</span></h3><p>Based on guest ratings.</p></div>
                    <div class="sidebar-card"><h3>Location</h3><div class="map-placeholder"></div><p>${hotel.address}</p></div>
                </div>
            </div>`;
        
        // --- ✅ ADD EVENT LISTENERS TO "BOOK NOW" BUTTONS ---
        // This runs after the HTML is added to the page
        const bookButtons = document.querySelectorAll('.book-now-btn');
        bookButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const hotelId = e.target.dataset.hotelId;
                const roomId = e.target.dataset.roomId;

                // Get search details from the (hidden) header inputs
                const checkin = headerCheckinInput.value;
                const checkout = headerCheckoutInput.value;
                const guests = headerGuestsSelect.value;
                
                // Construct the URL with all necessary parameters
                const params = new URLSearchParams();
                params.set('hotelId', hotelId);
                params.set('roomId', roomId);
                params.set('checkin', checkin);
                params.set('checkout', checkout);
                params.set('guests', guests);

                // Redirect to the checkout page
                window.location.href = `hotelcheckout.html?${params.toString()}`;
            });
        });
    };

    const createRoomCard = (room, hotelId) => {
        const inclusionsHTML = room.inclusions.map(item => `<li><i class="fa-solid fa-check"></i> ${item}</li>`).join('');

        return `
            <div class="room-card">
                <div class="room-image">
                    <img src="https://placehold.co/200x180/007BFF/white?text=Room" alt="${room.type}">
                </div>
                <div class="room-details">
                    <h3>${room.type}</h3>
                    <div class="room-specs">
                        <span><i class="fa-solid fa-ruler-combined"></i> ${room.size} sq.ft</span>
                        <span><i class="fa-solid fa-bed"></i> ${room.bedType}</span>
                    </div>
                    <ul class="room-inclusions">${inclusionsHTML}</ul>
                </div>
                <div class="room-price-section">
                    <span class="price-label">Per Night</span>
                    <h2 class="price-amount">₹ ${room.price.toLocaleString('en-IN')}</h2>
                    <p class="price-taxes">+₹ ${room.taxes.toLocaleString('en-IN')} taxes & fees</p>
                    <button class="book-now-btn" data-hotel-id="${hotelId}" data-room-id="${room.roomId}">BOOK THIS NOW</button>
                </div>
            </div>
        `;
    };

    // --- Event Listeners for Header ---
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
    fetchHotelDetails();
});