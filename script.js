import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBAFl8ayXy2CREYzJ4oyWmgGfg5jH6mvUA",
  authDomain: "presents-for-paji-eecc9.firebaseapp.com",
  projectId: "presents-for-paji-eecc9",
  storageBucket: "presents-for-paji-eecc9.firebasestorage.app",
  messagingSenderId: "708653512717",
  appId: "1:708653512717:web:4e00ffef5602422eba7d44"
};

export const db = getFirestore(initializeApp(firebaseConfig));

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

    timerClock.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

tickTimer();
const timerInterval = setInterval(() => {
    tickTimer();
    if (streamEnded) clearInterval(timerInterval);
}, 1000);

