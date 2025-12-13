// 📄 homestay-details.js (Updated)

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const propertyId = params.get('id');

    if (propertyId) {
        fetchPropertyDetails(propertyId);
    } else {
        renderError('Property ID was not provided in the URL.');
    }

    // --- ⬇️ NEW CODE ADDED ---
    // Add an event listener to the container that holds the room cards.
    // This is called "event delegation" and is necessary for buttons created dynamically.
    document.getElementById('room-options-container').addEventListener('click', function(event) {
        // Check if the clicked element is a select button
        if (event.target && event.target.matches('.select-combo-btn')) {
            handleRoomSelection(event.target);
        }
    });
    // --- ⬆️ NEW CODE ENDS ---
});


/**
 * Gathers data from the selected room and redirects to the review page.
 * @param {HTMLElement} button The button that was clicked.
 */
function handleRoomSelection(button) {
    // 1. Get data from the page and the clicked button
    const propertyName = document.getElementById('property-name').textContent;
    const roomName = button.dataset.roomName;
    const basePrice = button.dataset.basePrice;

    // --- ⬇️ THIS IS THE MISSING PART ---
    // 2. Get dates and guest count from the current page's URL
    const currentParams = new URLSearchParams(window.location.search);
    const checkin = currentParams.get('checkin');
    const checkout = currentParams.get('checkout');
    const guests = currentParams.get('guests');
    // --- ⬆️ END OF MISSING PART ---

    // 3. Create a query string with ALL the necessary data
    const queryString = new URLSearchParams({
        propertyName: propertyName,
        roomName: roomName,
        basePrice: basePrice,
        guests: guests,
        checkin: checkin,
        checkout: checkout
    }).toString();

    // 4. Redirect to the review page with the complete data
    window.location.href = `reviewh.html?${queryString}`;
}


async function fetchPropertyDetails(id) {
    try {
        const response = await fetch(`http://localhost:3000/api/homestays/${id}`);
        if (!response.ok) {
            throw new Error('Property could not be found or loaded from the server.');
        }
        const property = await response.json();
        console.log("✅ Fetched Property Data:", property);

        displayHeader(property);
        displayImageGallery(property.images);
        displayAboutAndAmenities(property);
        displayRoomOptions(property.rooms);

    } catch (error) {
        console.error('Fetching error:', error);
        renderError(error.message);
    }
}

function displayHeader(property) {
    document.getElementById('property-name').textContent = property.name || 'Unnamed Property';
    document.getElementById('property-address').textContent = `${property.location?.area || ''}, ${property.location?.city || ''}`;
    document.getElementById('rating-box').textContent = property.rating?.value?.toFixed(1) || 'N/A';
    document.getElementById('rating-count').textContent = `(${property.rating?.count || 0} Ratings)`;
}

function displayImageGallery(images) {
    const gallery = document.getElementById('image-gallery');
    gallery.innerHTML = '';
    const mainImg = images?.main || 'https://placehold.co/800x600?text=Main+Image';
    const galleryImg1 = images?.gallery?.[0] || 'https://placehold.co/400x300?text=Image+1';
    const galleryImg2 = images?.gallery?.[1] || 'https://placehold.co/400x300?text=Image+2';
    gallery.innerHTML = `
        <img src="${mainImg}" alt="Main view" class="gallery-img main-img">
        <img src="${galleryImg1}" alt="Side view 1" class="gallery-img">
        <img src="${galleryImg2}" alt="Side view 2" class="gallery-img">
    `;
}

function displayAboutAndAmenities(property) {
    document.getElementById('property-description').textContent = property.description || 'No description available.';
    const amenitiesList = document.getElementById('amenities-list');
    amenitiesList.innerHTML = '';
    if (Array.isArray(property.amenities)) {
        property.amenities.forEach(amenity => {
            amenitiesList.innerHTML += `<div class="amenity-item">✓ ${amenity}</div>`;
        });
    }
}

function displayRoomOptions(rooms = []) {
    const container = document.getElementById('room-options-container');
    container.innerHTML = '';

    if (!Array.isArray(rooms) || rooms.length === 0) {
        container.innerHTML = '<p>No specific room options available for this property.</p>';
        return;
    }

    rooms.forEach(room => {
        const inclusions = Array.isArray(room.inclusions) ? room.inclusions : [];
        const refundableStatus = room.isRefundable ? '' : '<p class="non-refundable">Non-Refundable</p>';
        const priceDisplay = (room.originalPrice && room.originalPrice > room.basePrice)
            ? `<span class="price-original">₹ ${room.originalPrice.toLocaleString('en-IN')}</span>`
            : '';
        const emiText = inclusions.find(inc => inc.toLowerCase().includes('emi')) || '';
        const emiInfo = emiText ? `<div class="emi-info">${emiText}</div>` : '';
        
        // --- ⬇️ MODIFIED HTML ---
        // Added `data-*` attributes to the button to store room-specific data.
        const roomCardHTML = `
            <div class="room-card">
                <div class="room-card-header">
                    <h3>${room.name || 'Room Option'}</h3>
                    <p>${room.guests || 1} Adults</p>
                </div>
                <div class="room-card-body">
                    <div class="room-details-left">
                        <img src="${room.image || 'https://placehold.co/300x200?text=Room'}" alt="${room.name}">
                        <div class="room-info">
                            <h4>${room.description || ''}</h4>
                            <p class="bed-details">${room.bedDetails || ''}</p>
                            <a href="#" class="more-details-link">More Details</a>
                        </div>
                    </div>
                    <div class="room-pricing-right">
                        ${refundableStatus}
                        <span class="combo-price-label">Starting at</span>
                        ${priceDisplay}
                        <p class="price-final">₹ ${(room.basePrice || 0).toLocaleString('en-IN')}</p>
                        <p class="price-taxes">+ ₹ ${((room.basePrice || 0) * 0.18).toLocaleString('en-IN')} Taxes & fees per night</p>
                        
                        <button class="select-combo-btn" 
                                data-room-name="${room.name || 'Room Option'}"
                                data-base-price="${room.basePrice || 0}"
                                data-guests="${room.guests || 1}">
                            SELECT COMBO
                        </button>

                        ${emiInfo}
                    </div>
                </div>
            </div>
        `;
        // --- ⬆️ MODIFIED HTML ENDS ---
        container.innerHTML += roomCardHTML;
    });
}

function renderError(message) {
    document.querySelector('.details-page-container').innerHTML = `<h1 style="color: red; text-align: center; padding: 4rem;">Error: ${message}</h1>`;
}