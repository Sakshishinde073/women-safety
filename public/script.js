// ================= SOS =================
document.getElementById("sos").onclick = function () {

  navigator.geolocation.getCurrentPosition(function (position) {

    let lat = position.coords.latitude;
    let lon = position.coords.longitude;

    fetch("/alert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lat: lat,
        lon: lon,
        message: "Emergency SOS"
      })
    })
    .then(res => res.text())
    .then(data => alert(data));

  });

};

// ================= LOCATION =================
function getLocation() {

  navigator.geolocation.getCurrentPosition(function (position) {

    let lat = position.coords.latitude;
    let lon = position.coords.longitude;

    let link = `https://www.google.com/maps?q=${lat},${lon}`;

    document.getElementById("location").innerHTML =
      `<a href="${link}" target="_blank">Open in Google Maps</a>`;
  });
}

// ================= CAMERA =================
function startCamera() {
  navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    document.getElementById("video").srcObject = stream;
  });
}

// ================= CAPTURE =================
function capture() {
  let canvas = document.getElementById("canvas");
  let video = document.getElementById("video");

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  let ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0);

  let image = canvas.toDataURL("image/png");

  fetch("/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image })
  })
  .then(res => res.text())
  .then(data => alert(data));
}

// ================= ALARM =================
function playAlarm() {
  document.getElementById("alarm").play();
}

// ================= VOICE (FIXED) =================
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function startVoice() {

  if (!SpeechRecognition) {
    alert("Speech not supported");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = true;

  let alarmTriggered = false; // ✅ एकदाच trigger करण्यासाठी

  recognition.onresult = function (event) {

    let text = event.results[event.results.length - 1][0].transcript;
    console.log(text);

    if (!alarmTriggered && text.toLowerCase().includes("help")) {

      alarmTriggered = true;

      // 🔊 ALARM START
      let alarm = document.getElementById("alarm");
      alarm.loop = true;   // continuous sound
      alarm.play().catch(err => console.log(err));

      console.log("🚨 Alarm Activated (No Popup)");

    }
  };

  recognition.onerror = function (event) {
    console.log("Voice Error:", event.error);
  };

  recognition.start();
}
// ================= SHAKE DETECTION =================
let lastX = null;
let lastY = null;
let lastZ = null;
let shakeThreshold = 15; // sensitivity
let shakeTriggered = false; // एकदाच alarm

window.addEventListener("devicemotion", function (event) {

  let acc = event.accelerationIncludingGravity;
  if (!acc) return;

  let x = acc.x;
  let y = acc.y;
  let z = acc.z;

  if (lastX !== null) {

    let deltaX = Math.abs(x - lastX);
    let deltaY = Math.abs(y - lastY);
    let deltaZ = Math.abs(z - lastZ);

    if (!shakeTriggered && (deltaX + deltaY + deltaZ > shakeThreshold)) {

      shakeTriggered = true;

      console.log("📱 Shake detected!");

      // 🔊 Alarm play
      let alarm = document.getElementById("alarm");
      alarm.loop = true;
      alarm.play().catch(err => console.log(err));
    }
  }

  lastX = x;
  lastY = y;
  lastZ = z;

});