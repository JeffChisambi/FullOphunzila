import React from "react";
import { motion } from "framer-motion";

export default function CentersNearYouIcon({ glow = true }) {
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
                <linearGradient id="cn-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="cn-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="cn-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#cn-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#cn-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            {/* Radar rings */}
            {[140, 110, 80].map((r, i) => (
                <motion.circle
                    key={i}
                    cx="256"
                    cy="240"
                    r={r}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="2"
                    strokeDasharray="8,6"
                    animate={{ r: [r, r + 12, r], opacity: [0.12, 0.04, 0.12] }}
                    transition={{ duration: 3, delay: i * 0.5, repeat: Infinity, ease: "easeInOut" }}
                />
            ))}

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Map pin */}
                <path
                    d="M256,95 C215,95 182,128 182,170 C182,228 256,330 256,330 C256,330 330,228 330,170 C330,128 297,95 256,95Z"
                    fill="#f2fff7"
                    filter="url(#cn-shadow)"
                />
                <circle cx="256" cy="170" r="40" fill="#0c8b72" />

                {/* Building inside pin */}
                <rect x="240" y="155" width="32" height="30" rx="4" fill="#61f0a8" />
                <polygon points="256,142 232,158 280,158" fill="#61f0a8" />
                <rect x="250" y="168" width="12" height="17" rx="3" fill="#0c8b72" />

                {/* Small pins for nearby centers */}
                <circle cx="155" cy="280" r="14" fill="#fff" opacity="0.7" />
                <circle cx="155" cy="280" r="6" fill="#0c8b72" />

                <circle cx="370" cy="250" r="14" fill="#fff" opacity="0.7" />
                <circle cx="370" cy="250" r="6" fill="#0c8b72" />

                <circle cx="310" cy="360" r="14" fill="#fff" opacity="0.7" />
                <circle cx="310" cy="360" r="6" fill="#0c8b72" />
            </motion.g>

            {/* Dotted lines connecting pins */}
            <line x1="256" y1="280" x2="155" y2="280" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="6,4" />
            <line x1="256" y1="260" x2="370" y2="250" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="6,4" />
            <line x1="256" y1="310" x2="310" y2="360" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="6,4" />

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}