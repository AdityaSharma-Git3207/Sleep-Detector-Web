# Sleep Detector Web

Browser-based version of my original Sleep Detector Program.

This project uses real-time webcam input and facial landmark tracking to detect prolonged eye closure and alert possible drowsiness.

## Features

- Live webcam detection
- Eye closure monitoring
- Real-time drowsiness alerts
- Runs fully in browser
- No backend required

## Tech Stack

- HTML
- CSS
- JavaScript
- MediaPipe Face Mesh
- WebRTC

## How It Works

The application tracks eye landmarks from the webcam feed and estimates eye openness. If eyes remain closed for multiple frames, it triggers a drowsiness alert.

## Original Project

This web version extends my earlier Python/OpenCV-based Sleep Detector built using dlib facial landmarks.

## Author

Aditya Sharma