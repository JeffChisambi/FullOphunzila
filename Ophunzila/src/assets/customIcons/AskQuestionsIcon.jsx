import React from "react";
import { motion } from "framer-motion";

export default function AskQuestionsIcon({ glow = true }) {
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
                <linearGradient id="aq-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="aq-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="aq-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#aq-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#aq-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Speech bubble */}
                <rect x="120" y="100" width="272" height="200" rx="40" fill="#f2fff7" filter="url(#aq-shadow)" />
                <polygon points="200,300 170,360 240,300" fill="#f2fff7" />

                {/* Big question mark */}
                <text
                    x="256"
                    y="240"
                    textAnchor="middle"
                    fontSize="120"
                    fontWeight="900"
                    fill="#16a064"
                    fontFamily="sans-serif"
                    opacity="0.85"
                >
                    ?
                </text>

                {/* Small floating question marks */}
                <motion.text
                    x="370"
                    y="155"
                    fontSize="36"
                    fontWeight="800"
                    fill="#fff"
                    opacity="0.4"
                    animate={{ y: [155, 145, 155], opacity: [0.4, 0.6, 0.4] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                    ?
                </motion.text>
                <motion.text
                    x="105"
                    y="185"
                    fontSize="28"
                    fontWeight="800"
                    fill="#fff"
                    opacity="0.3"
                    animate={{ y: [185, 175, 185], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                >
                    ?
                </motion.text>

                {/* Hand/raise icon */}
                <g transform="translate(300,340)">
                    <rect x="0" y="20" width="50" height="65" rx="14" fill="#f2fff7" filter="url(#aq-shadow)" />
                    {/* Fingers */}
                    <rect x="4" y="0" width="10" height="35" rx="5" fill="#f2fff7" />
                    <rect x="17" y="-8" width="10" height="43" rx="5" fill="#f2fff7" />
                    <rect x="30" y="-4" width="10" height="38" rx="5" fill="#f2fff7" />
                    <rect x="43" y="4" width="10" height="30" rx="5" fill="#f2fff7" />
                    {/* Wrist */}
                    <rect x="10" y="80" width="30" height="20" rx="6" fill="#e6fbef" />
                </g>
            </motion.g>

            {/* Light bulb sparkles */}
            <motion.g
                animate={{ opacity: [0.2, 0.7, 0.2] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            >
                <circle cx="400" cy="100" r="5" fill="#61f0a8" />
                <circle cx="415" cy="120" r="3" fill="#61f0a8" opacity="0.6" />
                <circle cx="390" cy="85" r="3" fill="#61f0a8" opacity="0.6" />
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}