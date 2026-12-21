import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
    getDatabase,
    ref,
    push,
    onValue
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
const database = getDatabase(app);;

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
