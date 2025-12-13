// cabsuc.js

document.addEventListener('DOMContentLoaded', () => {
    // 1. Get the PNR of the booking we just made
    const pnr = localStorage.getItem('lastCabPnr');

    if (!pnr) {
        displayError("We couldn't find a booking reference. Please check 'My Bookings'.");
        return;
    }

    // 2. Fetch the confirmed booking from the server using the PNR
    fetchAndDisplayVoucher(pnr);
});

async function fetchAndDisplayVoucher(pnr) {
    try {
        const response = await fetch(`http://localhost:3000/api/cab-bookings/pnr/${pnr}`);
        if (!response.ok) {
            throw new Error('The confirmed booking could not be found on the server.');
        }
        const booking = await response.json();
        console.log('✅ Fetched confirmed booking from server:', booking);

        // 3. Populate the voucher with the confirmed data
        populateVoucher(booking);

        // 4. Make the download button work
        document.getElementById('download-btn').addEventListener('click', () => {
            downloadVoucherAsPDF(booking.pnr);
        });

    } catch (error) {
        console.error('❌ Error fetching final voucher:', error);
        displayError(error.message);
    } finally {
        // 5. Clean up the temporary PNR from localStorage
        localStorage.removeItem('lastCabPnr');
        // Also clean up old cab data
        localStorage.removeItem('selectedCab');
    }
}

function populateVoucher(booking) {
    document.getElementById('booking-id').textContent = booking.pnr;
    document.getElementById('payment-id').textContent = booking.bookingId;
    document.getElementById('passenger-name').textContent = booking.passengerDetails.name;
    document.getElementById('passenger-email').textContent = booking.passengerDetails.email;
    document.getElementById('passenger-mobile').textContent = booking.passengerDetails.mobile;
    document.getElementById('trip-route').textContent = `${booking.route.from} → ${booking.route.to}`;
    document.getElementById('pickup-date').textContent = new Date(booking.journeyDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    document.getElementById('cab-image').src = booking.cabDetails.imageUrl;
    document.getElementById('cab-model').textContent = booking.cabDetails.carModel;
    document.getElementById('cab-specs').textContent = booking.cabDetails.carType; // You might want to add more specs here
    document.getElementById('total-fare').textContent = `₹ ${Number(booking.fare.total).toLocaleString()}`;
}

function downloadVoucherAsPDF(pnr) {
    const voucherElement = document.getElementById('booking-voucher');
    const { jsPDF } = window.jspdf;
    html2canvas(voucherElement, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`TravelBuddy-Cab-Voucher-${pnr}.pdf`);
    });
}

function displayError(message) {
    document.querySelector('main').innerHTML = `
        <div style="text-align:center; padding: 50px;">
            <h2>Oops! Something went wrong.</h2>
            <p>${message}</p>
            <a href="travel.html" class="btn-secondary">Go to Homepage</a>
        </div>`;
}