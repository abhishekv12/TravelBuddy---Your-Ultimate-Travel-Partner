// bookingUtils.js

/**
 * Creates a consistent, unique key for storing booked seats in localStorage.
 * ALWAYS use this function to ensure locking and unlocking keys match.
 * @param {object} flight - The flight object. Must have flightNo, from, and to properties.
 * @param {string} dateString - The date of the journey in "YYYY-MM-DD" format.
 * @returns {string} The unique key for localStorage.
 */
export function generateFlightSeatKey(flight, dateString) {
    if (!flight || !flight.flightNo || !flight.from || !flight.to || !dateString) {
        console.error("Cannot generate flight seat key: Missing data.", { flight, dateString });
        return null;
    }
    // Ensure the date is in the correct YYYY-MM-DD format without time information
    const cleanDate = dateString.split('T')[0];
    return `${flight.flightNo}_${flight.from}_${flight.to}_${cleanDate}`;
}