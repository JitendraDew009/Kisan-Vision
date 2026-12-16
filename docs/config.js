"use strict";

const isLocalDevelopment = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
window.KISAN_VISION_API_URL = isLocalDevelopment
  ? "http://127.0.0.1:8000"
  : "https://kisan-vision-6ls9.onrender.com";
