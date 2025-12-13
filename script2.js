document.getElementById("to-station").addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault(); // prevent form submission
    document.getElementById("date-input").focus();
    // Optional: open the calendar too
    toggleCalendar();
  }
});
//swapping
document.addEventListener("DOMContentLoaded", function () {
  console.log("✅ DOM is ready!");

  const swapButton = document.getElementById("swap-btn");
  const fromInput = document.getElementById("from-station");
  const toInput = document.getElementById("to-station");

  if (swapButton && fromInput && toInput) {
    swapButton.addEventListener("click", function () {
      const temp = fromInput.value;
      fromInput.value = toInput.value;
      toInput.value = temp;
    });
  }
});

function getQueryParams() {
  const urlParams = new URLSearchParams(window.location.search);
  return {
    from: urlParams.get('from')?.toLowerCase() || "",
    to: urlParams.get('to')?.toLowerCase() || ""
  };
}

function filterTrainsFromQuery() {
  const { from, to } = getQueryParams();

  const cards = document.querySelectorAll(".bookingcards");

  cards.forEach(card => {
    const fromText = card.querySelector(".stationf")?.textContent.toLowerCase() || "";
    const toText = card.querySelector(".stationto")?.textContent.toLowerCase() || "";

    const matchFrom = fromText.includes(from);
    const matchTo = toText.includes(to);

    if ((from === "" || matchFrom) && (to === "" || matchTo)) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });
}

// Run this when booking page loads
window.onload = filterTrainsFromQuery;
