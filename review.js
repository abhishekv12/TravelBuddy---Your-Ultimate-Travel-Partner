const reviewData = JSON.parse(localStorage.getItem("reviewData"));
if (reviewData) {
    document.getElementById("train-info").innerHTML = `
            <h3>${reviewData.trainName}</h3>
            <p>${reviewData.departure} → ${reviewData.arrival}</p>
            <p>Class: <strong>${reviewData.selectedClass}</strong></p>
        `;

    document.getElementById("passenger-info").innerHTML = reviewData.passengers.map((p, i) => `
            <p><strong>${i + 1}.</strong> ${p.name} | ${p.age} yrs | ${p.gender} | ${p.nationality} | ${p.berth}</p>
        `).join("");

    document.getElementById("fare-info").innerHTML = `Total Fare: ₹ ${reviewData.totalFare.toFixed(2)}`;
} else {
    document.body.innerHTML = "<p>No data available.</p>";
}


document.getElementById("continueBtn").addEventListener("click", () => {
    const passengerRows = document.querySelectorAll(".passenger-row");
    const passengers = [];

    passengerRows.forEach(row => {
        const name = row.querySelector(".name").value.trim();
        const age = row.querySelector(".age").value.trim();
        const gender = row.querySelector(".gen").value;
        const nationality = row.querySelector(".desh").value;
        const berth = row.querySelector(".Berth").value;

        if (name && age) {
            passengers.push({ name, age: parseInt(age), gender, country, berth });
        }
    });

    const summary = JSON.parse(localStorage.getItem("trainSummary"));

    if (summary) {
        const totalFare = passengers.length * (summary.fare || 0);
        const bookingData = { ...summary, passengers, totalFare };
        localStorage.setItem("reviewData", JSON.stringify(bookingData));
        window.location.href = "review.html";
    } else {
        alert("Train details missing.");
    }
});
