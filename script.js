import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
    getDatabase,
    ref,
    push,
    onValue,
    update
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyAtYuFXgatTxvTzKEvohEGwOOvG4_qwQbs",
    authDomain: "presents-for-paji.firebaseapp.com",
    databaseURL: "https://presents-for-paji-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "presents-for-paji",
    storageBucket: "presents-for-paji.firebasestorage.app",
    messagingSenderId: "876249276480",
    appId: "1:876249276480:web:32ca41e9a5ba7186a6bfa5",
    measurementId: "G-FYTCVM355G"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const placementsRef = ref(database, "placements");

const timerClock = document.getElementById("streamTimer");
const streamTime = new Date("2026-12-25T20:00:00+05:30").getTime();

let streamEnded = false;

function tickTimer() {
    const now = Date.now();
    const difference = streamTime - now;

    if (difference <= 0) {
        timerClock.textContent = "Paji is live!";

        if (!streamEnded) {
            streamEnded = true;
            window.dispatchEvent(new Event("streamEnded"));
        }

        return;
    }

    const totalSeconds = Math.floor(difference / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    timerClock.textContent =
        `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

tickTimer();
setInterval(tickTimer, 1000);

const presentIcons = document.querySelectorAll(".present-icon");

let selectedPresent = null;

presentIcons.forEach((icon) => {
    icon.addEventListener("click", () => {
        presentIcons.forEach((present) => {
            present.classList.remove("selected");
        });

        icon.classList.add("selected");
        selectedPresent = Number(icon.dataset.presentId);

        console.log("Selected present:", selectedPresent);
    });
});

const placePresentButton = document.getElementById("placePresentButton");
const messageInput = document.getElementById("messageInput");
const nameInput = document.getElementById("nameInput");

let placementMode = false;

placePresentButton.addEventListener("click", () => {
    if (!selectedPresent) {
        alert("Select a present first!");
        return;
    }

    if (!messageInput.value.trim()) {
        alert("Write a message first!");
        return;
    }

    if (!nameInput.value.trim()) {
        alert("Enter your name first!");
        return;
    }   

    placementMode = true;

    placePresentButton.value = "Click on the tree!";
    document.body.classList.add("placing-present");
});

const treeWrap = document.querySelector(".tree-wrap");
const treeImage = document.querySelector(".tree-image");

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d", {
    willReadFrequently: true
});

let treeCanvasReady = false;

function prepareTreeCanvas() {
    if (!treeImage.naturalWidth || !treeImage.naturalHeight) {
        console.error("Tree image could not be loaded.");
        return;
    }

    canvas.width = treeImage.naturalWidth;
    canvas.height = treeImage.naturalHeight;

    ctx.drawImage(treeImage, 0, 0);

    treeCanvasReady = true;
}

if (treeImage.complete) {
    prepareTreeCanvas();
} else {
    treeImage.addEventListener("load", prepareTreeCanvas, { once: true });
}

treeWrap.addEventListener("click", async (event) => {
    if (!placementMode) return;

    if (!treeCanvasReady) {
        alert("The tree is still loading. Try again!");
        return;
    }

    const rect = treeImage.getBoundingClientRect();

    const pixelX = Math.floor(
        ((event.clientX - rect.left) / rect.width) * canvas.width
    );

    const pixelY = Math.floor(
        ((event.clientY - rect.top) / rect.height) * canvas.height
    );

    if (
        pixelX < 0 ||
        pixelY < 0 ||
        pixelX >= canvas.width ||
        pixelY >= canvas.height
    ) return;

    const pixel = ctx.getImageData(pixelX, pixelY, 1, 1).data;

    if (pixel[3] < 20) return;

    const x = (pixelX / canvas.width) * 100;
    const y = (pixelY / canvas.height) * 100;

    const message = messageInput.value.trim();
    const name = nameInput.value.trim();

    try {
        placePresentButton.disabled = true;

        const newGiftRef = push(placementsRef);
        const giftId = newGiftRef.key;

        const updates = {};

        updates[`placements/${giftId}`] = {
            picture: selectedPresent,
            x: x,
            y: y
        };

        updates[`messages/${giftId}`] = {
            name: name,
            message: message
        };

        await update(ref(database), updates);

        console.log("Present saved!");

        placementMode = false;
        document.body.classList.remove("placing-present");

        placePresentButton.value = "Place Present";
        messageInput.value = "";
        nameInput.value = "";

        presentIcons.forEach((icon) => {
            icon.classList.remove("selected");
        });

        selectedPresent = null;

    } catch (error) {
        console.error("Error saving present:", error);
        alert("Couldn't save your present. Please try again.");

    } finally {
        placePresentButton.disabled = false;
    }
});

const placedPresents = document.getElementById("placedPresents");

onValue(placementsRef, (snapshot) => {
    placedPresents.replaceChildren();

    const gifts = snapshot.val();

    if (!gifts) return;

    Object.values(gifts).forEach((gift) => {
        const present = document.createElement("img");

        present.src = new URL(`assets/Gift ${gift.picture}.png`, document.baseURI).href;
        present.classList.add("placed-present");

        present.style.left = `${gift.x}%`;
        present.style.top = `${gift.y}%`;

        placedPresents.appendChild(present);
    });

}, (error) => {
    console.error("Firebase loading error:", error);
});

