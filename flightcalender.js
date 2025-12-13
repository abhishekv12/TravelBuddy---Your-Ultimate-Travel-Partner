// flightcalender.js - Corrected button click behavior

document.addEventListener('DOMContentLoaded', function () {
    const dateInput = document.getElementById('date-input');
    const calendar = document.getElementById('calendar');
    if (!dateInput || !calendar) return;

    let currentDate = new Date();
    currentDate.setDate(1); // Set to the 1st for stable month navigation

    // Function to create and render the calendar
    function renderCalendar() {
        // Clear previous calendar
        calendar.innerHTML = '';

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        // --- 1. Create Header ---
        const header = document.createElement('div');
        header.className = 'calendar-header';
        
        const prevButton = document.createElement('button');
        prevButton.id = 'prev-month';
        prevButton.textContent = '‹';
        prevButton.onclick = (event) => {
            // ✅ FIX: Stop the click from closing the calendar
            event.stopPropagation(); 
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar();
        };

        const monthYear = document.createElement('div');
        monthYear.id = 'month-year';
        monthYear.textContent = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

        const nextButton = document.createElement('button');
        nextButton.id = 'next-month';
        nextButton.textContent = '›';
        nextButton.onclick = (event) => {
            // ✅ FIX: Stop the click from closing the calendar
            event.stopPropagation();
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar();
        };

        header.appendChild(prevButton);
        header.appendChild(monthYear);
        header.appendChild(nextButton);
        calendar.appendChild(header);

        // --- 2. Create Day Names ---
        const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
        const daysContainer = document.createElement('div');
        daysContainer.className = 'calendar-days';
        dayNames.forEach(day => {
            const dayEl = document.createElement('div');
            dayEl.textContent = day;
            daysContainer.appendChild(dayEl);
        });
        calendar.appendChild(daysContainer);
        
        // --- 3. Create Date Grid ---
        const datesContainer = document.createElement('div');
        datesContainer.className = 'calendar-dates';
        
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Add empty cells for alignment
        for (let i = 0; i < firstDayOfMonth; i++) {
            datesContainer.appendChild(document.createElement('div'));
        }

        // Add date cells
        for (let i = 1; i <= daysInMonth; i++) {
            const dateCell = document.createElement('div');
            dateCell.className = 'date';
            
            const thisDate = new Date(year, month, i);

            // Add number and fare
            const dateNumber = document.createElement('span');
            dateNumber.textContent = i;
            dateCell.appendChild(dateNumber);

            const fare = document.createElement('span');
            fare.className = 'fare';
            
            // Handle different date states
            if (thisDate < today) {
                dateCell.classList.add('inactive');
            } else {
                if (thisDate.getTime() === today.getTime()) {
                    dateCell.classList.add('today');
                }
                
                // Simulate fare
                fare.textContent = `₹${(Math.floor(Math.random() * (500 - 250 + 1)) + 250) * 10}`;
                dateCell.appendChild(fare);

                // Add click event to select the date
                dateCell.onclick = () => selectDate(thisDate, dateCell);
            }

            datesContainer.appendChild(dateCell);
        }
        calendar.appendChild(datesContainer);
    }
    
    // Function to handle selecting a date
    function selectDate(date, cellElement) {
        // Update input field
        dateInput.value = date.toLocaleDateString('en-GB', {
            day: 'numeric', month: 'short', year: 'numeric'
        });

        // Update selected style
        const previouslySelected = calendar.querySelector('.selected');
        if (previouslySelected) {
            previouslySelected.classList.remove('selected');
        }
        cellElement.classList.add('selected');

        // Hide calendar after a short delay
        setTimeout(() => {
            calendar.style.display = 'none';
        }, 200);
    }

    // Show/hide calendar
    dateInput.addEventListener('click', (event) => {
        event.stopPropagation();
        if (calendar.style.display === 'block') {
            calendar.style.display = 'none';
        } else {
            renderCalendar();
            calendar.style.display = 'block';
        }
    });

    document.addEventListener('click', (event) => {
        if (!calendar.contains(event.target) && event.target !== dateInput) {
            calendar.style.display = 'none';
        }
    });
});