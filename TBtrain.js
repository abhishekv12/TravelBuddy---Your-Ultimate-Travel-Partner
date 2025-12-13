// --- Stations Data (Global Scope) ---
const stations = [
    "LOKMANYATILAK T - LTT (MUMBAI)", "MUMBAI CENTRAL - MMCT (MUMBAI)",
    "DADAR(DR)- MUMBAI", "C SHIVAJI MAH T - CSMT (MUMBAI)",
    "BANDRA TERMINUS (BDTS)- MUMBAI", "PUNE JN(PUNE)", "NASHIK (NK)- MH",
    "BHOPAL (BPL)-MP", "INDORE JN(INDB)", "JABALPUR - (JBP)-MP", "UJJAIN JN - UJN",
    "VRINDAVAN (VDN)-UP", "MATHURA JN - MTJ (MATHURA)", "AYODHYA DHAM JN - AY ", "AYODHYA CANTT - AYC ",
    "VARANASI (VNS)-UP", "BANARAS (BSB)-UP", "BHADOHI - BOY", "MIRZAPUR (MZP)-UP",
    "PRAYAGRAJ JN(PYJ) -UP", "MADGOAN (MDO) -GOA", "DELHI - DLI (NEW DELHI)",
    "AHMEDABAD JN - ADI (GUJRAT)", "VERAVAL - VRL(GUJRAT)", "RAJKOT JN -(GUJRAT)",
    "BENGALURU CANT - BNC(KARNATAKA)", "HYDERABAD - HYB (SECUNDERABAD)",
    "PURI - PURI (ODISHA)", "DIBRUGARH - DBRG(ASSAM)", "KOLKATA - KOAA(Howrah / Kolkata)",
    "KOTA JN KOTA(RAJASTHAN)", "RAMESWARAM - RMM (TAMIL NADU)", "JHANSI -(JNI)MP", "PATNA JN(PTN) -BIHAR", "AMRITSAR JN - ASR (AMRITSAR)"
];

// --- Function for Station Suggestions (Called by onkeyup in HTML) ---
function suggestStations(field) {
    const input = document.getElementById(`${field}-station`);
    const suggestionsList = document.getElementById(`${field}-suggestions`);

    suggestionsList.innerHTML = ''; // Clear previous suggestions

    if (!input.value) {
        suggestionsList.style.display = 'none';
        return;
    }

    const filteredStations = stations.filter(station =>
        station.toLowerCase().includes(input.value.toLowerCase())
    );

    if (filteredStations.length === 0) {
        suggestionsList.style.display = 'none';
        return;
    }

    filteredStations.forEach(station => {
        const li = document.createElement('li');
        li.textContent = station;
        li.onclick = function () {
            input.value = station;
            suggestionsList.innerHTML = '';
            suggestionsList.style.display = 'none';
        };
        suggestionsList.appendChild(li);
    });

    suggestionsList.style.display = 'block';
}


// --- All event listeners go inside ONE DOMContentLoaded listener ---
document.addEventListener("DOMContentLoaded", function () {

    // --- Logic for Search Button ---
    const searchBtn = document.querySelector(".search");
    if (searchBtn) {
        searchBtn.addEventListener("click", function () {
            const fromInput = document.getElementById("from-station");
            const toInput = document.getElementById("to-station");
            const dateInput = document.getElementById("date-input");

            const from = fromInput?.value?.trim();
            const to = toInput?.value?.trim();
            const date = dateInput?.value;

            if (from && to && date) {
                const queryString = `trainbooking.html?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}`;
                window.location.href = queryString;
            } else {
                alert("Please fill all fields before searching.");
            }
        });
    }

    // --- Logic for Swap Button ---
    const swapBtn = document.querySelector('.swap-btn');
    if (swapBtn) {
        swapBtn.addEventListener('click', () => {
            const fromInput = document.getElementById('from-station');
            const toInput = document.getElementById('to-station');

            // Swap the values
            const tempValue = fromInput.value;
            fromInput.value = toInput.value;
            toInput.value = tempValue;
        });
    }
    
    // --- Logic to close suggestion lists when clicking outside ---
    document.addEventListener('click', function (event) {
        const fromInput = document.getElementById('from-station');
        const toInput = document.getElementById('to-station');
        const suggestionsListFrom = document.getElementById('from-suggestions');
        const suggestionsListTo = document.getElementById('to-suggestions');

        if (suggestionsListFrom && !fromInput.contains(event.target) && !suggestionsListFrom.contains(event.target)) {
            suggestionsListFrom.style.display = 'none';
        }

        if (suggestionsListTo && !toInput.contains(event.target) && !suggestionsListTo.contains(event.target)) {
            suggestionsListTo.style.display = 'none';
        }
    });

});