"use client";

import { useEffect, useRef } from "react";

interface CallVisualizerProps {
  isSpeaking: boolean;
  isListening: boolean;
  audioLevel: number;
}

export function CallVisualizer({
  isSpeaking,
  isListening,
  audioLevel,
}: CallVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      phase += 0.05;

      // Determine state colors and wave amplitude
      let primaryColor = "rgba(99, 102, 241, 0.8)"; // Indigo default
      let secondaryColor = "rgba(168, 85, 247, 0.4)"; // Purple glow
      let amplitude = 8;

      if (isSpeaking) {
        // Agent speaking - energetic green/emerald animation
        primaryColor = "rgba(16, 185, 129, 0.9)";
        secondaryColor = "rgba(52, 211, 153, 0.5)";
        amplitude = 25 + Math.sin(phase * 2) * 12;
      } else if (isListening) {
        // User speaking - dynamic audio level blue animation
        primaryColor = "rgba(59, 130, 246, 0.9)";
        secondaryColor = "rgba(96, 165, 250, 0.5)";
        amplitude = 12 + audioLevel * 35;
      }

      // Draw background glow circle
      const gradient = ctx.createRadialGradient(
        width / 2,
        height / 2,
        10,
        width / 2,
        height / 2,
        width / 3
      );
      gradient.addColorStop(0, secondaryColor);
      gradient.addColorStop(1, "transparent");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, width / 3, 0, Math.PI * 2);
      ctx.fill();

      // Draw 3 layered sinewaves
      const waves = [
        { count: 2, speed: 1, alpha: 0.8, ampMult: 1 },
        { count: 3, speed: 1.5, alpha: 0.5, ampMult: 0.7 },
        { count: 1.5, speed: 0.8, alpha: 0.3, ampMult: 1.3 },
      ];

      waves.forEach((wave) => {
        ctx.beginPath();
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 2.5;

        for (let x = 0; x < width; x += 2) {
          const normalizedX = (x / width) * Math.PI * 2 * wave.count;
          const y =
            centerY +
            Math.sin(normalizedX + phase * wave.speed) *
              amplitude *
              wave.ampMult *
              Math.sin((x / width) * Math.PI); // Envelope to taper ends

          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [audioLevel, isListening, isSpeaking]);

  return (
    <div className="relative flex items-center justify-center w-full h-32 my-4 rounded-2xl glass overflow-hidden border border-white/10">
      <canvas
        ref={canvasRef}
        width={480}
        height={128}
        className="w-full h-full object-cover"
      />
      <div className="absolute bottom-2 left-4 text-[11px] tracking-wider uppercase font-medium text-white/50 flex items-center gap-1.5">
        <span
          className={`w-2 h-2 rounded-full ${
            isSpeaking
              ? "bg-emerald-400 animate-ping"
              : isListening
              ? "bg-blue-400 animate-pulse"
              : "bg-white/30"
          }`}
        />
        {isSpeaking
          ? "Alex (Grok Voice) Speaking..."
          : isListening
          ? "Listening to Your Mic..."
          : "Call Active"}
      </div>
    </div>
  );
}
