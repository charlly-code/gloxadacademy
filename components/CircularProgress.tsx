"use client";
import { useEffect, useState } from "react";

export default function CircularProgress({ size = 200, progress = 90 }) {
  const [dashOffset, setDashOffset] = useState(0);

  useEffect(() => {
    const circumference = 2 * Math.PI * (size / 2 - 10);
    setDashOffset(circumference - (progress / 100) * circumference);
  }, [progress, size]);

  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius;

  // ✅ Change color based on progress
  const progressColor = progress <= 50 ? "red" : "green";

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
      }}
    >
      <svg
        width={size}
        height={size}
        style={{ transform: "rotate(-90deg)" }}
      >
        {/* Background Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#ddd"
          strokeWidth="20"
          fill="transparent"
        />

        {/* Progress Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={progressColor}
          strokeWidth="20"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{
            transition: "stroke-dashoffset 0.5s ease, stroke 0.5s ease",
          }}
        />
      </svg>

      {/* ✅ Center Content */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          textAlign: "center",
          fontSize: "14px",
          maxWidth: size - 40,
          lineHeight: "1.4",
        }}
      >
        {progress > 50 ? (
          <>
            <p className="result-percentage" style={{ fontSize: "20px", margin: "5px 0" }}>
              {progress}%
            </p>
            <p className="result-salute" style={{ fontSize: "16px", fontWeight: "bold", margin: "5px 0" }}>
              🎉 Congratulations!
            </p>
            <p className="result-salute" style={{ fontSize: "12px", margin: "5px 0" }}>
              You scored {progress}% – an outstanding performance! Keep up the excellent work
              and continue striving for excellence. 👏📚
            </p>
          </>
        ) : (
          <>
            <p style={{ fontSize: "20px", margin: "5px 0" }}>{progress}%</p>
            <p style={{ fontSize: "16px", fontWeight: "bold", margin: "5px 0" }}>
              💪 Well done!
            </p>
            <p style={{ fontSize: "12px", margin: "5px 0" }}>
              You’ve made a great effort. Don’t be discouraged – every step is part of
              the learning journey. Keep pushing, and you’ll get even better! 🌱✨
            </p>
          </>
        )}
      </div>
    </div>
  );
}
