
/* ========================================
   WHAT'S THAT CLOUD?
======================================== */

// Cloudflare Worker URL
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
const cameraInput = document.getElementById("camera-input");
const photoLibraryInput = document.getElementById("photo-library-input");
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
const resultDescription = document.getElementById("result-description");

// Elements to hide while AI is working or an error appears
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

function handlePhotoSelection(input) {
    const file = input.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        statusMessage.textContent = "Please choose an image file.";
        input.value = "";
        return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
        statusMessage.textContent =
            "This photo is too large. Please choose one under 10 MB.";
        input.value = "";
        return;
    }

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
    }

    selectedFile = file;
    previewURL = URL.createObjectURL(file);

    previewImage.src = previewURL;
    resultImage.src = previewURL;

    if (previewPlaceholder) {
        previewPlaceholder.hidden = true;
    }

    statusMessage.textContent = "Photo selected.";

    showPage(previewPage);
}

cameraInput.addEventListener("change", () => {
    handlePhotoSelection(cameraInput);
});

photoLibraryInput.addEventListener("change", () => {
    handlePhotoSelection(photoLibraryInput);
});

/* ========================================
   5. RETAKE PHOTO
======================================== */

function clearSelectedPhoto() {
    selectedFile = null;

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
        previewURL = null;
    }

    previewImage.removeAttribute("src");
    resultImage.removeAttribute("src");

    if (previewPlaceholder) {
        previewPlaceholder.hidden = false;
    }

    cameraInput.value = "";
    photoLibraryInput.value = "";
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
    console.log("LATEST RESULT:", data);
    
    loadingMessage.hidden = true;
    errorMessage.hidden = true;

    let cloudTypes = [];

    if (Array.isArray(data.cloudTypes)) {
        cloudTypes = data.cloudTypes;
    }

    // Handle no clouds
    if (data.status === "no_clouds") {
        resultCloudName.textContent = "No Clouds Found";

        resultDescription.textContent =
            data.description ||
            "We couldn't spot any clouds in this picture. Try taking another picture of the sky with clouds in it.";

    }

    // Handle image that does not show the sky
    else if (data.status === "not_sky") {
        resultCloudName.textContent = "Not a Sky Photo";

        resultDescription.textContent =
            data.description ||
            "We need a picture of the sky to identify clouds. Try taking another picture that shows the sky.";

    }

    // Handle uncertain identification
    else if (data.status === "uncertain") {
        resultCloudName.textContent = "Clouds Unclear";

        resultDescription.textContent =
            data.description ||
            "We couldn't clearly identify the clouds in this picture. Try taking another picture with a clearer view of the sky.";

    }

    // Handle successful identification
    else {
        if (cloudTypes.length === 0) {
            throw new Error("The AI response did not include a cloud name.");
        }

        // Support one or multiple cloud types
        resultCloudName.textContent = cloudTypes
            .map(cloud => typeof cloud === "string" ? cloud : cloud.name)
            .filter(Boolean)
            .join(", ");

        // Use the AI-generated description
        resultDescription.textContent =
            data.description || "We identified clouds in your picture.";
    }

    // Show result content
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

    if (!WORKER_URL) {
        showError("The cloud identification service hasn't been connected yet.");
        return;
    }

    isAnalyzing = true;
    confirmButton.disabled = true;

    showLoading();
    showPage(resultPage);

    try {
        const formData = new FormData();
        formData.append("image", selectedFile);

        const response = await fetch(WORKER_URL, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Something went wrong. Please try again."
            );
        }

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


// Confirm and analyze photo
confirmButton.addEventListener("click", analyzePhoto);


/* ========================================
   10. TRY AGAIN
======================================== */

tryAgainButton.addEventListener("click", () => {
    analyzePhoto();
});


/* ========================================
   11. TAKE ANOTHER PICTURE
======================================== */

takeAnotherButton.addEventListener("click", () => {
    clearSelectedPhoto();
    showPage(cameraPage);
});
