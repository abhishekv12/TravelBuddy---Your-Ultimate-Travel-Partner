document.addEventListener("DOMContentLoaded", function () {
    // --- (Your existing city data and dropdown logic remains the same) ---
    const cities = [
        "Goa", "Manali", "Lonavala", "Shimla", "Ooty", "Mumbai",
        "Mahabaleshwar", "Jaipur", "Rishikesh", "Darjeeling", "Munnar",
        "Kodaikanal", "Udaipur", "Coorg", "Alibaug", "Panchgani",
        "Nainital", "Mussoorie", "Pondicherry", "Wayanad"
    ];

    const destinationInput = document.getElementById('destination-input');
    const destinationList = document.getElementById('destination-list');
    
    // ... (Keep your existing populateDropdown, focus, input, and window click listeners here)
    function populateDropdown(filteredCities = cities) {
        destinationList.innerHTML = '';
        filteredCities.forEach(city => {
            const cityElement = document.createElement('div');
            cityElement.textContent = city;
            cityElement.addEventListener('click', () => {
                destinationInput.value = city;
                destinationList.classList.remove('show');
            });
            destinationList.appendChild(cityElement);
        });
    }
    destinationInput.addEventListener('focus', () => {
        populateDropdown();
        destinationList.classList.add('show');
    });
    destinationInput.addEventListener('input', () => {
        const query = destinationInput.value.toLowerCase();
        const filteredCities = cities.filter(city => city.toLowerCase().includes(query));
        populateDropdown(filteredCities);
        destinationList.classList.add('show');
    });
    window.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-dropdown')) {
            destinationList.classList.remove('show');
        }
    });
    populateDropdown();


    // --- ✅ START: NEW CODE FOR SEARCH BUTTON ---

    // 1. Get references to all search inputs and the button
    const searchBtn = document.getElementById('search-btn');
    const checkinDateInput = document.getElementById('checkin-date');
    const checkoutDateInput = document.getElementById('checkout-date');
    const guestsSelect = document.getElementById('guests-select');

    // 2. Add a click event listener to the search button
    searchBtn.addEventListener('click', () => {
        // 3. Read the values from all inputs
        const destination = destinationInput.value.trim();
        const checkin = checkinDateInput.value;
        const checkout = checkoutDateInput.value;
        const guests = guestsSelect.value;

        // Basic validation
        if (!destination) {
            alert("Please select a destination.");
            return;
        }

        // 4. Build the URL with the search data as query parameters
        const params = new URLSearchParams();
        params.append('city', destination);
        params.append('checkin', checkin);
        params.append('checkout', checkout);
        params.append('guests', guests);

        // 5. Redirect the user to the new page
        // (Make sure your results page is named 'homestay-search.html' or change the name here)
        window.location.href = `homestay-search.html?${params.toString()}`;
    });
    // --- ✅ END: NEW CODE FOR SEARCH BUTTON ---

});