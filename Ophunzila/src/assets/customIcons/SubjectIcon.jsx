import React from "react";
import { motion } from "framer-motion";

export default function SubjectIcon({ glow = true }) {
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
                <linearGradient id="sb-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="sb-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="sb-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#sb-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#sb-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Open book - left page */}
                <path
                    d="M256,150 L130,130 C118,128 110,138 110,150 L110,340 C110,352 118,362 130,360 L256,340Z"
                    fill="#f2fff7"
                    filter="url(#sb-shadow)"
                />

                {/* Open book - right page */}
                <path
                    d="M256,150 L382,130 C394,128 402,138 402,150 L402,340 C402,352 394,362 382,360 L256,340Z"
                    fill="#e6fbef"
                    filter="url(#sb-shadow)"
                />

                {/* Spine */}
                <rect x="250" y="145" width="12" height="200" rx="6" fill="#0c8b72" opacity="0.3" />

                {/* Left page lines */}
                {[0, 1, 2, 3, 4].map((i) => (
                    <line
                        key={`l${i}`}
                        x1="140"
                        y1={180 + i * 30}
                        x2="240"
                        y2={175 + i * 30}
                        stroke="#91d9b1"
                        strokeWidth="6"
                        strokeLinecap="round"
                    />
                ))}

                {/* Right page lines */}
                {[0, 1, 2, 3, 4].map((i) => (
                    <line
                        key={`r${i}`}
                        x1="272"
                        y1={175 + i * 30}
                        x2="380"
                        y2={180 + i * 30}
                        stroke="#c7f7dc"
                        strokeWidth="6"
                        strokeLinecap="round"
                    />
                ))}

                {/* Bookmark */}
                <path
                    d="M350,125 L350,200 L365,185 L380,200 L380,125Z"
                    fill="#61f0a8"
                />

                {/* Subject icons on pages */}
                <text x="180" y="215" textAnchor="middle" fontSize="28" fill="#0c8b72" opacity="0.5">∑</text>
                <text x="340" y="215" textAnchor="middle" fontSize="28" fill="#0c8b72" opacity="0.5">⚗</text>
            </motion.g>

            {/* Floating atoms/symbols */}
            <motion.g
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "256px 256px" }}
            >
                <circle cx="256" cy="80" r="8" fill="rgba(255,255,255,0.3)" />
                <circle cx="430" cy="256" r="6" fill="rgba(255,255,255,0.2)" />
                <circle cx="82" cy="300" r="7" fill="rgba(255,255,255,0.25)" />
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}