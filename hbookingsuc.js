document.addEventListener('DOMContentLoaded', () => {
    // Read the booking details from localStorage
    const bookingDetails = JSON.parse(localStorage.getItem('bookingConfirmation'));
    
    if (!bookingDetails) {
        // If no details are found, show an error
        document.querySelector('.container').innerHTML = `
            <div class="confirmation-header">
                <h1>Oops! Something went wrong.</h1>
                <p>We couldn't find your booking details. This can happen if the page is reloaded.</p>
                <a href="travel.html" class="btn-secondary" style="margin-top: 1rem; display: inline-block;">Go to Homepage</a>
            </div>`;
        return;
    }

    // --- 🚀 NEW: FUNCTION TO SAVE BOOKING TO THE DATABASE ---
    const saveBookingToDatabase = async (details) => {
        // Get the logged-in user to add userId to the booking
        const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
        if (!loggedInUser || !loggedInUser.uid) {
            console.error("User not logged in. Cannot save booking.");
            return; // Exit if no user is found
        }

        // Prepare the data payload to match your Mongoose Schema exactly
        const bookingPayload = {
            userId: loggedInUser.uid,
            bookingId: details.payment.bookingId,
            paymentId: details.payment.paymentId,
            hotel: details.hotel,
            room: details.room,
            dates: details.dates,
            guest: details.guest,
            payment: {
                totalAmount: details.payment.totalAmount
            }
        };

        try {
            const response = await fetch('http://localhost:3000/api/hotel-bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bookingPayload),
            });

            if (!response.ok) {
                // If server responds with an error, throw an error to be caught by the catch block
                throw new Error('Failed to save booking to the database.');
            }

            const result = await response.json();
            console.log('Booking saved successfully:', result);

            // IMPORTANT: Only clear localStorage after a successful save
            localStorage.removeItem('bookingConfirmation');

        } catch (error) {
            console.error('Error saving booking:', error);
            // Optionally, you can inform the user that there was an issue saving their booking
            // but their payment was successful.
        }
    };

    // --- Call the new function to save the data ---
    saveBookingToDatabase(bookingDetails);


    // Populate the voucher with the booking details (Your existing code)
    document.getElementById('booking-id').textContent = bookingDetails.payment.bookingId;
    document.getElementById('payment-id').textContent = bookingDetails.payment.paymentId;
    document.getElementById('hotel-image').src = bookingDetails.hotel.image;
    document.getElementById('hotel-name').textContent = bookingDetails.hotel.name;
    document.getElementById('hotel-address').textContent = bookingDetails.hotel.address;
    
    // Check if rating exists before trying to display it
    if (bookingDetails.hotel.rating) {
        document.getElementById('hotel-rating').innerHTML = '★'.repeat(Math.floor(bookingDetails.hotel.rating)) + '☆'.repeat(5 - Math.floor(bookingDetails.hotel.rating));
    }

    document.getElementById('guest-name').textContent = bookingDetails.guest.name;
    document.getElementById('checkin-date').textContent = new Date(bookingDetails.dates.checkin.replace(/-/g, '/')).toDateString();
    document.getElementById('checkout-date').textContent = new Date(bookingDetails.dates.checkout.replace(/-/g, '/')).toDateString();
    document.getElementById('total-nights').textContent = bookingDetails.dates.nights;

    document.getElementById('room-type').textContent = bookingDetails.room.type;
    document.getElementById('room-inclusions').innerHTML = bookingDetails.room.inclusions.map(item => `<li><i class="fa-solid fa-check"></i> ${item}</li>`).join('');
    
    document.getElementById('total-amount').textContent = `₹${bookingDetails.payment.totalAmount.toLocaleString('en-IN')}`;

    // Generate QR Code
    const qrData = `BookingID: ${bookingDetails.payment.bookingId}, Name: ${bookingDetails.guest.name}`;
    document.getElementById('qr-code').src = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(qrData)}`;

    // Handle the download button click
    const downloadBtn = document.getElementById('download-btn');
    downloadBtn.addEventListener('click', () => {
        const voucher = document.getElementById('booking-voucher');
        html2canvas(voucher, { scale: 2 }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`TravelBuddy-Voucher-${bookingDetails.payment.bookingId}.pdf`);
        });
    });

    // NOTE: I moved this line into the saveBookingToDatabase function
    // to prevent data loss if the API call fails.
    // localStorage.removeItem('bookingConfirmation'); 
});