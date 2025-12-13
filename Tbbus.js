document.addEventListener("DOMContentLoaded", function () {
    // --- CITY SUGGESTIONS LOGIC ---
    const cities = [
        "Bengaluru", "Hyderabad", "Pune", "Chennai", "Delhi", "Mumbai",
        "Indore", "Kolkata", "Jaipur", "Ahmedabad", "Nagpur", "Lucknow", "Surat", "Goa", "Nashik"
    ];

    function buildDropdown(filterText, inputElement) {
        const dropdown = inputElement.nextElementSibling;
        dropdown.innerHTML = '';

        const filteredCities = cities.filter(city =>
            city.toLowerCase().includes(filterText.toLowerCase())
        );

        if (filteredCities.length === 0) {
            dropdown.classList.remove('active');
            return;
        }

        filteredCities.forEach(city => {
            const item = document.createElement('div');
            item.className = 'city-item';
            item.innerHTML = `<span>${city}</span>`;
            item.addEventListener('click', () => {
                inputElement.value = city;
                dropdown.classList.remove('active');
            });
            dropdown.appendChild(item);
        });

        dropdown.classList.add('active');
    }

    const fromInput = document.getElementById('from-station');
    const toInput = document.getElementById('to-station');
    [fromInput, toInput].forEach(input => {
        input.addEventListener('input', () => buildDropdown(input.value, input));
        input.addEventListener('click', (event) => {
            event.stopPropagation();
            document.querySelectorAll('.city-suggestions-list.active').forEach(list => {
                if (list !== input.nextElementSibling) list.classList.remove('active');
            });
            buildDropdown(input.value, input);
        });
    });

    document.addEventListener('click', () => {
        document.querySelectorAll('.city-suggestions-list.active').forEach(list => {
            list.classList.remove('active');
        });
    });

    // --- SWAP BUTTON LOGIC ---
    const swapBtn = document.querySelector('.swap-btn');
    if (swapBtn) {
        swapBtn.addEventListener('click', () => {
            const tempValue = fromInput.value;
            fromInput.value = toInput.value;
            toInput.value = tempValue;
        });
    }

    // --- CALENDAR LOGIC ---
    const calendar = document.getElementById("calendar");
    const dateInput = document.getElementById("date-input");
    const monthYearEl = document.getElementById("month-year");
    const datesContainer = document.getElementById("dates");
    const prevMonthBtn = document.getElementById("prev-month-btn");
    const nextMonthBtn = document.getElementById("next-month-btn");

    if (calendar && dateInput && monthYearEl && datesContainer && prevMonthBtn && nextMonthBtn) {
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);

        function renderCalendar() {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth();
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            const maxDate = new Date();
            maxDate.setMonth(maxDate.getMonth() + 2);
            const lastDayOfMaxMonth = new Date(maxDate.getFullYear(), maxDate.getMonth() + 1, 0);
            lastDayOfMaxMonth.setHours(0, 0, 0, 0);

            monthYearEl.innerText = new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' });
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
            
            prevMonthBtn.disabled = (year === today.getFullYear() && month === today.getMonth());
            nextMonthBtn.disabled = (year === lastDayOfMaxMonth.getFullYear() && month === lastDayOfMaxMonth.getMonth());
        }
        
        function toggleCalendar() {
            calendar.style.display = (calendar.style.display === "block") ? "none" : "block";
        }

        function selectDate(date) {
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const day = date.getDate().toString().padStart(2, '0');
            dateInput.value = `${year}-${month}-${day}`;
            calendar.style.display = "none";
        }

        dateInput.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleCalendar();
        });

        prevMonthBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar();
        });
        
        nextMonthBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar();
        });
        
        document.addEventListener("click", (event) => {
            if (!calendar.contains(event.target) && event.target !== dateInput) {
                calendar.style.display = "none";
            }
        });

        renderCalendar();
    }

    // --- SEARCH BUTTON LOGIC ---
    const searchBtn = document.querySelector(".search");
    if (searchBtn) {
        searchBtn.addEventListener("click", function () {
            const fromValue = fromInput.value.trim();
            const toValue = toInput.value.trim();
            const dateValue = dateInput.value;

            if (fromValue && toValue && dateValue) {
                const searchURL = `Tbbusbooking.html?from=${encodeURIComponent(fromValue)}&to=${encodeURIComponent(toValue)}&date=${encodeURIComponent(dateValue)}`;
                window.location.href = searchURL;
            } else {
                alert("Please select a source, destination, and date to continue.");
            }
        });
    }

    // --- FAQ ACCORDION LOGIC ---
    const faqQuestions = document.querySelectorAll(".faq-question");
    faqQuestions.forEach(question => {
        question.addEventListener("click", () => {
            const answer = question.nextElementSibling;
            const isActive = question.classList.contains("active");

            document.querySelectorAll('.faq-answer').forEach(ans => {
                ans.style.maxHeight = null;
                ans.previousElementSibling.classList.remove("active");
            });

            if (!isActive) {
                question.classList.add("active");
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });
});