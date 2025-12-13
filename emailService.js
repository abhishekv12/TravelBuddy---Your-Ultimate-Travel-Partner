// emailService.js

const nodemailer = require('nodemailer');

// 1. Configure the transporter using your email credentials
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'travelbuddybookings@gmail.com',       // Your Gmail address
        pass: 'hufpmqqeqtovgfjx' // Your generated App Password
    }
});

// 2. Create the function to send the email
async function sendBookingConfirmationEmail(bookingData) {
    const passengerEmail = bookingData.passengerDetails.email;
    const passengerName = bookingData.passengerDetails.name;
    
    // Use the HTML template you created
    const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Your Flight Booking Confirmation</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f7f9; color: #333;">
        <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 8px;">
            <tr><td align="center" style="padding: 20px 0; border-bottom: 1px solid #dee2e6;"><img src="${bookingData.flightDetails.logo}" alt="Airline Logo" height="30"></td></tr>
            <tr>
                <td style="padding: 30px;">
                    <h1 style="font-size: 24px; color: #0A2540;">Your Booking is Confirmed!</h1>
                    <p style="font-size: 16px;">Hi ${passengerName},</p>
                    <p style="font-size: 16px;">Your flight itinerary is confirmed. We wish you a safe journey.</p>
                    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 20px 0; border: 1px solid #dee2e6; border-radius: 8px;">
                        <tr>
                            <td style="padding: 15px; border-bottom: 1px solid #dee2e6;">
                                <span style="font-size: 14px; color: #5A6573;">PNR</span><br>
                                <strong style="font-size: 18px; color: #00529B;">${bookingData.pnr}</strong>
                            </td>
                            <td style="padding: 15px; border-bottom: 1px solid #dee2e6;">
                                <span style="font-size: 14px; color: #5A6573;">TOTAL FARE</span><br>
                                <strong style="font-size: 18px;">₹ ${bookingData.fare.total.toLocaleString('en-IN')}</strong>
                            </td>
                        </tr>
                    </table>
                    <h2 style="font-size: 20px; color: #0A2540; border-bottom: 2px solid #00529B; padding-bottom: 5px;">Flight Itinerary</h2>
                    <p>${bookingData.flightDetails.airline} - ${bookingData.flightDetails.flightNo}</p>
                    <p><strong>Date:</strong> ${new Date(bookingData.journeyDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p><strong>From:</strong> ${bookingData.departure.city} (${bookingData.departure.time})</p>
                    <p><strong>To:</strong> ${bookingData.arrival.city} (${bookingData.arrival.time})</p>
                    <p><strong>Seat:</strong> ${bookingData.addOns.seat}</p>
                </td>
            </tr>
            <tr><td align="center" style="padding: 20px; font-size: 12px; color: #888;">&copy; 2025 TravelBuddy. All rights reserved.</td></tr>
        </table>
    </body>
    </html>`;

    // 3. Define the email options
    const mailOptions = {
        from: '"TravelBuddy" <your-email@gmail.com>',
        to: passengerEmail,
        subject: `Your TravelBuddy Flight to ${bookingData.arrival.city} is Confirmed! (PNR: ${bookingData.pnr})`,
        html: emailHtml
    };

    // 4. Send the email
    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Confirmation email sent to ${passengerEmail}`);
    } catch (error) {
        console.error(`❌ Error sending email:`, error);
    }
}

async function sendTrainConfirmationEmail(bookingData) {
    const passengerEmail = bookingData.contactDetails.email;
    const passengerName = bookingData.passengers[0].name;

    const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head><title>Your Train Booking Confirmation</title></head>
    <body style="font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f4f7f9;">
        <table align="center" width="100%" style="max-width: 600px; background-color: #fff; border-radius: 8px; padding: 20px;">
            <tr><td align="center" style="padding-bottom: 20px; border-bottom: 1px solid #eee;"><h2>Booking Confirmed!</h2></td></tr>
            <tr>
                <td style="padding-top: 20px;">
                    <p>Hi ${passengerName},</p>
                    <p>Your train ticket for your journey to ${bookingData.to} is confirmed. Please find the details below.</p>
                    <hr>
                    <h3>Itinerary Details</h3>
                    <p><strong>PNR:</strong> ${bookingData.bookingId}</p>
                    <p><strong>Train:</strong> ${bookingData.trainName}</p>
                    <p><strong>Date:</strong> ${new Date(bookingData.journeyDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p><strong>From:</strong> ${bookingData.from} (${bookingData.departureTime})</p>
                    <p><strong>To:</strong> ${bookingData.to} (${bookingData.arrivalTime})</p>
                    <p><strong>Class:</strong> ${bookingData.selectedClass}</p>
                    <hr>
                    <h3>Passenger Details</h3>
                    <table width="100%" cellpadding="5" style="border-collapse: collapse;">
                        <tr style="background-color:#eee;">
                            <th style="text-align:left;">Name</th>
                            <th style="text-align:left;">Age</th>
                            <th style="text-align:left;">Gender</th>
                            <th style="text-align:left;">Status</th>
                        </tr>
                        ${bookingData.passengers.map(p => `
                            <tr>
                                <td>${p.name}</td>
                                <td>${p.age}</td>
                                <td>${p.gender}</td>
                                <td>${p.seatInfo}</td>
                            </tr>
                        `).join('')}
                    </table>
                    <hr>
                    <p style="text-align:right;"><strong>Total Fare:</strong> ₹ ${bookingData.totalFareWithFee.toFixed(2)}</p>
                </td>
            </tr>
        </table>
    </body>
    </html>`;

    const mailOptions = {
        from: '"TravelBuddy" <your-email@gmail.com>',
        to: passengerEmail, // This will now have the correct email address
        subject: `Your TravelBuddy Train Ticket to ${bookingData.to} is Confirmed! (PNR: ${bookingData.bookingId})`,
        html: emailHtml
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Confirmation email sent to ${passengerEmail}`);
    } catch (error) {
        console.error(`❌ Error sending train email:`, error);
    }
}

async function sendBusConfirmationEmail(bookingData) {
    // Assumes the primary contact email is stored in bookingData.contactDetails.email
    const passengerEmail = bookingData.contactDetails.email; 
    // Assumes the first passenger in the list is the primary traveler
    const passengerName = bookingData.passengers[0].name;

    const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Your Bus Booking Confirmation</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f7f9; color: #333;">
        <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <tr>
                <td align="center" style="padding: 20px 0; border-bottom: 1px solid #dee2e6;">
                    <h1 style="font-size: 24px; color: #0A2540; margin:0;">Bus Booking Confirmed! 🚌</h1>
                </td>
            </tr>
            <tr>
                <td style="padding: 30px;">
                    <p style="font-size: 16px;">Hi ${passengerName},</p>
                    <p style="font-size: 16px;">Your bus ticket for your journey to <strong>${bookingData.to}</strong> is confirmed. We wish you a comfortable and safe trip.</p>
                    
                    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 20px 0; border: 1px solid #dee2e6; border-radius: 8px;">
                        <tr>
                            <td style="padding: 15px; border-bottom: 1px solid #dee2e6;">
                                <span style="font-size: 14px; color: #5A6573;">PNR</span><br>
                                <strong style="font-size: 18px; color: #00529B;">${bookingData.pnr}</strong>
                            </td>
                            <td style="padding: 15px; border-bottom: 1px solid #dee2e6; text-align: right;">
                                <span style="font-size: 14px; color: #5A6573;">TOTAL FARE</span><br>
                                <strong style="font-size: 18px;">₹ ${bookingData.totalFare.toLocaleString('en-IN')}</strong>
                            </td>
                        </tr>
                    </table>

                    <h2 style="font-size: 20px; color: #0A2540; border-bottom: 2px solid #00529B; padding-bottom: 5px;">Itinerary Details</h2>
                    <p><strong>Bus Operator:</strong> ${bookingData.busName}</p>
                    <p><strong>Date:</strong> ${new Date(bookingData.journeyDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p><strong>From:</strong> ${bookingData.from} (Departure: ${bookingData.departureTime})</p>
                    <p><strong>To:</strong> ${bookingData.to} (Arrival: ${bookingData.arrivalTime})</p>
                    
                    <h2 style="font-size: 20px; color: #0A2540; border-bottom: 2px solid #00529B; padding-bottom: 5px; margin-top: 30px;">Passenger Details</h2>
                    <table width="100%" cellpadding="8" style="border-collapse: collapse; margin-top: 10px;">
                        <tr style="background-color:#f2f2f2;">
                            <th style="text-align:left; padding: 8px; border-bottom: 1px solid #ddd;">Name</th>
                            <th style="text-align:left; padding: 8px; border-bottom: 1px solid #ddd;">Age</th>
                            <th style="text-align:left; padding: 8px; border-bottom: 1px solid #ddd;">Seat</th>
                        </tr>
                        ${bookingData.passengers.map(p => `
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #ddd;">${p.name}</td>
                                <td style="padding: 8px; border-bottom: 1px solid #ddd;">${p.age}</td>
                                <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>${p.seatNumber || 'N/A'}</strong></td>
                            </tr>
                        `).join('')}
                    </table>
                </td>
            </tr>
            <tr>
                <td align="center" style="padding: 20px; font-size: 12px; color: #888; background-color: #f2f2f2; border-bottom-left-radius: 8px; border-bottom-right-radius: 8px;">
                    &copy; ${new Date().getFullYear()} TravelBuddy. All rights reserved.
                </td>
            </tr>
        </table>
    </body>
    </html>`;

    const mailOptions = {
        from: '"TravelBuddy" <travelbuddybookings@gmail.com>', // Your sender email
        to: passengerEmail,
        subject: `Your TravelBuddy Bus Ticket to ${bookingData.to} is Confirmed! (PNR: ${bookingData.pnr})`,
        html: emailHtml
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`✅ Bus confirmation email sent to ${passengerEmail}`);
    } catch (error) {
        console.error(`❌ Error sending bus email:`, error);
    }
}
// Export the function so you can use it in your main server file
module.exports = { sendBookingConfirmationEmail , sendTrainConfirmationEmail,sendBusConfirmationEmail};
