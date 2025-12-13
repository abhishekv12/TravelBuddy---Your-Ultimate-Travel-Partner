document.addEventListener('DOMContentLoaded', function () {

    // --- City Selection Dropdown Logic ---
    const locationInput = document.getElementById('location');
    const cityDropdown = document.getElementById('city-dropdown');
    const cityList = document.getElementById('city-list');

    const popularCities = ["Delhi", "Mumbai", "Bengaluru", "Goa", "Chennai", "Kolkata", "Pune", "Jaipur"];

    function renderCities(filter = '') {
        cityList.innerHTML = '';
        const filteredCities = popularCities.filter(city => city.toLowerCase().includes(filter.toLowerCase()));

        if (filteredCities.length === 0) {
            cityList.innerHTML = `<li class="p-3 text-gray-500">No cities found.</li>`;
            return;
        }

        filteredCities.forEach(city => {
            const li = document.createElement('li');
            li.className = 'city-item flex items-center p-3 hover:bg-gray-100 cursor-pointer border-b last:border-b-0';
            li.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
                </svg>
                <span>${city}</span>
            `;
            li.addEventListener('click', () => {
                locationInput.value = city;
                cityDropdown.classList.add('hidden');
            });
            cityList.appendChild(li);
        });
    }

    locationInput.addEventListener('focus', () => {
        renderCities(''); // Show all popular cities on focus
        cityDropdown.classList.remove('hidden');
    });

    locationInput.addEventListener('input', () => {
        renderCities(locationInput.value);
        if (cityDropdown.classList.contains('hidden')) {
            cityDropdown.classList.remove('hidden');
        }
    });

    document.addEventListener('click', (event) => {
        const isClickInside = locationInput.contains(event.target) || cityDropdown.contains(event.target);
        if (!isClickInside) {
            cityDropdown.classList.add('hidden');
        }
    });

    // --- Guest Selection Dropdown Logic ---
    const guestsDisplay = document.getElementById('guests-display');
    const guestsDropdown = document.getElementById('guests-dropdown');
    const guestsSummary = document.getElementById('guests-summary');
    const applyGuestsBtn = document.getElementById('apply-guests');
    const guestButtons = document.querySelectorAll('.guest-btn');

    const counts = { adults: 2, children: 0, rooms: 1 };
    const minValues = { adults: 1, children: 0, rooms: 1 };

    function updateSummary() {
        const adultsText = `${counts.adults} Adult${counts.adults > 1 ? 's' : ''}`;
        const childrenText = counts.children > 0 ? ` | ${counts.children} Child${counts.children > 1 ? 'ren' : ''}` : '';
        const roomsText = ` | ${counts.rooms} Room${counts.rooms > 1 ? 's' : ''}`;
        guestsSummary.textContent = `${adultsText}${childrenText}${roomsText}`;
    }

    guestsDisplay.addEventListener('click', (event) => {
        event.stopPropagation();
        guestsDropdown.classList.toggle('hidden');
    });

    document.addEventListener('click', (event) => {
        const isClickInsideGuests = guestsDisplay.contains(event.target) || guestsDropdown.contains(event.target);
        if (!isClickInsideGuests && !guestsDropdown.classList.contains('hidden')) {
            guestsDropdown.classList.add('hidden');
        }
    });

    guestButtons.forEach(button => {
        button.addEventListener('click', () => {
            const type = button.dataset.type;
            const countSpan = document.getElementById(`${type}-count`);
            let currentCount = counts[type];

            if (button.classList.contains('plus')) {
                currentCount++;
            } else if (button.classList.contains('minus')) {
                currentCount = Math.max(minValues[type], currentCount - 1);
            }

            counts[type] = currentCount;
            countSpan.textContent = currentCount;
            
            // Re-evaluate button states after count changes
            guestButtons.forEach(btn => {
                if(btn.classList.contains('minus')){
                     styleGuestButton(btn, counts[btn.dataset.type]);
                }
            });
        });
    });

    applyGuestsBtn.addEventListener('click', () => {
        updateSummary();
        guestsDropdown.classList.add('hidden');
    });

    // --- Date Picker Logic ---
    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');
    
    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    checkinInput.value = formatDate(today);
    checkoutInput.value = formatDate(tomorrow);
    checkinInput.min = formatDate(today);
    checkoutInput.min = formatDate(tomorrow);

    checkinInput.addEventListener('change', () => {
        const checkinDate = new Date(checkinInput.value);
        const nextDay = new Date(checkinDate.getTime());
        nextDay.setDate(nextDay.getDate() + 1);
        const nextDayStr = formatDate(nextDay);
        checkoutInput.min = nextDayStr;
        if (new Date(checkoutInput.value) <= new Date(checkinInput.value)) {
            checkoutInput.value = nextDayStr;
        }
    });
    
    // --- Form Submission ---
    const bookingForm = document.getElementById('booking-form');
    bookingForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const location = document.getElementById('location').value;
        const checkin = document.getElementById('checkin').value;
        const checkout = document.getElementById('checkout').value;
        const adults = counts.adults;
        const children = counts.children;
        const rooms = counts.rooms;

        const queryParams = new URLSearchParams({ location, checkin, checkout, adults, children, rooms });
        window.location.href = `hsearch.html?${queryParams.toString()}`;
    });

    // --- Style guest buttons on load ---
    function styleGuestButton(button, count) {
        const type = button.dataset.type;
        button.disabled = (count <= minValues[type]);
    }

    document.querySelectorAll('.guest-btn.minus').forEach(btn => {
        styleGuestButton(btn, counts[btn.dataset.type]);
    });
    
    updateSummary();
});