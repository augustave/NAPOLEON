const frames = [
  "Frame 2.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 2.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 3.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 4.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 5.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 6.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 7.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 8.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 9.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 10.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 11.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 12.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 14.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 15.png",
  "Screenshot 2026-04-18 at 2.42.02 PM 16.png",
];

const frameImage = document.querySelector("#frameImage");
const frameCode = document.querySelector("#frameCode");
const currentFrame = document.querySelector("#currentFrame");
const frameRange = document.querySelector("#frameRange");
const speedRange = document.querySelector("#speedRange");
const rateReadout = document.querySelector("#rateReadout");
const stateReadout = document.querySelector("#stateReadout");
const playToggle = document.querySelector("#playToggle");
const prevFrame = document.querySelector("#prevFrame");
const nextFrame = document.querySelector("#nextFrame");
const thumbStrip = document.querySelector("#thumbStrip");

let frameIndex = 0;
let rate = Number(speedRange.value);
let delay = rateToDelay(rate);
let isPlaying = true;
let timerId = null;

function padFrame(value) {
  return String(value + 1).padStart(2, "0");
}

function frameSrc(index) {
  return `./${frames[index]}`;
}

function rateToDelay(value) {
  return Math.round(300 - value * 2.5);
}

function renderThumbs() {
  thumbStrip.innerHTML = "";

  frames.forEach((frame, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "thumb-button";
    button.setAttribute("aria-label", `Load frame ${padFrame(index)}`);

    const image = document.createElement("img");
    image.src = `./${frame}`;
    image.alt = "";
    image.loading = "lazy";

    const label = document.createElement("span");
    label.textContent = padFrame(index);

    button.append(image, label);
    button.addEventListener("click", () => {
      setFrame(index);
      pausePlayback();
    });

    thumbStrip.append(button);
  });
}

function updateActiveThumb() {
  document.querySelectorAll(".thumb-button").forEach((button, index) => {
    button.classList.toggle("is-active", index === frameIndex);
  });
}

function setFrame(index) {
  frameIndex = (index + frames.length) % frames.length;
  frameImage.src = frameSrc(frameIndex);
  frameRange.value = String(frameIndex);
  frameCode.textContent = `FRAME ${padFrame(frameIndex)}`;
  currentFrame.textContent = padFrame(frameIndex);
  updateActiveThumb();
}

function tick() {
  setFrame(frameIndex + 1);
}

function startPlayback() {
  isPlaying = true;
  playToggle.textContent = "PAUSE";
  playToggle.setAttribute("aria-pressed", "true");
  stateReadout.textContent = "RUN";
  window.clearInterval(timerId);
  timerId = window.setInterval(tick, delay);
}

function pausePlayback() {
  isPlaying = false;
  playToggle.textContent = "PLAY";
  playToggle.setAttribute("aria-pressed", "false");
  stateReadout.textContent = "HOLD";
  window.clearInterval(timerId);
}

function restartPlaybackIfNeeded() {
  if (isPlaying) {
    startPlayback();
  }
}

playToggle.addEventListener("click", () => {
  if (isPlaying) {
    pausePlayback();
  } else {
    startPlayback();
  }
});

prevFrame.addEventListener("click", () => {
  setFrame(frameIndex - 1);
  pausePlayback();
});

nextFrame.addEventListener("click", () => {
  setFrame(frameIndex + 1);
  pausePlayback();
});

frameRange.addEventListener("input", (event) => {
  setFrame(Number(event.target.value));
  pausePlayback();
});

speedRange.addEventListener("input", (event) => {
  rate = Number(event.target.value);
  delay = rateToDelay(rate);
  rateReadout.textContent = String(rate);
  restartPlaybackIfNeeded();
});

document.addEventListener("keydown", (event) => {
  if (event.key === " ") {
    event.preventDefault();
    playToggle.click();
  }

  if (event.key === "ArrowLeft") {
    prevFrame.click();
  }

  if (event.key === "ArrowRight") {
    nextFrame.click();
  }
});

frames.forEach((frame) => {
  const image = new Image();
  image.src = `./${frame}`;
});

renderThumbs();
setFrame(0);
startPlayback();
