import { useState, useRef, useEffect } from "react";
import * as faceapi from "face-api.js";

/**
 * EmotionScanner component:
 * - Opens webcam when triggered
 * - Detects dominant emotion using face-api.js
 * - Returns detected emotion and closes camera automatically
 */
export default function EmotionScanner({ onDetect, onClose }) {
  const videoRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // load face-api models
  useEffect(() => {
    async function loadModels() {
      try {
        const MODEL_URL = "/models";
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        startVideo();
      } catch (err) {
        setError("Model loading failed: " + err.message);
      }
    }
    loadModels();
  }, []);

  // start webcam
  async function startVideo() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setLoading(false);
      }
    } catch {
      setError("Camera access denied or unavailable.");
    }
  }

  // detect emotion
  async function detectEmotion() {
    if (!videoRef.current) return;
    const detections = await faceapi
      .detectSingleFace(videoRef.current, new faceapi.SsdMobilenetv1Options())
      .withFaceExpressions();

    if (detections && detections.expressions) {
      const expressions = detections.expressions;
      console.log(expressions); // Log expressions for debugging
      const emotion = Object.keys(expressions).reduce((a, b) =>
        expressions[a] > expressions[b] ? a : b
      );
      stopCamera();
      if (onDetect) onDetect(emotion);
    } else {
      alert("No face detected. Try again.");
    }
  }

  // stop webcam
  function stopCamera() {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
    }
    if (onClose) onClose();
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center text-white z-50">
      <h2 className="text-xl font-semibold mb-4">Emotion Scanner</h2>
      {error && <p className="text-red-400 mb-2">{error}</p>}
      {loading ? (
        <p>Loading models...</p>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          muted
          className="w-80 h-60 rounded-lg border border-gray-600 object-cover"
        />
      )}

      <div className="flex gap-4 mt-4">
        <button
          onClick={detectEmotion}
          className="px-4 py-2 bg-green-600 rounded hover:bg-green-700 transition"
        >
          Detect Emotion
        </button>
        <button
          onClick={() => {
            stopCamera();
            if (onClose) onClose();
          }}
          className="px-4 py-2 bg-red-600 rounded hover:bg-red-700 transition"
        >
          Close
        </button>
      </div>
    </div>
  );
}
