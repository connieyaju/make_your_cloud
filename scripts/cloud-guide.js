
// ========================================
// CLOUD GUIDE — STACKED CAROUSEL
// ========================================

const cloudCarousel = document.querySelector("#cloud-carousel");
const carouselStage = document.querySelector(".cloud-carousel-stage");

const cloudCards = Array.from(
    document.querySelectorAll(".cloud-guide-card")
);

const indicators = document.querySelector(
    "#cloud-carousel-indicators"
);

let currentCardIndex = 0;


// ========================================
// CREATE INDICATOR DOTS
// ========================================

indicators.innerHTML = "";

cloudCards.forEach((card, index) => {

    const dot = document.createElement("button");

    dot.type = "button";

    dot.setAttribute(
        "aria-label",
        `Show ${card.querySelector("h1").textContent}`
    );

    dot.addEventListener("click", () => {
        showCloudCard(index);
    });

    indicators.appendChild(dot);

});

const indicatorDots = Array.from(
    indicators.querySelectorAll("button")
);


// ========================================
// DISPLAY CAROUSEL
// ========================================

function showCloudCard(index) {

    // Loop through cards
    currentCardIndex =
        (index + cloudCards.length) % cloudCards.length;


    cloudCards.forEach((card, i) => {

        // IMPORTANT:
        // Reset all inline styles from the previous display
        card.style.visibility = "";
        card.style.opacity = "";
        card.style.zIndex = "";
        card.style.transform = "";

        card.hidden = false;

        card.classList.remove("active");

        card.removeAttribute("aria-current");


        // Calculate position relative to active card
        const distance =
            (i - currentCardIndex + cloudCards.length)
            % cloudCards.length;


        // ========================================
        // CENTER CARD
        // ========================================

        if (distance === 0) {

            card.dataset.position = "center";

            card.classList.add("active");

            card.style.zIndex = "10";

            card.style.transform =
                "translate(-50%, -50%) scale(1)";

            card.setAttribute("aria-current", "true");

        }


        // ========================================
        // RIGHT CARD
        // ========================================

        else if (distance === 1) {

            card.dataset.position = "right";

            card.style.zIndex = "5";

        }


        // ========================================
        // LEFT CARD
        // ========================================

        else if (distance === cloudCards.length - 1) {

            card.dataset.position = "left";

            card.style.zIndex = "5";

        }


        // ========================================
        // HIDDEN CARDS
        // ========================================

        else {

            card.dataset.position = "hidden";

            card.style.visibility = "hidden";

            card.style.opacity = "0";

            card.style.zIndex = "0";

        }

    });


    // ========================================
    // UPDATE INDICATORS
    // ========================================

    indicatorDots.forEach((dot, i) => {

        const isActive = i === currentCardIndex;

        dot.classList.toggle("active", isActive);

        dot.setAttribute(
            "aria-current",
            isActive ? "true" : "false"
        );

    });

}


// ========================================
// CLICK CARDS TO CHANGE
// ========================================

cloudCards.forEach((card, index) => {

    card.addEventListener("click", () => {

        if (index !== currentCardIndex) {

            showCloudCard(index);

        }

    });

});


// ========================================
// SWIPE TO CHANGE
// ========================================

let startX = 0;
let startY = 0;
let isSwiping = false;

carouselStage.addEventListener("pointerdown", (event) => {

    startX = event.clientX;
    startY = event.clientY;

    isSwiping = true;

});

carouselStage.addEventListener("pointerup", (event) => {

    if (!isSwiping) return;

    isSwiping = false;

    const differenceX = event.clientX - startX;
    const differenceY = event.clientY - startY;

    // Ignore vertical movement
    if (Math.abs(differenceY) > Math.abs(differenceX)) {
        return;
    }

    // Ignore small movements
    if (Math.abs(differenceX) < 50) {
        return;
    }

    // Swipe left
    if (differenceX < 0) {

        showCloudCard(currentCardIndex + 1);

    }

    // Swipe right
    else {

        showCloudCard(currentCardIndex - 1);

    }

});

carouselStage.addEventListener("pointercancel", () => {

    isSwiping = false;

});


// ========================================
// KEYBOARD NAVIGATION
// ========================================

cloudCarousel.addEventListener("keydown", (event) => {

    if (event.key === "ArrowRight") {

        showCloudCard(currentCardIndex + 1);

    }

    if (event.key === "ArrowLeft") {

        showCloudCard(currentCardIndex - 1);

    }

});


// ========================================
// INITIALIZE
// ========================================

const initialCardIndex = cloudCards.findIndex(card =>
    card.classList.contains("active")
);

showCloudCard(
    initialCardIndex >= 0 ? initialCardIndex : 0
);
