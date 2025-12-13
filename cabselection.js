// cabselection.js

document.addEventListener('DOMContentLoaded', () => {
    const cabListSection = document.getElementById('cab-list');
    const routeInfoElement = document.querySelector('.route-info h2');
    const pickupInfoElement = document.querySelector('.route-info p'); 

    const queryParams = new URLSearchParams(window.location.search);
    const origin = queryParams.get('from') || 'Unknown Origin';
    const destination = queryParams.get('to') || 'Unknown Destination';
    const date = queryParams.get('date') || 'No Date';

    const API_URL = `http://localhost:3000/api/cabs?destination=${encodeURIComponent(destination)}`;

    routeInfoElement.textContent = `${origin.split(',')[0]} → ${destination.split(',')[0]}`;
    pickupInfoElement.textContent = `Pickup: ${date} | One Way`;

    function createCabCard(cab) {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'cab-card';
        if (cab.isRecommended) {
            cardDiv.classList.add('recommended');
        }

        if (cab.isRecommended) {
            const badge = document.createElement('div');
            badge.className = 'recommend-badge';
            badge.textContent = 'Recommended';
            cardDiv.appendChild(badge);
        }

        const imageDiv = document.createElement('div');
        imageDiv.className = 'cab-image';
        const image = document.createElement('img');
        image.src = cab.imageUrl;
        image.alt = `${cab.carModel} Car`;
        imageDiv.appendChild(image);
        cardDiv.appendChild(imageDiv);

        const detailsDiv = document.createElement('div');
        detailsDiv.className = 'cab-details';
        const h4 = document.createElement('h4');
        h4.textContent = cab.carModel;
        const modelsPara = document.createElement('p');
        modelsPara.className = 'models';
        modelsPara.textContent = cab.carType;
        detailsDiv.appendChild(h4);
        detailsDiv.appendChild(modelsPara);

        const specsDiv = document.createElement('div');
        specsDiv.className = 'specs';
        const userSpan = document.createElement('span');
        userSpan.innerHTML = `<img src="svgs/user-icon.svg" alt="User Icon"> ${cab.capacity.seats} Seater`;
        const acSpan = document.createElement('span');
        acSpan.innerHTML = `<img src="svgs/ac-icon.svg" alt="AC Icon"> AC`;
        const bagsSpan = document.createElement('span');
        bagsSpan.innerHTML = `<img src="svgs/bag-icon.svg" alt="Bag Icon"> ${cab.capacity.bags} Bag${cab.capacity.bags > 1 ? 's' : ''}`;
        specsDiv.appendChild(userSpan);
        specsDiv.appendChild(acSpan);
        specsDiv.appendChild(bagsSpan);
        detailsDiv.appendChild(specsDiv);

        const inclusionsList = document.createElement('ul');
        inclusionsList.className = 'inclusions';
        cab.inclusions.forEach(inclusion => {
            const listItem = document.createElement('li');
            const icon = inclusion.includes('cancellation') ? (inclusion.startsWith('Free') ? '✔️' : '❌') : '✔️';
            listItem.textContent = `${icon} ${inclusion}`;
            inclusionsList.appendChild(listItem);
        });
        detailsDiv.appendChild(inclusionsList);
        cardDiv.appendChild(detailsDiv);

        const pricingDiv = document.createElement('div');
        pricingDiv.className = 'cab-pricing';
        const priceH3 = document.createElement('h3');
        priceH3.textContent = `₹ ${cab.pricing.basePrice.toLocaleString()}`;
        const extraKmPara = document.createElement('p');
        extraKmPara.textContent = `Extra km @ ₹${cab.pricing.extraKmRate}/km`;
        const selectButton = document.createElement('button');
        selectButton.className = 'select-cab-btn';
        selectButton.textContent = 'Select Cab';

        // --- ✨ MODIFIED CLICK LOGIC FOR IMMEDIATE REDIRECT ---
        selectButton.addEventListener('click', () => {
            // 1. Save the selected cab's data to localStorage
            localStorage.setItem('selectedCab', JSON.stringify(cab));
            console.log('Selected Cab:', cab); // For testing

            // 2. Get the current search parameters to pass them to the next page
            const searchParams = new URLSearchParams(window.location.search).toString();

            // 3. Immediately redirect to the passenger details page
            window.location.href = `cabpassenger.html?${searchParams}`;
        });

        pricingDiv.appendChild(priceH3);
        pricingDiv.appendChild(extraKmPara);
        pricingDiv.appendChild(selectButton);
        cardDiv.appendChild(pricingDiv);

        return cardDiv;
    }

    async function fetchAndRenderCabs() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            const cabs = await response.json();

            cabListSection.innerHTML = '';

            if (cabs.length === 0) {
                cabListSection.innerHTML = '<p>No cabs found for this route. Please try a different destination.</p>';
                return;
            }

            cabs.forEach(cab => {
                const cabCard = createCabCard(cab);
                cabListSection.appendChild(cabCard);
            });

        } catch (error) {
            console.error("Could not fetch cab data:", error);
            cabListSection.innerHTML = '<p>Sorry, we could not load the cab listings. Please try again later.</p>';
        }
    }

    fetchAndRenderCabs();
});