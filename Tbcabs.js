document.addEventListener("DOMContentLoaded", function () {

    // --- 1. CITY SUGGESTIONS LOGIC ---
    const cities = [
        "Mumbai, Maharashtra", "Pune, Maharashtra", "Delhi, Delhi", "Bangalore, Karnataka",
        "Chennai, Tamil Nadu", "Kolkata, West Bengal", "Hyderabad, Telangana", "Ahmedabad, Gujarat",
        "Jaipur, Rajasthan", "Lucknow, Uttar Pradesh", "Surat, Gujarat", "Nagpur, Maharashtra",
        "Nashik, Maharashtra", "Agra, Uttar Pradesh", "Amritsar, Punjab", "Bhopal, Madhya Pradesh",
        "Chandigarh, Chandigarh", "Coimbatore, Tamil Nadu", "Goa, Goa", "Guwahati, Assam",
        "Indore, Madhya Pradesh", "Kochi, Kerala", "Ludhiana, Punjab", "Patna, Bihar",
        "Ranchi, Jharkhand", "Thiruvananthapuram, Kerala", "Vadodara, Gujarat", "Visakhapatnam, Andhra Pradesh"
    ];
    
    const fromInput = document.getElementById('from-station');
    const toInput = document.getElementById('to-station');
    const fromSuggestions = document.getElementById('from-suggestions');
    const toSuggestions = document.getElementById('to-suggestions');

    window.suggestStations = function (type) {
        const inputEl = (type === 'from') ? fromInput : toInput;
        const suggestionsList = (type === 'from') ? fromSuggestions : toSuggestions;
        const otherInputEl = (type === 'from') ? toInput : fromInput;
        
        const inputValue = inputEl.value.toLowerCase();
        const otherValue = otherInputEl.value.toLowerCase();

        suggestionsList.innerHTML = '';
        if (inputValue.length === 0) {
            suggestionsList.style.display = 'none';
            return;
        }

        const filteredCities = cities.filter(city =>
            city.toLowerCase().includes(inputValue) && city.toLowerCase() !== otherValue
        );

        if (filteredCities.length > 0) {
            filteredCities.forEach(city => {
                const li = document.createElement('li');
                li.textContent = city;
                li.onclick = function () {
                    inputEl.value = city;
                    suggestionsList.style.display = 'none';
                };
                suggestionsList.appendChild(li);
            });
            suggestionsList.style.display = 'block';
        } else {
            suggestionsList.style.display = 'none';
        }
    };

    // --- 2. SWAP BUTTON LOGIC ---
    const swapBtn = document.querySelector('.swap-btn');
    if (swapBtn) {
        swapBtn.addEventListener('click', () => {
            const tempValue = fromInput.value;
            fromInput.value = toInput.value;
            toInput.value = tempValue;
        });
    }

    // --- 3. CALENDAR LOGIC (CORRECTED) ---
    const calendar = document.getElementById("calendar");
    const dateInput = document.getElementById("date-input");
    const monthYearEl = document.getElementById("month-year");
    const datesContainer = document.getElementById("dates");
    const prevMonthBtn = document.getElementById("prev-month-btn"); // This will now find the button
    const nextMonthBtn = document.getElementById("next-month-btn"); // This will now find the button
    let currentDate = new Date();

    function renderCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Maximum date is 2 months from today
        const maxDate = new Date(today);
        maxDate.setMonth(today.getMonth() + 2);
        const lastDayOfMaxMonth = new Date(maxDate.getFullYear(), maxDate.getMonth() + 1, 0);

        monthYearEl.innerText = `${currentDate.toLocaleString('default', { month: 'long' })} ${year}`;
        datesContainer.innerHTML = "";

        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const lastDateOfMonth = new Date(year, month + 1, 0).getDate();

        for (let i = 0; i < firstDayOfMonth; i++) {
            datesContainer.innerHTML += `<div></div>`;
        }

        for (let i = 1; i <= lastDateOfMonth; i++) {
            const date = new Date(year, month, i);
            const dateEl = document.createElement('div');
            dateEl.textContent = i;
            dateEl.classList.add('date');

            if (date < today || date > lastDayOfMaxMonth) {
                dateEl.classList.add('inactive');
            } else {
                dateEl.addEventListener('click', () => selectDate(date));
            }
            if (date.toDateString() === today.toDateString()) {
                dateEl.classList.add('today');
            }
            datesContainer.appendChild(dateEl);
        }
        
        // This logic disables the buttons at the boundaries (now works correctly)
        prevMonthBtn.disabled = (year === today.getFullYear() && month === today.getMonth());
        nextMonthBtn.disabled = (year === lastDayOfMaxMonth.getFullYear() && month === lastDayOfMaxMonth.getMonth());
    }
    
    window.toggleCalendar = () => { calendar.style.display = (calendar.style.display === "block") ? "none" : "block"; };
    function selectDate(date) { dateInput.value = date.toISOString().split('T')[0]; calendar.style.display = "none"; }
    
    window.prevMonth = () => { currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); };
    window.nextMonth = () => { currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); };

    dateInput.addEventListener('click', (e) => { e.stopPropagation(); toggleCalendar(); });
    
    document.addEventListener('click', (e) => {
        if (!calendar.contains(e.target) && e.target !== dateInput) { calendar.style.display = 'none'; }
        if (!fromInput.contains(e.target) && !fromSuggestions.contains(e.target)) { fromSuggestions.style.display = 'none'; }
        if (!toInput.contains(e.target) && !toSuggestions.contains(e.target)) { toSuggestions.style.display = 'none'; }
    });

    renderCalendar();

    // --- 4. SEARCH BUTTON LOGIC ---
    const searchBtn = document.querySelector(".search");
    if (searchBtn) {
        searchBtn.addEventListener("click", function () {
            const fromValue = fromInput.value.trim();
            const toValue = toInput.value.trim();
            const dateValue = dateInput.value;

            if (fromValue && toValue && dateValue) {
                const searchURL = `cabselection.html?from=${encodeURIComponent(fromValue)}&to=${encodeURIComponent(toValue)}&date=${encodeURIComponent(dateValue)}`;
                window.location.href = searchURL;
            } else {
                alert("Please select a source, destination, and date to continue.");
            }
        });
    }
});