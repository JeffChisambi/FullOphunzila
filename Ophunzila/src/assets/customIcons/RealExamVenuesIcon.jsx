import React from "react";
import { motion } from "framer-motion";

export default function RealExamVenuesIcon({ glow = true }) {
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
                <linearGradient id="rv-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="rv-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="rv-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#rv-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#rv-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Building base */}
                <rect x="140" y="180" width="232" height="200" rx="18" fill="#f2fff7" filter="url(#rv-shadow)" />

                {/* Roof / triangle */}
                <polygon points="256,110 120,190 392,190" fill="#0c8b72" />
                <polygon points="256,125 145,190 367,190" fill="#0e9e80" />

                {/* Pillars */}
                <rect x="175" y="210" width="22" height="140" rx="6" fill="#91d9b1" />
                <rect x="220" y="210" width="22" height="140" rx="6" fill="#91d9b1" />
                <rect x="270" y="210" width="22" height="140" rx="6" fill="#91d9b1" />
                <rect x="315" y="210" width="22" height="140" rx="6" fill="#91d9b1" />

                {/* Door */}
                <rect x="234" y="300" width="44" height="80" rx="22" fill="#0c8b72" />
                <circle cx="268" cy="340" r="4" fill="#61f0a8" />

                {/* Windows */}
                <rect x="160" y="230" width="28" height="28" rx="6" fill="#0c8b72" opacity="0.18" />
                <rect x="324" y="230" width="28" height="28" rx="6" fill="#0c8b72" opacity="0.18" />

                {/* Steps */}
                <rect x="200" y="375" width="112" height="14" rx="4" fill="#c7f7dc" />
                <rect x="185" y="386" width="142" height="14" rx="4" fill="#a7f0cc" />
            </motion.g>

            {/* Location pin */}
            <motion.g
                animate={{ y: [-4, 4, -4] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            >
                <path
                    d="M390,100 C390,78 410,60 430,60 C450,60 470,78 470,100 C470,130 430,160 430,160 C430,160 390,130 390,100Z"
                    fill="#fff"
                    opacity="0.9"
                />
                <circle cx="430" cy="98" r="14" fill="#0c8b72" />
            </motion.g>

            <ellipse cx="256" cy="420" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}