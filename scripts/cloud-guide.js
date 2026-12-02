
// ========================================
// CLOUD GUIDE CAROUSEL
// ========================================

// Select elements
const cloudCarousel = document.querySelector("#cloud-carousel");
const cloudCards = document.querySelectorAll(".cloud-guide-card");

const backButton = document.querySelector("#cloud-back-button");
const nextButton = document.querySelector("#cloud-next-button");

// Track the current card
let currentCardIndex = 0;


// ========================================
// DISPLAY CLOUD CARD
// ========================================

function showCloudCard(index) {

    // Show the selected card and hide the others
    cloudCards.forEach((card, i) => {

        const isActive = i === index;

        card.hidden = !isActive;
        card.classList.toggle("active", isActive);

    });

    // Update button states
    backButton.disabled = index === 0;
    nextButton.disabled = index === cloudCards.length - 1;

    // Update current index
    currentCardIndex = index;

}


// ========================================
// NEXT BUTTON
// ========================================

nextButton.addEventListener("click", () => {

    if (currentCardIndex < cloudCards.length - 1) {

        showCloudCard(currentCardIndex + 1);

    }

});


// ========================================
// BACK BUTTON
// ========================================

backButton.addEventListener("click", () => {

    if (currentCardIndex > 0) {

        showCloudCard(currentCardIndex - 1);

    }

});


// ========================================
// INITIALIZE CAROUSEL
// ========================================

// Find the initially active card
const initialCardIndex = Array.from(cloudCards).findIndex(card =>
    card.classList.contains("active")
);

// Start with the active card, or the first card if none is marked active
showCloudCard(initialCardIndex >= 0 ? initialCardIndex : 0);
