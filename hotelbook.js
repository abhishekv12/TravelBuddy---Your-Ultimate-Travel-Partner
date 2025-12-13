// ❌ Remove initializeApp here, Firebase is already initialized in Tblogin.js
// import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

// Firebase app is already initialized in Tblogin.js
// Just get the auth instance
const auth = getAuth();

document.addEventListener('DOMContentLoaded', async function () {
    const detailContainer = document.getElementById('hotel-detail-container');
    const loadingMessage = document.getElementById('loading');

    // Get the hotel ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const hotelId = urlParams.get('id');

    if (!hotelId) {
        detailContainer.innerHTML = `<p class="text-red-500 text-center">No hotel ID provided.</p>`;
        return;
    }

    try {
        // Fetch hotel details from backend
        const response = await fetch(`http://localhost:3000/api/hotels/${hotelId}`);
        if (!response.ok) throw new Error('Hotel not found or server error.');

        const hotel = await response.json();
        loadingMessage.style.display = 'none';

        // Populate hotel details
        detailContainer.innerHTML = `
            <div class="bg-white rounded-lg shadow-xl overflow-hidden">
                <img id="hotel-image" src="${hotel.image}" alt="Image of ${hotel.name}" class="w-full h-64 md:h-96 object-cover">
                
                <div class="p-6 md:p-10">
                    <h1 id="hotel-name" class="text-4xl font-bold text-gray-800">${hotel.name}</h1>
                    <p id="hotel-location" class="text-md text-gray-600 mt-2">${hotel.location}</p>

                    <div class="flex items-center my-4">
                        ${generateStarRating(hotel.rating)}
                        <span class="ml-3 text-md text-gray-600">${hotel.reviews} reviews</span>
                    </div>

                    <div class="my-8">
                        <h2 class="text-2xl font-semibold mb-3">About this hotel</h2>
                        <p id="hotel-description" class="text-gray-700 leading-relaxed">${hotel.description || 'No description available.'}</p>
                    </div>

                    <div class="my-8">
                        <h2 class="text-2xl font-semibold mb-3">Amenities</h2>
                        <div id="hotel-amenities" class="grid grid-cols-2 md:grid-cols-4 gap-4">
                            ${hotel.amenities.map(amenity => `
                                <div class="flex items-center text-gray-700">
                                    <svg class="w-5 h-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                    </svg>
                                    <span>${amenity}</span>
                                </div>`).join('')}
                        </div>
                    </div>
                    
                    <div class="mt-10 pt-6 border-t flex flex-col md:flex-row justify-between items-center">
                         <div>
                            <span class="text-3xl font-bold text-gray-900">₹${hotel.price.toLocaleString('en-IN')}</span>
                            <span class="text-lg text-gray-600">/night</span>
                        </div>
                        <button id="book-now-btn" class="w-full md:w-auto mt-4 md:mt-0 bg-orange-500 text-white font-bold py-3 px-8 rounded-lg hover:bg-orange-600 transition-colors text-lg">Book Now</button>
                    </div>
                </div>
            </div>
        `;

        // Book Now button event
        const bookNowButton = document.getElementById('book-now-btn');
        bookNowButton.addEventListener('click', () => {
            const user = auth.currentUser;
            if (user) {
                window.location.href = `checkout.html?id=${hotelId}`;
            } else {
                const redirectUrl = encodeURIComponent(window.location.href);
                window.location.href = `Tblogin.html?redirectUrl=${redirectUrl}`;
            }
        });

    } catch (error) {
        console.error('Failed to fetch hotel details:', error);
        detailContainer.innerHTML = `<p class="text-red-500 text-center">${error.message}</p>`;
    }
});

// ⭐ Helper function for star rating
function generateStarRating(rating) {
    let stars = '';
    for (let i = 0; i < 5; i++) {
        stars += `<svg class="w-6 h-6 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 
                             1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 
                             3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 
                             00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 
                             1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 
                             1 0 00.951-.69l1.07-3.292z"></path>
                 </svg>`;
    }
    return `<div class="flex items-center">${stars}</div>`;
}
