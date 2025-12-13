const bar = document.querySelector(".bar");
const drawer = document.querySelector(".drawer");
const cancel = document.querySelector(".cancel");
const overlay = document.querySelector(".overlay");

// Open drawer
bar.addEventListener("click", () => {
  drawer.classList.add("active");
  overlay.classList.add("active");
});

// Close drawer on cancel click
cancel.addEventListener("click", () => {
  drawer.classList.remove("active");
  overlay.classList.remove("active");
});

// Close drawer on overlay click
overlay.addEventListener("click", () => {
  drawer.classList.remove("active");
  overlay.classList.remove("active");
});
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
  "KOTA JN KOTA(RAJASTHAN)", "RAMESWARAM - RMM (TAMIL NADU)", "JHANSI -(JNI)MP", "PATNA JN(PTN) -BIHAR", "AMRITSAR JN - ASR (AMRITSAR)","HAZRAT NIZAMUDDIN - NZM(Delhi)"
];
// --- Navbar Menu Handling ---
function toggleMenu() {
  document.querySelector('.navbar').classList.toggle('active');
}

// --- Login Form Handling ---
const login = document.querySelector(".login");

login.addEventListener('click', showLoginForm);

function showForm(formId) {
  document.querySelectorAll(".form").forEach(form => form.classList.remove("active"));
  document.getElementById(formId).classList.add("active");
}

// --- Station Suggestion Handling ---
function suggestStations(field) {
  const input = document.getElementById(`${field}-station`);
  const suggestionsList = document.getElementById(`${field}-suggestions`);

  suggestionsList.innerHTML = '';  // Clear previous suggestions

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

// --- Handle Clicks Outside to Close Suggestions ---
document.addEventListener('click', function (event) {
  const fromInput = document.getElementById('from-station');
  const toInput = document.getElementById('to-station');
  const suggestionsListFrom = document.getElementById('from-suggestions');
  const suggestionsListTo = document.getElementById('to-suggestions');

  if (!fromInput.contains(event.target) && !suggestionsListFrom.contains(event.target)) {
    suggestionsListFrom.style.display = 'none';
  }

  if (!toInput.contains(event.target) && !suggestionsListTo.contains(event.target)) {
    suggestionsListTo.style.display = 'none';
  }
});


function redirectToLogin() {
  window.location.href = "loginpage/index.php";
}

function redirectToLogin() {
  if (!isLoggedIn) {
    window.location.href = "loginpage/index.php";
  }
}

document.addEventListener("DOMContentLoaded", function () {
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
        // Redirect with query parameters
        const queryString = `bookingpage.html?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}`;
        window.location.href = queryString;
      } else {
        alert("Please fill all fields before searching.");
      }
    });
  } else {
    console.log("Search button not found");
  }
});


// Populate dropdowns
function populateStations() {
  const fromSelect = document.getElementById("fromStation");
  const toSelect = document.getElementById("toStation");

  stations.forEach(station => {
    const optionFrom = document.createElement("option");
    optionFrom.value = station;
    optionFrom.textContent = station;
    fromSelect.appendChild(optionFrom);

    const optionTo = document.createElement("option");
    optionTo.value = station;
    optionTo.textContent = station;
    toSelect.appendChild(optionTo);
  });
}

populateStations();

// Handle form submission


document.querySelectorAll('.bx1, .bx2, .bx3, .bx4, .bx5').forEach(box => {
  box.addEventListener('click', () => {
    document.querySelectorAll('.bx1, .bx2, .bx3, .bx4, .bx5').forEach(b => {
      b.classList.remove('selected');
    });
    box.classList.add('selected');
    selectedBox = box;
  });
});

function validateForm() {
  const from = document.getElementById("from-station").value.trim();
  const to = document.getElementById("to-station").value.trim();
  const date = document.getElementById("date-input").value.trim(); 

  if (!from || !to) {
    alert("Please fill in both stations.");
    return false;
  }

  if (date === "") {
    document.getElementById("date-input").focus();
    toggleCalendar(); 
    return false;
  }
  
  return true;
}
