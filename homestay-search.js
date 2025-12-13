// A global-like variable to hold all properties fetched from the server
let allProperties = []; 
// An object to hold all search parameters from the URL
let searchParams = {};

document.addEventListener('DOMContentLoaded', () => {
    // 1. Get ALL search parameters from the URL
    const params = new URLSearchParams(window.location.search);
    searchParams = {
        city: params.get('city'),
        checkin: params.get('checkin'),
        checkout: params.get('checkout'),
        guests: params.get('guests')
    };

    // Update the UI with the destination name
    const destinationNameEl = document.getElementById('destination-name');
    if (destinationNameEl && searchParams.city) {
        destinationNameEl.textContent = searchParams.city;
    }

    // 2. Fetch all properties for the city
    fetchHomestays(searchParams.city);

    // 3. Setup filter event listeners
    const priceRange = document.getElementById('price-range');
    const priceValue = document.getElementById('price-value');

    if (priceRange && priceValue) {
        // This listener updates the text label as you slide
        priceRange.addEventListener('input', (event) => {
            const value = parseInt(event.target.value).toLocaleString('en-IN');
            priceValue.textContent = `Up to ₹${value}`;
        });

        // --- NEW: This listener re-runs the filtering and rendering when you release the slider ---
        priceRange.addEventListener('change', () => {
            renderProperties(); 
        });
    }
});

/**
 * Fetches homestay data from the server ONCE and triggers the first render.
 * @param {string} city The city to search for.
 */
async function fetchHomestays(city) {
    if (!city) {
        console.error("City parameter is missing. Cannot fetch homestays.");
        return;
    }
    
    const propertiesGrid = document.getElementById('properties-grid');
    const apiUrl = `http://localhost:3000/api/homestays?city=${encodeURIComponent(city)}`;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('Network response was not ok.');
        
        allProperties = await response.json(); // Store the full list of properties
        renderProperties(); // Call the function to display them for the first time

    } catch (error) {
        console.error('Error fetching homestays:', error);
        propertiesGrid.innerHTML = `<p class="no-results-message" style="color: red;">Could not load properties. Please try again later.</p>`;
        document.getElementById('property-count').textContent = '0';
    }
}

/**
 * --- NEW: This function filters and displays properties. ---
 * It can be called anytime a filter changes.
 */
function renderProperties() {
    const propertiesGrid = document.getElementById('properties-grid');
    const propertyCountEl = document.getElementById('property-count');
    const priceRange = document.getElementById('price-range');

    propertiesGrid.innerHTML = ''; // Clear any previous results

    // Get the current maximum price from the slider
    const maxPrice = priceRange ? parseInt(priceRange.value) : 100000;

    // Filter the original list of properties based on the current price
    const filteredProperties = allProperties.filter(property => {
        return (property.pricePerNight || 0) <= maxPrice;
    });

    // Update the property count on the page
    propertyCountEl.textContent = filteredProperties.length;

    if (filteredProperties.length === 0) {
        propertiesGrid.innerHTML = `<p class="no-results-message">No properties match your current filters.</p>`;
        return;
    }

    // Create and append a card for each of the filtered properties
    filteredProperties.forEach(property => {
        const card = createPropertyCard(property, searchParams);
        propertiesGrid.appendChild(card);
    });
}


/**
 * --- CHANGED: This function is now more robust and accepts searchParams. ---
 */
function createPropertyCard(property, searchParams) {
    const card = document.createElement('div');
    card.className = 'property-card-detailed';

    if (!property?._id) { // Uses optional chaining for safety
        console.error("Skipping property card because it has no _id:", property);
        return document.createDocumentFragment();
    }
    
    // Use optional chaining (?.) and nullish coalescing (??) for safe data access
    const image = property.images?.main ?? 'https://placehold.co/400x400?text=Stay';
    const name = property.name ?? 'Unnamed Property';
    const area = property.location?.area ?? 'Location not specified';
    const bedrooms = property.bedrooms ?? 1;
    const type = property.type ?? 'Homestay';
    const ratingValue = (property.rating?.value ?? 0).toFixed(1);
    const ratingCount = property.rating?.count ?? 0;
    const price = property.pricePerNight ?? 0;

    const amenitiesHTML = (property.amenities ?? [])
        .slice(0, 3)
        .map(amenity => `<div class="amenity-item">✓ ${amenity}</div>`)
        .join('');

    // --- CRITICAL FIX: Construct the URL with ALL search parameters ---
    const detailsUrl = `homestay-details.html?id=${property._id}&checkin=${searchParams.checkin}&checkout=${searchParams.checkout}&guests=${searchParams.guests}`;

    card.innerHTML = `
        <div class="card-image-section">
            <img src="${image}" alt="${name}">
        </div>
        <div class="card-details-section">
            ${property.isLuxe ? '<div class="mmt-luxe">MMT LUXE</div>' : ''}
            <h3 class="property-name">${name}</h3>
            <p class="property-location">${area} | 2.5km drive to city center</p>
            <p class="property-type">${bedrooms} Bedroom ${type}</p>
            <div class="property-amenities">${amenitiesHTML}</div>
        </div>
        <div class="card-booking-section">
            <div class="rating-area">
                <span class="rating-text">Very Good</span>
                <span class="rating-box">${ratingValue}</span>
            </div>
            <p class="rating-count">(${ratingCount} Ratings)</p>
            <div class="price-area">
                <div class="final-price">₹ ${price.toLocaleString('en-IN')}</div>
                <p class="taxes-info">+ ₹ ${(price * 0.18).toLocaleString('en-IN')} taxes & fees</p>
                <p class="per-night-text">Per Night</p>
            </div>
            <a href="${detailsUrl}" class="view-details-btn">View Details</a>
        </div>
    `;
    return card;
}