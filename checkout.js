// checkout.js

document.addEventListener('DOMContentLoaded', () => {
    // Use onAuthStateChanged to ensure user is logged in before loading any data
    firebase.auth().onAuthStateChanged(user => {
        if (user) {
            loadCheckoutPage(user);
        } else {
            alert('You must be logged in to complete your booking.');
            window.location.href = `Tblogin.html?redirectUrl=${encodeURIComponent(window.location.href)}`;
        }
    });
});

async function loadCheckoutPage(user) {
    const hotelDetailsCard = document.getElementById('hotel-details-card');
    const roomDetailsCard = document.getElementById('room-details-card');
    const priceSummaryCard = document.getElementById('price-summary-card');

    // Get booking details from the URL
    const urlParams = new URLSearchParams(window.location.search);
    const hotelId = urlParams.get('id');
    const checkin = urlParams.get('checkin');
    const checkout = urlParams.get('checkout');
    const adults = urlParams.get('adults');
    const rooms = urlParams.get('rooms');

    if (!hotelId) {
        document.body.innerHTML = '<p class="text-red-500 text-center p-8">Error: Hotel ID is missing from the URL.</p>';
        return;
    }

    try {
        // Fetch the hotel data from your backend
        const response = await fetch(`http://localhost:3000/api/hotels/${hotelId}`);
        if (!response.ok) throw new Error('Failed to load hotel data.');
        const hotel = await response.json();

        // Pre-fill guest details from Firebase user if possible
        if (user.displayName) {
            const nameParts = user.displayName.split(' ');
            document.getElementById('firstName').value = nameParts[0] || '';
            document.getElementById('lastName').value = nameParts.slice(1).join(' ') || '';
        }

        // --- Populate Hotel Details Card ---
        const starsHTML = generateStarRating(hotel.rating);
        hotelDetailsCard.innerHTML = `
            <div class="flex flex-col md:flex-row gap-6">
                <img src="${hotel.image}" alt="Image of ${hotel.name}" class="w-full md:w-48 h-40 object-cover rounded-lg">
                <div class="flex-grow">
                    <div class="flex justify-between items-start">
                        <div>
                            <h2 class="text-2xl font-bold text-gray-800">${hotel.name}</h2>
                            <div class="flex items-center mt-1">${starsHTML}</div>
                            <p class="text-xs text-gray-500 mt-2">${hotel.location}</p>
                        </div>
                        <a href="#" class="text-sm font-semibold text-blue-600">[Change Hotel]</a>
                    </div>
                    <div class="mt-4 p-4 bg-blue-50 rounded-lg grid grid-cols-3 gap-4 text-center">
                        <div>
                            <p class="text-sm font-medium text-gray-500">Check-In</p>
                            <p class="font-bold text-gray-800">${formatDate(checkin)}</p>
                            <p class="text-xs text-gray-500">02:00 PM</p>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-500">Check-Out</p>
                            <p class="font-bold text-gray-800">${formatDate(checkout)}</p>
                            <p class="text-xs text-gray-500">12:00 PM</p>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-500">Guest</p>
                            <p class="font-bold text-gray-800">${adults} Adults</p>
                            <p class="text-xs text-gray-500">${rooms} Room | 1 Night</p>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // --- Populate Room Details Card ---
        const inclusionsHTML = hotel.room.inclusions.map(item => `<li class="text-sm text-gray-600">- ${item}</li>`).join('');
        roomDetailsCard.innerHTML = `
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-bold text-gray-800">Room Type: ${hotel.room.type}</h3>
                <a href="#" class="text-sm font-semibold text-blue-600">[Change Room]</a>
            </div>
            <div>
                <h4 class="font-semibold text-gray-700">Inclusions:</h4>
                <ul class="mt-2 space-y-1">${inclusionsHTML}</ul>
            </div>
            <div class="mt-4">
                <h4 class="font-semibold text-gray-700">Cancellation Policy:</h4>
                <p class="text-sm text-gray-600">${hotel.room.cancellationPolicy}</p>
            </div>
        `;

        // --- Populate Price Summary Card ---
        const nights = calculateNights(checkin, checkout);
        const roomPrice = hotel.price * nights * rooms;
        const discount = 3960; // Example discount
        const priceAfterDiscount = roomPrice - discount;
        const taxes = priceAfterDiscount * 0.18; // 18% tax
        const grandTotal = priceAfterDiscount + taxes;

        priceSummaryCard.innerHTML = `
            <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <svg class="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                Room Price Details
            </h3>
            <div class="space-y-2 border-t pt-4">
                <div class="flex justify-between text-sm"><span>1 Room x 1 Night</span><span>₹ ${roomPrice.toLocaleString('en-IN')}</span></div>
                <div class="flex justify-between text-sm text-green-600"><span>Total Discount</span><span>- ₹ ${discount.toLocaleString('en-IN')}</span></div>
                <div class="flex justify-between font-semibold"><span>Price After Discount</span><span>₹ ${priceAfterDiscount.toLocaleString('en-IN')}</span></div>
                <div class="flex justify-between text-sm"><span>Taxes & Service Fees</span><span>₹ ${taxes.toLocaleString('en-IN')}</span></div>
                <div class="flex justify-between font-bold text-xl text-red-600 border-t mt-2 pt-2"><span>Grand Total</span><span>₹ ${grandTotal.toLocaleString('en-IN')}</span></div>
            </div>
            <div class="mt-4 p-2 bg-yellow-100 border border-yellow-300 rounded-md text-xs text-yellow-800">
                <strong>Hot ₹500</strong> Cashback on booking above ₹5,000. <a href="#" class="font-bold underline">Claim</a>
            </div>
        `;

    } catch (error) {
        console.error("Failed to load checkout page:", error);
        document.body.innerHTML = `<p class="text-red-500 text-center p-8">An error occurred while loading your booking details. Please try again.</p>`;
    }
}

// --- Helper Functions ---
function generateStarRating(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        stars += `<svg class="w-4 h-4 ${i <= rating ? 'star-gold' : 'text-gray-300'}" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>`;
    }
    return `<div class="flex items-center">${stars}</div>`;
}

function formatDate(dateString) {
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-GB', options);
}

function calculateNights(checkin, checkout) {
    const date1 = new Date(checkin);
    const date2 = new Date(checkout);
    const timeDiff = Math.abs(date2.getTime() - date1.getTime());
    return Math.ceil(timeDiff / (1000 * 3600 * 24)) || 1; // Return at least 1 night
}