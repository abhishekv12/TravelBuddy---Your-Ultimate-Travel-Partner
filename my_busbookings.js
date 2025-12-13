// my_busbookings.js

import { auth } from './firebaseAuth.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

const loggedInView = document.getElementById('logged-in-view');
const loggedOutView = document.getElementById('logged-out-view');

// Listen for changes in user login status
onAuthStateChanged(auth, (user) => {
    if (user) {
        // --- USER IS LOGGED IN ---
        loggedInView.style.display = 'block';
        loggedOutView.style.display = 'none';
        fetchAndDisplayAllBookings(user.uid);
    } else {
        // --- USER IS LOGGED OUT ---
        loggedInView.style.display = 'none';
        loggedOutView.style.display = 'block';
    }
});

/**
 * Fetches both train and bus bookings and displays them in the correct tabs.
 * @param {string} userId - The UID of the currently logged-in user.
 */
async function fetchAndDisplayAllBookings(userId) {
    const upcomingContainer = document.getElementById('upcoming');
    const pastContainer = document.getElementById('past');
    const allContainer = document.getElementById('all');

    upcomingContainer.innerHTML = pastContainer.innerHTML = allContainer.innerHTML = "<p>Loading your bookings...</p>";

    try {
        const [trainResponse, busResponse] = await Promise.all([
            fetch(`http://localhost:3000/api/bookings/${userId}`).catch(e => ({ ok: false, error: e })),
            fetch(`http://localhost:3000/api/bus-bookings/${userId}`).catch(e => ({ ok: false, error: e }))
        ]);

        const trainBookings = trainResponse.ok ? (await trainResponse.json()).map(b => ({ ...b, type: 'train' })) : [];
        const busBookings = busResponse.ok ? (await busResponse.json()).map(b => ({ ...b, type: 'bus' })) : [];

        const allBookings = [...trainBookings, ...busBookings];

        if (allBookings.length === 0) {
            upcomingContainer.innerHTML = pastContainer.innerHTML = allContainer.innerHTML = "<p>You have no bookings yet.</p>";
            return;
        }

        allBookings.sort((a, b) => {
            const dateA = new Date(a.type === 'train' ? a.journeyDate : a.departureDateTime);
            const dateB = new Date(b.type === 'train' ? b.journeyDate : b.departureDateTime);
            return dateB - dateA; // Sort newest first
        });

        upcomingContainer.innerHTML = '';
        pastContainer.innerHTML = '';
        allContainer.innerHTML = '';

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        allBookings.forEach(booking => {
            const cardHtml = createBookingCard(booking);
            allContainer.insertAdjacentHTML('beforeend', cardHtml);

            const journeyDate = new Date(booking.type === 'train' ? booking.journeyDate : booking.departureDateTime);
            if (journeyDate >= today) {
                upcomingContainer.insertAdjacentHTML('beforeend', cardHtml);
            } else {
                pastContainer.insertAdjacentHTML('beforeend', cardHtml);
            }
        });

        if (upcomingContainer.innerHTML === '') upcomingContainer.innerHTML = '<p>No upcoming journeys.</p>';
        if (pastContainer.innerHTML === '') pastContainer.innerHTML = '<p>No past journeys.</p>';

    } catch (error) {
        console.error("Error fetching bookings:", error);
        allContainer.innerHTML = `<p style="color:red;">Could not load bookings.</p>`;
    }
}

/**
 * Creates the HTML for a single booking summary card.
 * @param {object} booking - The booking data object.
 * @returns {string} The HTML string for the card.
 */
function createBookingCard(booking) {
    const isTrain = booking.type === 'train';
    const journeyDateObj = new Date(isTrain ? booking.journeyDate : booking.departureDateTime);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const isUpcoming = journeyDateObj >= today;
    const isCancelled = booking.status === 'CANCELLED';

    let statusText = isUpcoming ? 'UPCOMING' : 'PAST';
    let statusClass = isUpcoming ? 'booked' : 'past';
    if (isCancelled) {
        statusText = 'CANCELLED';
        statusClass = 'cancelled';
    }
    
    const icon = isTrain ? '🚆' : '🚌';
    const pnr = isTrain ? booking.bookingId : booking.pnr;
    const bookingId = booking._id;

    const actionButtons = `
        <button class="download-btn" onclick="showTicketModal('${bookingId}', '${booking.type}')" title="View Ticket" ${isCancelled ? 'disabled' : ''}>
            View / Download
        </button>
        ${(isUpcoming && !isCancelled) ? `
        <button class="cancel-btn" onclick="cancelBooking('${pnr}', '${booking.type}', '${bookingId}')" title="Cancel Booking">
            Cancel
        </button>
        ` : ''}
    `;

    const formattedDate = journeyDateObj.toLocaleDateString('en-GB', {
        weekday: 'short', day: 'numeric', month: 'short'
    });

    let departureTimeDisplay, arrivalTimeDisplay;
    if (isTrain) {
        const departureDate = new Date(booking.departureTime);
        const arrivalDate = new Date(booking.arrivalTime);
        departureTimeDisplay = !isNaN(departureDate) ? departureDate.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }) : 'N/A';
        arrivalTimeDisplay = !isNaN(arrivalDate) ? arrivalDate.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }) : 'N/A';
    } else { // Bus booking
        const departureDate = new Date(booking.departureDateTime);
        departureTimeDisplay = !isNaN(departureDate) ? departureDate.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }) : 'N/A';
        arrivalTimeDisplay = booking.arrivalDateTime || 'N/A';
    }

    return `
        <div class="booking-card" id="${pnr}">
            <div class="card-header">
                <h3>${icon} ${isTrain ? booking.trainName : booking.busOperator}</h3>
                <div class="pnr-section">
                    <span>PNR: <strong>${pnr}</strong></span>
                    <div class="action-buttons"> ${actionButtons}</div>
                </div>
            </div>
            <div class="journey-details">
                <div class="station-info">
                    <div class="time">${departureTimeDisplay}</div>
                    <div class="station-name">${isTrain ? booking.from : booking.fromCity}</div>
                </div>
                <div class="duration-info">
                    <span>---</span>
                    <div>${formattedDate}</div>
                </div>
                <div class="station-info" style="text-align: right;">
                    <div class="time">${arrivalTimeDisplay}</div>
                    <div class="station-name">${isTrain ? booking.to : booking.toCity}</div>
                </div>
            </div>
            <div class="card-footer">
                <div class="status ${statusClass}">${statusText}</div>
                <div class="boarding-station">Boarding: ${isTrain ? booking.from : booking.boardingPoint}</div>
            </div>
        </div>
    `;
}

/**
 * Generates the full HTML for a detailed ticket view.
 * @param {object} data - The full booking data object.
 * @returns {string} The HTML string for the ticket.
 */
function createTicketHTML(data) {
    const isTrain = data.type === 'train';

    const departureDate = new Date(data.departureDateTime || data.journeyDate);
    const formattedDeparture = !isNaN(departureDate) ? departureDate.toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : 'NA';
    const bookingDate = data.bookingDate ? new Date(data.bookingDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'NA';

    let passengerRows = '';
    data.passengers.forEach((p, index) => {
        passengerRows += `
            <tr>
                <td>${index + 1}</td>
                <td>${p.name.toUpperCase()}</td>
                <td>${p.age} / ${p.gender.charAt(0)}</td>
                <td>${p.seat}</td>
                <td><strong>${data.status || 'Confirmed'}</strong></td>
            </tr>
        `;
    });
    
    const title = isTrain ? data.trainName : data.busOperator;
    const operatorLabel = isTrain ? 'Train Name / No.' : 'Bus Operator';
    const typeLabel = isTrain ? 'Coach' : 'Bus Type';
    const typeValue = isTrain ? data.selectedClass : data.busType;
    const pnr = isTrain ? data.bookingId : data.pnr;

    return `
        <div class="ticket-container" id="ticket-${pnr}">
            <header class="ticket-header">
                <div class="logo-area">
                    <img src="img/Adobe_Express_Photo_project-1-removebg-preview.png" alt="TravelBuddy Logo" class="brand-logo">
                    <h2 class="ticket-title">E-Ticket / M-Ticket</h2>
                </div>
            </header>
            <section class="booking-info">
                <div class="info-item"><span>PNR / Ticket Number</span><strong>${pnr}</strong></div>
                <div class="info-item"><span>Booking ID</span><strong>${data.bookingId}</strong></div>
                <div class="info-item"><span>Booking Date</span><strong>${bookingDate}</strong></div>
            </section>
            <section class="journey-details">
                <div class="journey-route">
                    <div class="route-point"><span class="city">${isTrain ? data.from : data.fromCity}</span><span class="point-label">Boarding Point</span><p class="point-details">${isTrain ? data.from : data.boardingPoint}</p></div>
                    <div class="route-arrow">→</div>
                    <div class="route-point"><span class="city">${isTrain ? data.to : data.toCity}</span><span class="point-label">Dropping Point</span><p class="point-details">${isTrain ? data.to : data.droppingPoint}</p></div>
                </div>
                <div class="journey-timings">
                    <div class="time-item"><span>Departure</span><strong>${formattedDeparture}</strong></div>
                    <div class="time-item"><span>Est. Arrival</span><strong>${data.arrivalDateTime || 'N/A'}</strong></div>
                </div>
            </section>
            <section class="passenger-bus-details">
                <div class="bus-meta"><span>${operatorLabel}:</span> <strong>${title}</strong></div>
                <div class="bus-meta"><span>${typeLabel}:</span> <strong>${typeValue}</strong></div>
                <h3>Passenger Details</h3>
                <table class="passenger-table">
                    <thead><tr><th>#</th><th>Name</th><th>Age / Gender</th><th>Seat No(s).</th><th>Status</th></tr></thead>
                    <tbody>${passengerRows}</tbody>
                </table>
            </section>
            <section class="fare-details">
                <div class="fare-breakdown">
                    <h3>Fare Details</h3>
                    <div class="fare-item"><span>Base Fare</span><span>₹ ${data.fare.base.toFixed(2)}</span></div>
                    <div class="fare-item"><span>Taxes & Fees</span><span>₹ ${data.fare.taxes.toFixed(2)}</span></div>
                    <div class="fare-total"><span>Total Amount Paid</span><strong>₹ ${data.fare.total.toFixed(2)}</strong></div>
                </div>
            </section>
            <footer class="ticket-footer"><h4>Important Information:</h4><ul><li>Please carry a valid photo ID for verification.</li><li>Please arrive at the boarding point at least 15 minutes before departure.</li><li>Contact Operator: <strong>${data.contact?.operator || 'N/A'}</strong> | Customer Care: <strong>${data.contact?.customerCare || 'N/A'}</strong></li></ul></footer>
        </div>
    `;
}

/**
 * Fetches booking data and displays it in a popup modal.
 * @param {string} bookingId - The MongoDB _id of the booking.
 * @param {string} bookingType - 'bus' or 'train'.
 */
window.showTicketModal = async function(bookingId, bookingType) {
    const modalOverlay = document.getElementById('ticket-modal-overlay');
    const modalBody = document.getElementById('ticket-modal-body');
    const modalDownloadBtn = document.getElementById('modal-download-btn');

    modalBody.innerHTML = '<p style="padding: 40px; text-align: center;">Loading ticket...</p>';
    modalOverlay.style.display = 'block';

    const endpoint = bookingType === 'bus' 
        ? `http://localhost:3000/api/bus-bookings/id/${bookingId}`
        : `http://localhost:3000/api/bookings/id/${bookingId}`;

    try {
        const response = await fetch(endpoint);
        if (!response.ok) throw new Error('Could not fetch booking details.');
        const bookingDetails = await response.json();
        
        bookingDetails.type = bookingType; 

        const ticketHtml = createTicketHTML(bookingDetails);
        modalBody.innerHTML = ticketHtml;

        modalDownloadBtn.onclick = () => {
            const ticketElement = modalBody.querySelector('.ticket-container');
            const pnr = bookingType === 'bus' ? bookingDetails.pnr : bookingDetails.bookingId;
            downloadTicketAsPDF(ticketElement, pnr);
        };

    } catch (error) {
        modalBody.innerHTML = `<p style="padding: 40px; text-align: center; color: red;">Failed to load ticket. ${error.message}</p>`;
    }
}

/**
 * Cancels a booking and updates the UI.
 * @param {string} pnr - The PNR to identify the card element.
 * @param {string} bookingType - 'bus' or 'train'.
 * @param {string} bookingId - The MongoDB _id of the booking.
 */
window.cancelBooking = async function(pnr, bookingType, bookingId) {
    if (!confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
        return;
    }

    const endpoint = bookingType === 'bus'
        ? `http://localhost:3000/api/bus-bookings/${bookingId}`
        : `http://localhost:3000/api/bookings/${bookingId}`;

    try {
        const response = await fetch(endpoint, { method: 'DELETE' });

        if (response.ok) {
            alert('Booking cancelled successfully!');
            const cardsToUpdate = document.querySelectorAll(`#${pnr}`);
            cardsToUpdate.forEach(card => {
                const statusElement = card.querySelector('.status');
                if (statusElement) {
                    statusElement.textContent = 'CANCELLED';
                    statusElement.classList.remove('booked');
                    statusElement.classList.add('cancelled');
                }
                card.querySelector('.cancel-btn')?.remove();
                const downloadButton = card.querySelector('.download-btn');
                if (downloadButton) downloadButton.disabled = true;
            });
        } else {
            const errorData = await response.json();
            alert(`Cancellation failed: ${errorData.message || 'Server error'}`);
        }
    } catch (error) {
        console.error('Cancellation request failed:', error);
        alert('Cancellation failed. Please check your connection and try again.');
    }
}

/**
 * Generates and downloads a PDF from an HTML element.
 * @param {HTMLElement} elementToDownload - The HTML element to convert to PDF.
 * @param {string} pnr - The PNR for the PDF filename.
 */
window.downloadTicketAsPDF = function(elementToDownload, pnr) {
    if (!elementToDownload) {
        console.error("Ticket element not found for download!");
        return;
    }
    const { jsPDF } = window.jspdf;

    html2canvas(elementToDownload, { scale: 2, useCORS: true }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`TravelBuddy-Ticket-${pnr}.pdf`);
    });
}

/**
 * Sets up event listeners for the modal and tabs.
 */
document.addEventListener('DOMContentLoaded', () => {
    const modalOverlay = document.getElementById('ticket-modal-overlay');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    if (modalCloseBtn) {
        modalCloseBtn.onclick = () => {
            modalOverlay.style.display = 'none';
        };
    }
    
    if (modalOverlay) {
        modalOverlay.onclick = (event) => {
            if (event.target === modalOverlay) {
                modalOverlay.style.display = 'none';
            }
        };
    }
});

/**
 * Switches between the 'Upcoming', 'Past', and 'All' tabs.
 * @param {Event} event - The click event.
 * @param {string} tabName - The name of the tab to open.
 */
window.openTab = function(event, tabName) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.style.display = "none");
    document.querySelectorAll(".tab-link").forEach(link => link.classList.remove("active"));
    document.getElementById(tabName).style.display = "block";
    event.currentTarget.classList.add("active");
}