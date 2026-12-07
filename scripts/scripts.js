/* ========================================
   HOME PAGE
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    const homeHero = document.querySelector(".home-hero");
    const desktopTrack = document.querySelector(".home-copy-track");
    const mobileCopy = document.querySelector(".home-copy-mobile");
    const flipStickers = document.querySelectorAll("[data-flip-sticker]");

    const isMobile = window.matchMedia("(max-width: 599px)");
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    /* ========================================
       1. DESKTOP / TABLET HORIZONTAL SCROLL
    ======================================== */

    function updateHorizontalScroll() {
        if (!homeHero || !desktopTrack) return;

        if (isMobile.matches || prefersReducedMotion.matches) {
            desktopTrack.style.transform = "";
            return;
        }

        const heroTop = homeHero.offsetTop;
        const heroHeight = homeHero.offsetHeight;
        const viewportHeight = window.innerHeight;

        const scrollDistance = heroHeight - viewportHeight;

        if (scrollDistance <= 0) return;

        const scrollProgress = Math.min(
            Math.max((window.scrollY - heroTop) / scrollDistance, 0),
            1
        );

        const maxMove = Math.max(
            desktopTrack.scrollWidth - window.innerWidth,
            0
        );

        const horizontalMove = maxMove * scrollProgress;

        desktopTrack.style.transform =
            `translateX(-${horizontalMove}px)`;
    }

    if (homeHero && desktopTrack) {
        window.addEventListener("scroll", updateHorizontalScroll, {
            passive: true
        });

        window.addEventListener("resize", updateHorizontalScroll);

        updateHorizontalScroll();
    }

/* ========================================
   2. STICKER FLIP ANIMATION
   Replay when scrolling back to the top
======================================== */

if (
    flipStickers.length &&
    !prefersReducedMotion.matches
) {
    // Play the initial flip when stickers enter the viewport
    const stickerObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    playStickerFlip(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.5
        }
    );

    flipStickers.forEach((sticker) => {
        stickerObserver.observe(sticker);
    });

    // Replay when scrolling all the way back to the top
    let hasScrolledDown = window.scrollY > 5;

    window.addEventListener("scroll", () => {
        if (window.scrollY > 5) {
            hasScrolledDown = true;
            return;
        }

        if (hasScrolledDown) {
            hasScrolledDown = false;

            flipStickers.forEach((sticker) => {
                playStickerFlip(sticker);
            });
        }
    }, {
        passive: true
    });

    // Reset and restart the animation
    function playStickerFlip(sticker) {
        sticker.classList.remove("is-flipping");

        // Force the browser to reset the animation
        void sticker.offsetWidth;

        sticker.classList.add("is-flipping");
    }
}

    /* ========================================
       3. MOBILE FLOATING ANIMATION
    ======================================== */

    if (
        mobileCopy &&
        isMobile.matches &&
        !prefersReducedMotion.matches
    ) {
        mobileCopy.classList.add("is-floating");

        window.setTimeout(() => {
            mobileCopy.classList.remove("is-floating");
        }, 10000);
    }

});