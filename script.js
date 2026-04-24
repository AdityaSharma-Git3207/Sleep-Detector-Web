const videoElement = document.querySelector(".input_video");
const canvasElement = document.querySelector(".output_canvas");
const canvasCtx = canvasElement.getContext("2d");
const startBtn = document.getElementById("startBtn");
const statusText = document.getElementById("status");

let closedFrames = 0;

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function eyeRatio(top, bottom, left, right) {
  const vertical = distance(top, bottom);
  const horizontal = distance(left, right);
  return vertical / horizontal;
}

function onResults(results) {
  canvasElement.width = videoElement.videoWidth;
  canvasElement.height = videoElement.videoHeight;

  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  canvasCtx.drawImage(
    results.image,
    0,
    0,
    canvasElement.width,
    canvasElement.height
  );

  if (results.multiFaceLandmarks.length > 0) {
    const face = results.multiFaceLandmarks[0];

    const leftEAR = eyeRatio(face[159], face[145], face[33], face[133]);
    const rightEAR = eyeRatio(face[386], face[374], face[362], face[263]);

    const ear = (leftEAR + rightEAR) / 2;

    if (ear < 0.18) {
      closedFrames++;
    } else {
      closedFrames = 0;
    }

    if (closedFrames > 15) {
      statusText.innerText = "⚠️ Drowsiness Detected!";
      statusText.style.color = "red";
    } else {
      statusText.innerText = "Awake ✅";
      statusText.style.color = "#22c55e";
    }
  } else {
    statusText.innerText = "No Face Detected";
    statusText.style.color = "#38bdf8";
  }

  canvasCtx.restore();
}

const faceMesh = new FaceMesh({
  locateFile: (file) =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
});

faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: true,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});

faceMesh.onResults(onResults);

startBtn.onclick = () => {
  const camera = new Camera(videoElement, {
    onFrame: async () => {
      await faceMesh.send({ image: videoElement });
    },
    width: 640,
    height: 480,
  });

  camera.start();
};