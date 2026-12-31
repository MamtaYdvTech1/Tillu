import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 42,
          background: "linear-gradient(135deg, #FFFFFF 0%, #F5F0FF 100%)",
          border: "5px solid #DDD6FE",
        }}
      >
        <svg width="128" height="128" viewBox="0 0 64 64" fill="none">
          <defs>
            <linearGradient id="apple-frame" x1="10" y1="14" x2="54" y2="50" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="35%" stopColor="#7C3AED" />
              <stop offset="72%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <path
            d="M11 20.5L53 14V50L11 43.5V20.5Z"
            fill="#FFFFFF"
            stroke="url(#apple-frame)"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d="M18.5 29V23.8L25.5 22.8"
            stroke="#0891B2"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="3" fill="url(#apple-frame)" />
          <path
            d="M38.5 41.2L45.5 42.2V36"
            stroke="#DB2777"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
