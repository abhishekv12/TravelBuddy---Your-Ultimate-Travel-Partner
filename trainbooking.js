// trainbooking.js

document.addEventListener("DOMContentLoaded", () => {
    const bookingCardsContainer = document.querySelector(".bookingcards");
    const noMatchesMessage = document.getElementById("no-matches");
    const classFilterContainer = document.getElementById("class-filter-options");
    const routeInfoContainer = document.getElementById("route-info");
    let allTrainsData = [];

    /**
     * ✅ UPDATED: This function is now corrected to properly handle timezones for all dates.
     */
    function formatJourneyDate(dateInput) {
        let date;
        if (typeof dateInput === 'string') {
            // If the input is a string (like "2025-10-06"), convert it safely
            date = new Date(dateInput.replace(/-/g, '/'));
        } else {
            // If the input is already a Date object, use it directly
            date = dateInput;
        }
        const options = { weekday: 'short', day: 'numeric', month: 'short' };
        return date.toLocaleDateString('en-GB', options);
    }

    // --- FILTER LOGIC ---
    function applyFiltersAndRender() {
        const { date } = getQueryParams();
        let filteredTrains = [...allTrainsData];

        const depCheckboxes = document.querySelectorAll('.filters-sidebar .filter-group:first-of-type input[type="checkbox"]:checked');
        if (depCheckboxes.length > 0) {
            const timeRanges = Array.from(depCheckboxes).map(cb => ({
                start: parseInt(cb.dataset.start),
                end: parseInt(cb.dataset.end)
            }));
            filteredTrains = filteredTrains.filter(train => {
                const departureHour = parseInt(train.departureTime.split(':')[0]);
                return timeRanges.some(range => departureHour >= range.start && departureHour <= range.end);
            });
        }

        const classCheckboxes = document.querySelectorAll('#class-filter-options input[type="checkbox"]:checked');
        if (classCheckboxes.length > 0) {
            const selectedClasses = Array.from(classCheckboxes).map(cb => cb.id);
            filteredTrains = filteredTrains.filter(train =>
                train.classes.some(cls => selectedClasses.includes(cls.type))
            );
        }
        renderTrainCards(filteredTrains, date);
    }

    // --- RENDER FUNCTIONS ---
    function populateClassFilter(trains) {
        const allClasses = new Set();
        trains.forEach(train => {
            train.classes.forEach(cls => allClasses.add(cls.type));
        });
        classFilterContainer.innerHTML = '';
        allClasses.forEach(cls => {
            classFilterContainer.innerHTML += `
                <div class="filter-option">
                    <input type="checkbox" id="${cls}">
                    <label for="${cls}">${cls}</label>
                </div>
            `;
        });
        classFilterContainer.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', applyFiltersAndRender);
        });
    }

    function renderTrainCards(trains, date) {
        bookingCardsContainer.innerHTML = "";
        noMatchesMessage.style.display = trains.length === 0 ? "block" : "none";

        trains.forEach(train => {
            const runsOnHtml = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day =>
                `<span class="${train.runson.includes(day) ? 'day-active' : ''}">${day}</span>`
            ).join(' ');

            const classesHtml = train.classes.map(cls => {
                if (cls.available > 0) {
                    return `<div class="class-box" data-price="${cls.price}"><p class="class-type">${cls.type}</p><p class="price">₹ ${cls.price}</p><p class="availability">Available ${cls.available}</p></div>`;
                } else {
                    return `<div class="class-box not-available"><p class="class-type">${cls.type}</p><p class="price">₹ ${cls.price}</p><p class="availability-full">Not Available</p></div>`;
                }
            }).join('');

            const journeyDate = new Date(date.replace(/-/g, '/'));
            const departureDateTime = new Date(`${date.replace(/-/g, '/')} ${train.departureTime}`);
            const durationHours = parseInt(train.duration.split(':')[0]);
            const durationMinutes = parseInt(train.duration.split(':')[1]);
            const arrivalDateTime = new Date(departureDateTime.getTime() + (durationHours * 60 + durationMinutes) * 60000);

            const cardHtml = `
                <div class="train-card" data-train-name="${train.name}" data-train-from="${train.from}" data-train-to="${train.to}" data-train-departure="${train.departureTime}" data-train-arrival="${train.arrivalTime}">
                    <div class="card-header">
                        <p class="train-name">${train.name}</p>
                        <p class="runs-on">Runs On: ${runsOnHtml}</p>
                    </div>
                    <div class="card-body">
                        <div class="departure">
                            <p class="time">${train.departureTime}</p>
                            <p class="station">${train.from}</p>
                            <p class="date">${formatJourneyDate(journeyDate)}</p>
                        </div>
                        <div class="journey-duration">
                            <p>${train.duration}</p>
                            <div class="duration-line"></div>
                        </div>
                        <div class="arrival">
                            <p class="time">${train.arrivalTime}</p>
                            <p class="station">${train.to}</p>
                            <p class="date">${formatJourneyDate(arrivalDateTime)}</p>
                        </div>
                    </div>
                    <div class="card-classes">${classesHtml}</div>
                    <div class="card-booking"><button class="book-now-btn">Book Now</button></div>
                </div>
            `;
            bookingCardsContainer.insertAdjacentHTML('beforeend', cardHtml);
        });
        attachBookingLogic();
    }

    // --- EVENT AND BOOKING LOGIC ---
    function attachBookingLogic() {
        document.querySelectorAll('.train-card').forEach(card => {
            const bookBtn = card.querySelector('.book-now-btn');

            card.querySelectorAll('.class-box:not(.not-available)').forEach(box => {
                box.addEventListener('click', () => {
                    const isSelected = box.classList.contains('selected');
                    card.querySelectorAll('.class-box').forEach(b => b.classList.remove('selected'));
                    if (!isSelected) {
                        box.classList.add('selected');
                        bookBtn.classList.add('enabled');
                    } else {
                        bookBtn.classList.remove('enabled');
                    }
                });
            });

            bookBtn.addEventListener('click', () => {
                if (!bookBtn.classList.contains('enabled')) {
                    alert('Please select a class to book.');
                    return;
                }

                const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
                if (!loggedInUser) {
                    alert('Please log in to book a train ticket.');
                    const loginModal = document.getElementById('login-modal-overlay');
                    if (loginModal) {
                        loginModal.style.display = 'flex';
                    }
                    return;
                }
                
                // ✅ *** FIX IS HERE ***
                const selectedClassBox = card.querySelector('.class-box.selected');
                const { date } = getQueryParams();

                const bookingDetails = {
                    trainName: card.dataset.trainName,
                    from: card.dataset.trainFrom,
                    to: card.dataset.trainTo,
                    departureTime: card.dataset.trainDeparture,
                    arrivalTime: card.dataset.trainArrival,
                    journeyDate: date,
                    classType: selectedClassBox.querySelector('.class-type').textContent, // Correctly get class type
                    price: selectedClassBox.dataset.price // Price is correct
                };

                // Use the correct key that passenger.js is looking for
                localStorage.setItem('trainBookingDetails', JSON.stringify(bookingDetails));
                window.location.href = 'passenger.html';
            });
        });
    }

    // --- DATA FETCHING ---
    function getQueryParams() {
        const params = new URLSearchParams(window.location.search);
        return {
            from: params.get("from") || "",
            to: params.get("to") || "",
            date: params.get("date") || new Date().toISOString().split("T")[0],
        };
    }

    async function fetchAndDisplayTrains() {
        const { from, to, date } = getQueryParams();
        routeInfoContainer.textContent = `${from} → ${to} on ${formatJourneyDate(date)}`;
        try {
            const response = await fetch(`http://localhost:3000/api/trains/availability?from=${from}&to=${to}&date=${date}`);
            if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
            allTrainsData = await response.json();
            
            // This client-side filter might be redundant if the server handles it, but it's good for robustness.
            const dayMap = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
            const journeyDay = dayMap[new Date(date.replace(/-/g, '/')).getDay()];
            allTrainsData = allTrainsData.filter(train => train.runson.includes(journeyDay));

            populateClassFilter(allTrainsData);
            applyFiltersAndRender();
        } catch (error) {
            console.error("Failed to fetch train data:", error);
            bookingCardsContainer.innerHTML = `<p style="color:red; text-align:center;">Could not load train data. Please try again.</p>`;
        }
    }

    // --- INITIALIZATION ---
    document.querySelectorAll('.filters-sidebar input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', applyFiltersAndRender);
    });
    fetchAndDisplayTrains();
});