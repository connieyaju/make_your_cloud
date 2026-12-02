
/* ========================================
   MAKE YOUR CLOUD
======================================== */


/* ========================================
   1. SELECT HTML ELEMENTS
======================================== */

// Screens
const makeCloudScreen = document.querySelector("#make-cloud-screen");
const makeCloudResult = document.querySelector("#make-cloud-result");
const makeCloudIntro = document.querySelector(".make-cloud-intro");

// Cloud containers
const cloudCanvas = document.querySelector("#cloud-canvas");
const cloudResultCanvas = document.querySelector("#cloud-result-canvas");

// SVG elements
const generatedCloud = document.querySelector("#generated-cloud");
const cloudPosition = document.querySelector("#cloud-position");
const cloudStretch = document.querySelector("#cloud-stretch");
const cloudShape = document.querySelector("#cloud-shape");
const cloudOutline = document.querySelector("#cloud-outline");

// Sliders
const temperatureSlider = document.querySelector("#temperature-slider");
const humiditySlider = document.querySelector("#humidity-slider");
const altitudeSlider = document.querySelector("#altitude-slider");
const windSlider = document.querySelector("#wind-slider");

// Buttons
const resetCloudButton = document.querySelector("#reset-cloud-button");
const makeMyCloudButton = document.querySelector("#make-my-cloud-button");
const startAgainButton = document.querySelector("#start-again-button");

// Result elements
const cloudTypeName = document.querySelector("#cloud-type-name");
const cloudResultDescription = document.querySelector("#cloud-result-description");


/* ========================================
   2. DEFAULT SETTINGS
======================================== */

const defaultValues = {
    temperature: 2,
    humidity: 2,
    altitude: 2,
    wind: 2
};


/* ========================================
   3. CLOUD PROFILES
======================================== */

// Value order:
// Temperature, Humidity, Altitude, Wind

// These are simplified project assignments,
// not official meteorological measurements.


const cloudProfiles = [

    {
        name: "Cumulus",
        values: [3, 3, 2, 2],

        paragraphs: [
            "These are the big, fluffy clouds that often look like cotton balls.",

            "Warm air rises from the ground, carrying water vapor up into the sky. As the air cools, the vapor turns into tiny water droplets, building the cloud upward.",

            "With enough moisture and rising air, a small puff can grow into a much taller cloud. On a sunny day, these clouds often mean fair weather!"
        ]
    },

    {
        name: "Stratus",
        values: [2, 4, 1, 1],

        paragraphs: [
            "Imagine a big gray blanket covering the whole sky. That's what a stratus cloud looks like!",

            "It forms when moist air cools and spreads out in a low, flat layer.",

            "Unlike puffy clouds, stratus clouds don't grow very tall. Light winds can help the cloud stay spread across the sky. Sometimes, these clouds bring a little drizzle."
        ]
    },

    {
        name: "Cirrus",
        values: [1, 1, 4, 2],

        paragraphs: [
            "High up in the sky, where the air is very cold, these clouds form from tiny ice crystals.",

            "They look thin and wispy, almost like feathers. Strong winds high above can stretch them into long, curly shapes.",

            "They usually appear on clear days, but can also signal that the weather may change."
        ]
    },

    {
        name: "Cumulonimbus",
        values: [4, 4, 3, 3],

        paragraphs: [
            "Warm, moist air rises high into the sky, building this giant, towering cloud.",

            "Strong winds can spread its top into a flat, anvil-like shape.",

            "Its thick, dark base often brings heavy rain, thunder, and lightning!"
        ]
    },

    {
        name: "Stratocumulus",
        values: [2, 3, 1, 3],

        paragraphs: [
            "These clouds look like big, fluffy patches joined together in a blanket across the sky.",

            "They form low in the atmosphere, where moist air gathers and cools. Instead of growing tall, they spread out in layers.",

            "Winds can push the patches together, making the sky look like one big, bumpy blanket. They usually bring little or no rain."
        ]
    },

    {
        name: "Altocumulus",
        values: [2, 3, 3, 2],

        paragraphs: [
            "Look up and you might see a group of little white or gray puffs spread across the sky.",

            "These clouds form in the middle levels of the atmosphere, where cool air helps water vapor turn into tiny water droplets.",

            "Winds can spread the puffs into rows or wavy patterns. Sometimes, these clouds appear before a change in the weather."
        ]
    }

];


/* ========================================
   4. READ SLIDER VALUES
======================================== */

function getSliderValues() {

    return {
        temperature: Number(temperatureSlider.value),
        humidity: Number(humiditySlider.value),
        altitude: Number(altitudeSlider.value),
        wind: Number(windSlider.value)
    };

}


/* ========================================
   5. CHECK DEFAULT VALUES
======================================== */

function isDefaultValues() {

    const values = getSliderValues();

    return (
        values.temperature === defaultValues.temperature &&
        values.humidity === defaultValues.humidity &&
        values.altitude === defaultValues.altitude &&
        values.wind === defaultValues.wind
    );

}


/* ========================================
   6. TEMPERATURE — CLOUD SHAPE
======================================== */

// Keep the original cloud path for level 2.
// Other levels adjust the height of its bumps.

const originalCloudPath = cloudOutline.getAttribute("d");

const temperatureHeight = {
    1: 0.55,
    2: 1,
    3: 1.15,
    4: 1.35
};


function createCloudShape(level) {

    if (level === 2) {
        return originalCloudPath;
    }

    const scale = temperatureHeight[level];
    const base = 26.94;

    // Scale a point vertically while keeping
    // the bottom of the cloud in place.

    function y(value) {
        return base - (base - value) * scale;
    }

    return `
        M6.02,${base}
        H43.85

        C47.6,${base} 50.66,${base - 3.05} 50.66,${y(20.13)}
        C50.66,${y(17.36)} 48.95,${y(14.87)} 46.42,${y(13.83)}

        C46.16,${y(9.19)} 42.31,${y(5.49)} 37.6,${y(5.49)}

        C36.42,${y(5.49)} 35.26,${y(5.73)} 34.17,${y(6.19)}

        C32.47,${y(2.44)} 28.74,${y(0)} 24.55,${y(0)}

        C19.83,${y(0)} 15.72,${y(3.14)} 14.41,${y(7.59)}

        C9.66,${y(6.99)} 5.55,${y(10.47)} 5.05,${y(14.99)}

        C2.18,${y(15.45)} 0,${y(17.94)} 0,${y(20.92)}

        C0,${base - 2.7} 2.7,${base} 6.02,${base}

        Z
    `;
}


function updateTemperature() {

    const level = Number(temperatureSlider.value);

    cloudOutline.setAttribute(
        "d",
        createCloudShape(level)
    );

}


/* ========================================
   7. HUMIDITY — CLOUD DENSITY
======================================== */

// Higher humidity = more opaque cloud.

const humidityOpacity = {
    1: 0.45,
    2: 0.65,
    3: 0.82,
    4: 1
};


function updateHumidity() {

    const level = Number(humiditySlider.value);

    cloudOutline.setAttribute(
        "fill-opacity",
        humidityOpacity[level]
    );

}


/* ========================================
   8. ALTITUDE — CLOUD POSITION
======================================== */

// Higher altitude = higher position in canvas.

const altitudePosition = {
    1: 0,
    2: -5,
    3: -10,
    4: -15
};


function updateAltitude() {

    const level = Number(altitudeSlider.value);

    cloudPosition.setAttribute(
        "transform",
        `translate(0 ${altitudePosition[level]})`
    );

}


/* ========================================
   9. WIND — CLOUD STRETCH AND MOVEMENT
======================================== */

// Higher wind = more horizontal stretching.

const windStretch = {
    1: 0.9,
    2: 1,
    3: 1.25,
    4: 1.5
};

// Keep track of the cloud animation.
let windAnimation = null;


function updateWind() {

    const level = Number(windSlider.value);

    const scale = windStretch[level];

    // Stretch the cloud horizontally from its center.

    cloudStretch.setAttribute(
        "transform",
        `translate(25.33 13.47) scale(${scale} 1) translate(-25.33 -13.47)`
    );

    // Stop the previous animation.

    if (windAnimation) {
        windAnimation.cancel();
        windAnimation = null;
    }

    // Respect reduced-motion settings.

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    // Stronger wind creates more noticeable movement.

    if (level >= 3 && !reducedMotion) {

        const movement = {
            3: 4,
            4: 7
        };

        const speed = {
            3: 900,
            4: 500
        };

        windAnimation = cloudShape.animate(
            [
                { transform: "translateX(-4px)" },
                { transform: "translateX(4px)" }
            ],
            {
                duration: speed[level],
                iterations: Infinity,
                direction: "alternate",
                easing: "ease-in-out"
            }
        );

    }

}



/* ========================================
   10. UPDATE THE ENTIRE CLOUD
======================================== */

function updateCloud() {

    updateTemperature();
    updateHumidity();
    updateAltitude();
    updateWind();

}


// Listen for slider changes.

temperatureSlider.addEventListener("input", updateCloud);
humiditySlider.addEventListener("input", updateCloud);
altitudeSlider.addEventListener("input", updateCloud);
windSlider.addEventListener("input", updateCloud);


/* ========================================
   11. RESET CLOUD
======================================== */

function resetCloud() {

    temperatureSlider.value = defaultValues.temperature;
    humiditySlider.value = defaultValues.humidity;
    altitudeSlider.value = defaultValues.altitude;
    windSlider.value = defaultValues.wind;

    updateCloud();

}


resetCloudButton.addEventListener("click", () => {

    if (isDefaultValues()) {

        alert("Your cloud is already at its default settings!");

        return;

    }

    resetCloud();

});


/* ========================================
   12. FIND CLOSEST CLOUD PROFILE
======================================== */

function findClosestCloud(values) {

    let closestCloud = null;
    let smallestDistance = Infinity;

    cloudProfiles.forEach(cloud => {

        let distance = 0;

        // Compare all four slider values.

        for (let i = 0; i < 4; i++) {

            const difference = values[i] - cloud.values[i];

            distance += difference * difference;

        }

        // Keep the closest profile.

        if (distance < smallestDistance) {

            smallestDistance = distance;
            closestCloud = cloud;

        }

    });

    return closestCloud;

}


/* ========================================
   13. SHOW CLOUD RESULT
======================================== */

function showCloudResult() {

    const values = getSliderValues();

    const selectedValues = [
        values.temperature,
        values.humidity,
        values.altitude,
        values.wind
    ];

    const matchingCloud = findClosestCloud(selectedValues);

    // Display cloud name.

cloudTypeName.textContent =
    `This looks like a ${matchingCloud.name.toLowerCase()} cloud!`;


// Display separate description paragraphs.

cloudResultDescription.replaceChildren();

matchingCloud.paragraphs.forEach(paragraph => {

    const p = document.createElement("p");

    p.textContent = paragraph;

    cloudResultDescription.appendChild(p);

});

    // Move the existing SVG into the result canvas.
    // This preserves the cloud the user created.

    cloudResultCanvas.appendChild(generatedCloud);

    // Switch screens.

    makeCloudScreen.hidden = true;
    makeCloudResult.hidden = false;
    makeCloudIntro.classList.add("result-active");

    // Stop cloud movement while viewing the result.

    if (windAnimation) {
        windAnimation.cancel();
        windAnimation = null;
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* ========================================
   14. MAKE MY CLOUD BUTTON
======================================== */

makeMyCloudButton.addEventListener("click", () => {

    if (isDefaultValues()) {

        alert("Move a slider to make a change to your cloud first!");

        return;

    }

    showCloudResult();

});


/* ========================================
   15. START AGAIN FROM RESULT
======================================== */

startAgainButton.addEventListener("click", () => {

    // Move the same SVG back to the making screen.

    cloudCanvas.appendChild(generatedCloud);

    // Reset all sliders.

    resetCloud();

    // Return to making screen.

    makeCloudResult.hidden = true;
    makeCloudScreen.hidden = false;
    makeCloudIntro.classList.remove("result-active");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


/* ========================================
   16. INITIALIZE CLOUD
======================================== */

// Set the initial cloud appearance.

updateCloud();
