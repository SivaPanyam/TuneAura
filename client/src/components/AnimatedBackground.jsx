// src/components/AnimatedBackground.jsx
import React from "react";
import { useTheme } from "../context/ThemeContext";

export default function AnimatedBackground() {
  const { currentMood } = useTheme();

  // normalize key (in case)
  const mood = (currentMood || "Neutral").charAt(0).toUpperCase() + (currentMood || "Neutral").slice(1);

  return (
    <div
      aria-hidden="true"
      className={`animated-bg fixed inset-0 pointer-events-none z-0 ${
        {
          Happy: "bg-happy",
          Sad: "bg-sad",
          Angry: "bg-angry",
          Neutral: "bg-neutral",
          Fear: "bg-fear",
          Surprise: "bg-surprise",
          Disgust: "bg-disgust",
        }[mood] || "bg-neutral"
      }`}
    >
      {/* Particles container (each mood CSS handles child styling) */}
      <div className="anim-layer w-full h-full overflow-hidden">
        {/* Create several generic elements that the CSS will style/animate */}
        <span className="p1" />
        <span className="p2" />
        <span className="p3" />
        <span className="p4" />
        <span className="p5" />
        <span className="p6" />
        <span className="p7" />
        <span className="p8" />
        <span className="p9" />
        <span className="p10" />
      </div>
    </div>
  );
}
