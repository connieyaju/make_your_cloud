
/* ========================================
   WHAT'S THAT CLOUD?
   ======================================== */

// Replace this with your deployed Cloudflare Worker URL.
// Example: https://cloud-identification.your-name.workers.dev
const WORKER_URL = "https://whats-that-cloud.cefernweh.workers.dev";

// Maximum image size: 10 MB
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;


/* ========================================
   1. GET HTML ELEMENTS
   ======================================== */

// Pages
const cameraPage = document.getElementById("cloud-camera-page");
const previewPage = document.getElementById("photo-preview-page");
const resultPage = document.getElementById("cloud-result-page");

// Photo input and images
const photoInput = document.getElementById("sky-photo-input");
const previewImage = document.getElementById("photo-preview");
const resultImage = document.getElementById("result-photo");
const previewPlaceholder = document.querySelector(".photo-preview-placeholder");

// Buttons
const retakeButton = document.getElementById("retake-photo-button");
const confirmButton = document.getElementById("confirm-photo-button");
const tryAgainButton = document.getElementById("try-again-button");
const takeAnotherButton = document.getElementById("take-another-picture-button");

// Loading and error messages
const loadingMessage = document.getElementById("cloud-loading");
const errorMessage = document.getElementById("cloud-error");
const errorText = document.getElementById("cloud-error-message");
const statusMessage = document.getElementById("cloud-status");

// AI result text
const resultCloudName = document.getElementById("result-cloud-name");
const resultIntroduction = document.getElementById("result-introduction");
const resultExplanation = document.getElementById("result-explanation");

// Elements to hide while the AI is working or an error appears
const resultContent = [
    document.querySelector(".identified-photo-frame"),
    document.querySelector(".cloud-result-description"),
    document.querySelector(".ai-disclaimer"),
    document.querySelector(".read-cloud-guide-button"),
    takeAnotherButton
].filter(Boolean);


/* ========================================
   2. STORE THE SELECTED PHOTO
   ======================================== */

// Keep the original File object so we can send it to the AI
// and reuse it if the user wants to try again.

let selectedFile = null;
let previewURL = null;
let isAnalyzing = false;


/* ========================================
   3. SWITCH BETWEEN PAGES
   ======================================== */

function showPage(pageToShow) {
    cameraPage.hidden = pageToShow !== cameraPage;
    previewPage.hidden = pageToShow !== previewPage;
    resultPage.hidden = pageToShow !== resultPage;
}


/* ========================================
   4. SELECT A PHOTO
   ======================================== */

photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];

    if (!file) return;

    // Check file type
    if (!file.type.startsWith("image/")) {
        statusMessage.textContent = "Please choose an image file.";
        photoInput.value = "";
        return;
    }

    // Check file size
    if (file.size > MAX_IMAGE_SIZE) {
        statusMessage.textContent = "This photo is too large. Please choose one under 10 MB.";
        photoInput.value = "";
        return;
    }

    // Remove the previous preview URL
    if (previewURL) {
        URL.revokeObjectURL(previewURL);
    }

    // Store the original file
    selectedFile = file;

    // Create a temporary URL for the preview
    previewURL = URL.createObjectURL(file);

    // Display the selected photo
    previewImage.src = previewURL;
    resultImage.src = previewURL;

    // Hide the placeholder
    if (previewPlaceholder) {
        previewPlaceholder.hidden = true;
    }

    statusMessage.textContent = "Photo selected.";

    // Move to the preview page
    showPage(previewPage);
});


/* ========================================
   5. RETAKE PHOTO
   ======================================== */

function clearSelectedPhoto() {
    selectedFile = null;

    // Release the temporary image URL
    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    // Clear the images
    previewImage.removeAttribute("src");
    resultImage.removeAttribute("src");

    // Show the placeholder again
    if (previewPlaceholder) {
        previewPlaceholder.hidden = false;
    }

    // Reset the input so the same photo can be selected again
    photoInput.value = "";

    statusMessage.textContent = "";
}

retakeButton.addEventListener("click", () => {
    clearSelectedPhoto();
    showPage(cameraPage);
});


/* ========================================
   6. SHOW LOADING STATE
   ======================================== */

function showLoading() {
    loadingMessage.hidden = false;
    errorMessage.hidden = true;

    resultContent.forEach(element => {
        element.hidden = true;
    });

    statusMessage.textContent = "Looking at your clouds...";
}


/* ========================================
   7. SHOW ERROR STATE
   ======================================== */

function showError(message) {
    loadingMessage.hidden = true;
    errorMessage.hidden = false;

    errorText.textContent = message;

    resultContent.forEach(element => {
        element.hidden = true;
    });

    statusMessage.textContent = message;
}


/* ========================================
   8. DISPLAY AI RESULT
   ======================================== */

function showResult(data) {
    loadingMessage.hidden = true;
    errorMessage.hidden = true;

    // Support one or multiple cloud types
    let cloudName = "";

    if (Array.isArray(data.cloudTypes)) {
        cloudName = data.cloudTypes
            .map(cloud => {
                return typeof cloud === "string" ? cloud : cloud.name;
            })
            .filter(Boolean)
            .join(", ");
    } else {
        cloudName = data.cloudName || "";
    }

    // Handle different AI responses
    if (data.status === "no_clouds") {
        cloudName = "No clouds found";

        resultIntroduction.textContent =
            data.introduction || "We couldn't spot any clouds in this picture.";

        resultExplanation.textContent =
            data.explanation || "Try taking another picture of the sky with clouds in it.";

    } else if (data.status === "not_sky") {
        cloudName = "This doesn't look like a sky photo";

        resultIntroduction.textContent =
            data.introduction || "We need a picture of the sky to identify clouds.";

        resultExplanation.textContent =
            data.explanation || "Try taking another picture that shows the sky.";

    } else if (data.status === "uncertain") {
        cloudName = cloudName || "We're not sure yet";

        resultIntroduction.textContent =
            data.introduction || "We couldn't clearly identify the clouds in this picture.";

        resultExplanation.textContent =
            data.explanation || "Try taking another picture with a clearer view of the sky.";

    } else {
        // Normal successful identification
        if (!cloudName) {
            throw new Error("The AI response did not include a cloud name.");
        }

        resultIntroduction.textContent =
            data.introduction || "Here's what we found in your sky.";

        resultExplanation.textContent =
            data.explanation || "";
    }

    resultCloudName.textContent = cloudName;

    // Show the result content
    resultContent.forEach(element => {
        element.hidden = false;
    });

    statusMessage.textContent = "Cloud identification complete.";
}


/* ========================================
   9. SEND PHOTO TO CLOUDFLARE WORKER
   ======================================== */

async function analyzePhoto() {
    if (!selectedFile || isAnalyzing) return;

    if (
        !WORKER_URL ||
        WORKER_URL === "PASTE_YOUR_CLOUDFLARE_WORKER_URL_HERE"
    ) {
        showError("The cloud identification service hasn't been connected yet.");
        return;
    }

    isAnalyzing = true;
    confirmButton.disabled = true;

    showLoading();
    showPage(resultPage);

    try {
        // Add the photo to a FormData object
        const formData = new FormData();
        formData.append("image", selectedFile);

        // Send the photo to your Cloudflare Worker
        const response = await fetch(WORKER_URL, {
            method: "POST",
            body: formData
        });

        // Read the response from the Worker
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Something went wrong. Please try again.");
        }

        // Display the AI result
        showResult(data);

    } catch (error) {
        console.error("Cloud identification error:", error);

        showError(
            error.message || "We couldn't identify the clouds. Please try again."
        );

    } finally {
        isAnalyzing = false;
        confirmButton.disabled = false;
    }
}


// Confirm and analyze the selected photo
confirmButton.addEventListener("click", analyzePhoto);


/* ========================================
   10. TRY AGAIN
   ======================================== */

tryAgainButton.addEventListener("click", () => {
    // Reuse the same selected photo
    analyzePhoto();
});


/* ========================================
   11. TAKE ANOTHER PICTURE
   ======================================== */

takeAnotherButton.addEventListener("click", () => {
    clearSelectedPhoto();
    showPage(cameraPage);
});
