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
       DESKTOP / TABLET HORIZONTAL SCROLL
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
   HOME PAGE — ILLUSTRATION SCROLL REVEAL
======================================== */

const revealIllustrations = document.querySelectorAll("[data-reveal]");

function updateIllustrationReveal() {

    if (isMobile.matches || prefersReducedMotion.matches) {
        revealIllustrations.forEach((illustration) => {
            illustration.classList.add("is-visible");
        });
        return;
    }

    const heroRect = homeHero.getBoundingClientRect();

    revealIllustrations.forEach((illustration) => {

        const rect = illustration.getBoundingClientRect();

        const isVisible =
            rect.left < window.innerWidth &&
            rect.right > 0;

        illustration.classList.toggle(
            "is-visible",
            isVisible && heroRect.top < 0
        );

    });
}

window.addEventListener("scroll", updateIllustrationReveal, {
    passive: true
});

window.addEventListener("resize", updateIllustrationReveal);

updateIllustrationReveal();

});