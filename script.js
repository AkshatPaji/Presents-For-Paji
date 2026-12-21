const timerClock = document.getElementById("streamTimer");
const streamMs = Date.parse("2026-12-25T14:30:00Z"); // Might chnage the time acc to when i m free that day but yay

function tickTimer() {
  const diff = streamMs - Date.now();
  if (diff <= 0) {
    timerClock.textContent = "Paji is live!";
    return;
  }

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  timerClock.textContent = `${days}d ${hours}h ${mins}m ${secs}s`; // abit ai help i took
}

tickTimer();
setInterval(tickTimer, 1000);

