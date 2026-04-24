const video = document.getElementById("video");
const startBtn = document.getElementById("startBtn");
const camStatus = document.getElementById("camStatus");

const statusText = document.getElementById("status");
const alarmText = document.getElementById("alarm");
const riskText = document.getElementById("risk");
const systemText = document.getElementById("system");

let started = false;
let closedFrames = 0;
let alarmPlaying = false;

/* alarm sound */
const alarmAudio = new Audio(
"https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg"
);
alarmAudio.loop = true;

function startAlarm(){
alarmAudio.play().catch(()=>{});
}

function stopAlarm(){
alarmAudio.pause();
alarmAudio.currentTime = 0;
}

function distance(a,b){
return Math.hypot(a.x-b.x,a.y-b.y);
}

function eyeRatio(top,bottom,left,right){
return distance(top,bottom) / distance(left,right);
}

/* FaceMesh */
const faceMesh = new FaceMesh({
locateFile:(file)=>
`https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
});

faceMesh.setOptions({
maxNumFaces:1,
refineLandmarks:true,
minDetectionConfidence:0.5,
minTrackingConfidence:0.5
});

faceMesh.onResults((results)=>{

if(!results.multiFaceLandmarks ||
results.multiFaceLandmarks.length === 0){

statusText.innerText = "No Face";
statusText.style.color = "#38bdf8";

alarmText.innerText = "Standby";
riskText.innerText = "Low";

stopAlarm();
alarmPlaying = false;
return;
}

const face = results.multiFaceLandmarks[0];

const leftEAR = eyeRatio(
face[159], face[145], face[33], face[133]
);

const rightEAR = eyeRatio(
face[386], face[374], face[362], face[263]
);

const ear = (leftEAR + rightEAR) / 2;

/* eyes closed */
if(ear < 0.18){
closedFrames++;
}else{
closedFrames = 0;
stopAlarm();
alarmPlaying = false;
}

/* trigger alarm */
if(closedFrames > 15){

statusText.innerText = "Fatigue";
statusText.style.color = "#ef4444";

alarmText.innerText = "Triggered";
alarmText.style.color = "#ef4444";

riskText.innerText = "High";
riskText.style.color = "#ef4444";

if(!alarmPlaying){
startAlarm();
alarmPlaying = true;
}

}else{

statusText.innerText = "Awake";
statusText.style.color = "#22c55e";

alarmText.innerText = "Standby";
alarmText.style.color = "#22c55e";

riskText.innerText = "Low";
riskText.style.color = "#22c55e";
}

});

/* BUTTON */
startBtn.onclick = async function(){

if(started) return;

try{

startBtn.innerText = "Starting...";
systemText.innerText = "Loading";
camStatus.innerText = "Requesting permission...";

/* camera */
const stream = await navigator.mediaDevices.getUserMedia({
video:true,
audio:false
});

video.srcObject = stream;
await video.play();

/* allow audio after user click */
await alarmAudio.play().catch(()=>{});
alarmAudio.pause();
alarmAudio.currentTime = 0;

const camera = new Camera(video,{
onFrame: async ()=>{
await faceMesh.send({ image: video });
},
width:640,
height:480
});

await camera.start();

started = true;

statusText.innerText = "Monitoring";
statusText.style.color = "#22c55e";

alarmText.innerText = "Standby";
riskText.innerText = "Low";
systemText.innerText = "Active";

camStatus.innerText = "Camera Connected";

startBtn.innerText = "Running";
startBtn.disabled = true;

}catch(err){

console.log(err);

statusText.innerText = "Blocked";
statusText.style.color = "#ef4444";

systemText.innerText = "Offline";
camStatus.innerText = "Permission denied";

startBtn.innerText = "Retry";
}

};