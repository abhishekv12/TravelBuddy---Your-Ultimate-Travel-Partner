// calender.js

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Get references to all necessary HTML elements ---
    const dateInput = document.getElementById('date-input');
    const calendar = document.getElementById('calendar');
    const monthYearDisplay = document.getElementById('month-year');
    const datesContainer = document.getElementById('dates');
    const prevButton = document.querySelector('#calendar .header button:first-of-type');
    const nextButton = document.querySelector('#calendar .header button:last-of-type');

    // Check if all elements exist before proceeding
    if (!dateInput || !calendar || !monthYearDisplay || !datesContainer || !prevButton || !nextButton) {
        console.error("Calendar elements not found. Make sure your HTML IDs are correct.");
        return;
    }

    let currentDate = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Normalize to midnight

    // --- ✅ MODIFICATION: Define the booking limit ---
    // This creates a date for the last day of the month, two months from the current one.
    const limitDate = new Date(today.getFullYear(), today.getMonth() + 3, 0);
    limitDate.setHours(23, 59, 59, 999); // Ensure it's the end of the day

    // --- 2. Main function to draw the calendar ---
    function renderCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        monthYearDisplay.textContent = new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' });
        datesContainer.innerHTML = ''; 

        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const lastDateOfMonth = new Date(year, month + 1, 0).getDate();
        
        for (let i = 0; i < firstDayOfMonth; i++) {
            datesContainer.innerHTML += '<div></div>';
        }

        for (let i = 1; i <= lastDateOfMonth; i++) {
            const dateElement = document.createElement('div');
            dateElement.className = 'date';
            dateElement.textContent = i;
            
            const loopDate = new Date(year, month, i);

            if (loopDate.getTime() === today.getTime()) {
                dateElement.classList.add('today');
            }

            // Disable dates that are in the past OR beyond the 2-month limit
            if (loopDate < today || loopDate > limitDate) {
                 dateElement.classList.add('inactive');
            } else {
                 dateElement.onclick = () => selectDate(i, month, year);
            }

            datesContainer.appendChild(dateElement);
        }

        // --- ✅ MODIFICATION: Disable/Enable month navigation buttons ---
        // Disable PREV button if viewing the current month
        prevButton.disabled = (year === today.getFullYear() && month === today.getMonth());
        
        // Disable NEXT button if viewing the last allowed month
        nextButton.disabled = (year === limitDate.getFullYear() && month === limitDate.getMonth());
    }

    // --- 3. Function to handle date selection ---
    function selectDate(day, month, year) {
        dateInput.value = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        toggleCalendar();
    }

    // --- 4. Function to show or hide the calendar ---
    function toggleCalendar() {
        if (calendar.style.display === 'block') {
            calendar.style.display = 'none';
        } else {
            renderCalendar();
            calendar.style.display = 'block';
        }
    }

    // --- 5. Make the month navigation functions globally accessible ---
    window.prevMonth = function() {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    }
    
    window.nextMonth = function() {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    }

    // --- 6. Add Event Listeners ---
    dateInput.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleCalendar();
    });

    document.addEventListener('click', (event) => {
        if (!calendar.contains(event.target) && event.target !== dateInput) {
            calendar.style.display = 'none';
        }
    });

    // Initial render of the calendar
    renderCalendar();
});