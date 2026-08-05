import React from "react";
import { motion } from "framer-motion";

export default function OfficiallyRecognizedIcon({ glow = true }) {
    return (
        <svg
            viewBox="0 0 512 512"
            className="w-full h-full max-w-[512px]"
            style={{
                filter: glow
                    ? "drop-shadow(0 18px 30px rgba(16,185,129,0.25))"
                    : "drop-shadow(0 8px 18px rgba(0,0,0,0.15))",
            }}
        >
            <defs>
                <linearGradient id="or-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="or-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <linearGradient id="or-ribbon" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#61f0a8" />
                    <stop offset="100%" stopColor="#0c8b72" />
                </linearGradient>
                <filter id="or-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#or-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#or-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Certificate paper */}
                <rect x="120" y="100" width="272" height="220" rx="22" fill="#0c8b72" opacity="0.4" filter="url(#or-shadow)" />
                <rect x="110" y="88" width="272" height="220" rx="22" fill="#f2fff7" filter="url(#or-shadow)" />

                {/* Header line */}
                <rect x="180" y="115" width="132" height="10" rx="5" fill="#91d9b1" />

                {/* Text lines */}
                <rect x="155" y="145" width="182" height="8" rx="4" fill="#c7f7dc" />
                <rect x="170" y="165" width="152" height="8" rx="4" fill="#c7f7dc" />
                <rect x="160" y="185" width="172" height="8" rx="4" fill="#c7f7dc" />

                {/* Signature line */}
                <line x1="175" y1="240" x2="270" y2="240" stroke="#91d9b1" strokeWidth="2" strokeDasharray="6,4" />
                <line x1="280" y1="240" x2="350" y2="240" stroke="#91d9b1" strokeWidth="2" strokeDasharray="6,4" />

                {/* Gold seal */}
                <circle cx="310" cy="270" r="38" fill="url(#or-ribbon)" opacity="0.95" />
                <circle cx="310" cy="270" r="30" fill="#fff" opacity="0.3" />
                {/* Star in seal */}
                <polygon
                    points="310,245 316,260 332,262 320,273 323,289 310,281 297,289 300,273 288,262 304,260"
                    fill="#0c8b72"
                />

                {/* Ribbons hanging from seal */}
                <path d="M290,300 L280,370 L298,345 L310,375 L310,300" fill="#61f0a8" opacity="0.85" />
                <path d="M330,300 L340,370 L322,345 L310,375 L310,300" fill="#0c8b72" opacity="0.85" />
            </motion.g>

            {/* Checkmark badge top-right */}
            <motion.g
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
                <circle cx="400" cy="100" r="32" fill="#fff" opacity="0.9" />
                <path
                    d="M384,100 L396,112 L418,88"
                    fill="none"
                    stroke="#0c8b72"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}