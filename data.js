// window.addEventListener("DOMContentLoaded", function () {
//     const urlParams = new URLSearchParams(window.location.search);
//     const from = urlParams.get("from")?.toLowerCase();
//     const to = urlParams.get("to")?.toLowerCase();

//     const noMatchMsg = document.getElementById("no-matches");

//     // Wait for booking.js to render the cards
//     setTimeout(() => {
//         const cards = document.querySelectorAll(".bkcard1");
//         let anyVisible = false;

//         cards.forEach(card => {
//             const cardFrom = card.dataset.from?.toLowerCase() || "";
//             const cardTo = card.dataset.to?.toLowerCase() || "";

//             const matchFrom = from ? cardFrom.includes(from) : true;
//             const matchTo = to ? cardTo.includes(to) : true;

//             const isVisible = matchFrom && matchTo;
//             card.style.display = isVisible ? "block" : "none";

//             if (isVisible) {
//                 anyVisible = true;
//             }
//         });

//         // Show or hide the "No matching trains" message
//         noMatchMsg.style.display = anyVisible ? "none" : "block";
//     }, 100);
// });


window.addEventListener("DOMContentLoaded", function () {
    const urlParams = new URLSearchParams(window.location.search);
    const from = urlParams.get("from")?.toLowerCase();
    const to = urlParams.get("to")?.toLowerCase();
    const date = urlParams.get("date");

    const getDayIndex = (dateStr) => {
        const dateObj = new Date(dateStr);
        return dateObj.getDay(); // Sunday = 0, Monday = 1, ...
    };

    const selectedDayIndex = date ? getDayIndex(date) : null;

    setTimeout(() => {
        let matchCount = 0;

        document.querySelectorAll(".bkcard1").forEach(card => {
            const cardFrom = card.dataset.from?.toLowerCase() || "";
            const cardTo = card.dataset.to?.toLowerCase() || "";

            const matchFrom = from ? cardFrom.includes(from) : true;
            const matchTo = to ? cardTo.includes(to) : true;

            const runsonParagraph = card.querySelector(".runson");
            let matchesDay = true;

            if (selectedDayIndex !== null && runsonParagraph) {
                const spans = Array.from(runsonParagraph.querySelectorAll("span"));
                if (spans.length === 7) {
                    const daySpan = spans[selectedDayIndex];
                    matchesDay = daySpan.classList.contains("active-day");
                }
            }

            const shouldShow = matchFrom && matchTo && matchesDay;
            card.style.display = shouldShow ? "block" : "none";

            if (shouldShow) matchCount++;
        });

        // Show/hide "No trains" message
        const noMatchEl = document.getElementById("no-matches");
        if (noMatchEl) {
            noMatchEl.style.display = matchCount === 0 ? "block" : "none";
        }
    }, 100);
});
