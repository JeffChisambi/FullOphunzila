import React from "react";
import { motion } from "framer-motion";

export default function AITutorIcon({ glow = true }) {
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
                <linearGradient id="ai-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="ai-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="ai-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#ai-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#ai-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Robot head */}
                <rect x="165" y="130" width="182" height="160" rx="40" fill="#f2fff7" filter="url(#ai-shadow)" />

                {/* Antenna */}
                <line x1="256" y1="100" x2="256" y2="132" stroke="#91d9b1" strokeWidth="6" strokeLinecap="round" />
                <motion.circle
                    cx="256"
                    cy="92"
                    r="10"
                    fill="#61f0a8"
                    animate={{ scale: [1, 1.3, 1], opacity: [0.8, 1, 0.8] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* Eyes */}
                <circle cx="218" cy="200" r="22" fill="#0c8b72" opacity="0.15" />
                <circle cx="294" cy="200" r="22" fill="#0c8b72" opacity="0.15" />
                <motion.circle
                    cx="218"
                    cy="200"
                    r="10"
                    fill="#16a064"
                    animate={{ cy: [198, 202, 198] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.circle
                    cx="294"
                    cy="200"
                    r="10"
                    fill="#16a064"
                    animate={{ cy: [198, 202, 198] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />

                {/* Smile */}
                <path
                    d="M230,240 Q256,265 282,240"
                    fill="none"
                    stroke="#0c8b72"
                    strokeWidth="5"
                    strokeLinecap="round"
                />

                {/* Ears */}
                <rect x="143" y="185" width="24" height="40" rx="10" fill="#91d9b1" />
                <rect x="345" y="185" width="24" height="40" rx="10" fill="#91d9b1" />

                {/* Chat bubble */}
                <rect x="300" y="310" width="130" height="80" rx="18" fill="#fff" opacity="0.9" />
                <polygon points="320,390 310,410 340,390" fill="#fff" opacity="0.9" />

                {/* Chat lines */}
                <rect x="318" y="330" width="80" height="6" rx="3" fill="#91d9b1" />
                <rect x="318" y="346" width="60" height="6" rx="3" fill="#c7f7dc" />
                <rect x="318" y="362" width="70" height="6" rx="3" fill="#91d9b1" />

                {/* Brain circuit lines */}
                <circle cx="190" cy="160" r="3" fill="#61f0a8" opacity="0.5" />
                <circle cx="320" cy="160" r="3" fill="#61f0a8" opacity="0.5" />
                <line x1="190" y1="160" x2="256" y2="145" stroke="#61f0a8" strokeWidth="1.5" opacity="0.3" />
                <line x1="320" y1="160" x2="256" y2="145" stroke="#61f0a8" strokeWidth="1.5" opacity="0.3" />
            </motion.g>

            {/* Sparkles */}
            <motion.g
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            >
                <text x="120" y="140" fontSize="18" fill="#fff" opacity="0.6">✦</text>
                <text x="400" y="320" fontSize="14" fill="#fff" opacity="0.5">✦</text>
                <text x="380" y="130" fontSize="16" fill="#fff" opacity="0.4">✦</text>
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}