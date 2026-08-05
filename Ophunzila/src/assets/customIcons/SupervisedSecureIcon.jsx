import React from "react";
import { motion } from "framer-motion";

export default function SupervisedSecureIcon({ glow = true }) {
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
                <linearGradient id="ss-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="ss-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="ss-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#ss-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#ss-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Shield shape */}
                <path
                    d="M256,80 L380,140 C380,140 390,300 256,410 C122,300 132,140 132,140 Z"
                    fill="#0c8b72"
                    opacity="0.45"
                    filter="url(#ss-shadow)"
                    transform="translate(8,8)"
                />
                <path
                    d="M256,80 L380,140 C380,140 390,300 256,410 C122,300 132,140 132,140 Z"
                    fill="#f2fff7"
                    filter="url(#ss-shadow)"
                />
                <path
                    d="M256,100 L362,152 C362,152 370,290 256,388 C142,290 150,152 150,152 Z"
                    fill="none"
                    stroke="#91d9b1"
                    strokeWidth="3"
                />

                {/* Lock body */}
                <rect x="220" y="220" width="72" height="60" rx="14" fill="#0c8b72" />

                {/* Lock shackle */}
                <path
                    d="M234,222 L234,195 C234,172 256,155 278,172 L278,222"
                    fill="none"
                    stroke="#0c8b72"
                    strokeWidth="12"
                    strokeLinecap="round"
                />

                {/* Keyhole */}
                <circle cx="256" cy="244" r="10" fill="#61f0a8" />
                <rect x="252" y="248" width="8" height="16" rx="3" fill="#61f0a8" />

                {/* Checkmark on shield */}
                <path
                    d="M224,170 L248,192 L292,148"
                    fill="none"
                    stroke="#0c8b72"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.35"
                />
            </motion.g>

            {/* Pulse rings */}
            <motion.circle
                cx="256"
                cy="250"
                r="150"
                fill="none"
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="2"
                animate={{ r: [150, 170, 150], opacity: [0.15, 0, 0.15] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}