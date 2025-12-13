const paymentId = localStorage.getItem("paymentId");
if (paymentId) {
    document.getElementById("paymentId").textContent = paymentId;
}

const summary = JSON.parse(localStorage.getItem("trainSummary"));
const passengers = JSON.parse(localStorage.getItem("passengerDetails"));

function generatePNR() {
    return Math.floor(1000000000 + Math.random() * 9000000000);
}

if (summary && passengers) {
    document.getElementById("pnr").textContent = generatePNR();
    document.getElementById("train").textContent = summary.trainName;
    function extractDetails(text) {
        const parts = text.split("|").map(p => p.trim());
        return {
            time: parts[0] || "",
            station: parts[1] || "",
            date: parts[2] || ""
        };
    }

    const fromDetails = extractDetails(summary.departure);
    const toDetails = extractDetails(summary.arrival);

    // Set FROM details
    document.getElementById("from").textContent = fromDetails.station;
    document.getElementById("fromTime").textContent = fromDetails.time;
    document.getElementById("fromDate").textContent = fromDetails.date;
    document.getElementById("from-Date").textContent = fromDetails.date;


    // Set TO details
    document.getElementById("to").textContent = toDetails.station;
    // document.getElementById("toTime").textContent = toDetails.time;
    document.getElementById("toDate").textContent = toDetails.date;

    // Still keep boarding name as station only if needed
    document.querySelector(".board").textContent = fromDetails.station;


    document.getElementById("tclass").textContent = summary.selectedClass;

    const totalPassengers = passengers.length;
    const baseFare = summary.fare * totalPassengers;
    const convenienceFee = 17.70;
    const finalFare = baseFare + convenienceFee;

    document.getElementById("ticketFare").textContent = baseFare.toFixed(2);
    document.getElementById("conFee").textContent = convenienceFee.toFixed(2);
    document.getElementById("totalFare").textContent = finalFare.toFixed(2);

    const classToCoachPrefix = {
        "Sleeper (SL)": "S",
        "AC 3 Tier (3A)": "B",
        "AC 2 Tier (2A)": "A",
        "AC 3 Economy (3E)": "BE",
        "AC First Class (1A)": "H"
    };

    const selectedClass = summary.selectedClass;
    const coachBase = classToCoachPrefix[selectedClass] || "S"; // default to Sleeper if unknown

    const berthTypes = ["LowerBerth", "MiddleBerth", "UpperBerth", "SideLower", "SideUpper"];
    const usedSeats = new Set();

    document.getElementById("passengerTable").innerHTML = passengers.map((p, i) => {
        let coachNumber = Math.floor(1 + Math.random() * 2); // e.g., 1 or 2 (S1/S2, A1/A2)
        let seat = Math.floor(1 + Math.random() * 72);
        let seatIdentifier, fullCoach;

        do {
            fullCoach = `${coachBase}${coachNumber}`;
            seat = Math.floor(1 + Math.random() * 72);
            seatIdentifier = `${fullCoach}/${seat}`;
        } while (usedSeats.has(seatIdentifier));

        usedSeats.add(seatIdentifier);
        const berth = berthTypes[Math.floor(Math.random() * berthTypes.length)];

        return `<tr>
        <td>${i + 1}</td>
        <td>${p.name.toUpperCase()}</td>
        <td>${p.age}</td>
        <td>${p.gender}</td>
        <td>${seatIdentifier} /${berth}</td>
    </tr>`;
    }).join("");

}

document.getElementById("print").addEventListener("click", function () {
    const ticket = document.getElementById("ticket");

    html2canvas(ticket).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jspdf.jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const imgWidth = pageWidth;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        let y = 0;

        if (imgHeight > pageHeight) {
            // Split across multiple pages if needed
            let position = 0;
            while (position < imgHeight) {
                pdf.addImage(imgData, 'PNG', 0, y, imgWidth, imgHeight);
                position += pageHeight;
                if (position < imgHeight) pdf.addPage();
            }
        } else {
            pdf.addImage(imgData, 'PNG', 0, y, imgWidth, imgHeight);
        }

        pdf.save("ticket.pdf");
    });
});
