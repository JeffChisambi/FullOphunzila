import React from "react";
import { motion } from "framer-motion";

export default function VideosNotesIcon({ glow = true }) {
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
                <linearGradient id="vn-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="vn-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="vn-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#vn-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#vn-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Video screen */}
                <rect x="100" y="105" width="240" height="165" rx="22" fill="#0c8b72" opacity="0.4" filter="url(#vn-shadow)" transform="translate(6,6)" />
                <rect x="100" y="105" width="240" height="165" rx="22" fill="#f2fff7" filter="url(#vn-shadow)" />

                {/* Screen inner */}
                <rect x="115" y="118" width="210" height="138" rx="14" fill="#0c8b72" opacity="0.08" />

                {/* Play button */}
                <circle cx="220" cy="188" r="34" fill="#0c8b72" opacity="0.85" />
                <polygon points="210,170 210,206 242,188" fill="#f2fff7" />

                {/* Progress bar */}
                <rect x="125" y="242" width="190" height="6" rx="3" fill="#c7f7dc" />
                <rect x="125" y="242" width="95" height="6" rx="3" fill="#0c8b72" />
                <circle cx="220" cy="245" r="5" fill="#fff" />

                {/* Notepad */}
                <rect x="280" y="240" width="150" height="180" rx="18" fill="#f2fff7" filter="url(#vn-shadow)" />
                <rect x="280" y="240" width="150" height="30" rx="18" fill="#0c8b72" opacity="0.15" />

                {/* Spiral binding */}
                {[0, 1, 2, 3].map((i) => (
                    <circle key={i} cx="285" cy={290 + i * 30} r="5" fill="#91d9b1" />
                ))}

                {/* Note lines */}
                {[0, 1, 2, 3].map((i) => (
                    <line
                        key={i}
                        x1="305"
                        y1={290 + i * 30}
                        x2="410"
                        y2={290 + i * 30}
                        stroke="#c7f7dc"
                        strokeWidth="5"
                        strokeLinecap="round"
                    />
                ))}

                {/* Pencil on notepad */}
                <rect x="370" y="355" width="50" height="10" rx="5" fill="#61f0a8" transform="rotate(-30,395,360)" />
                <polygon points="365,370 358,380 372,376" fill="#0c8b72" transform="rotate(-30,365,375)" />
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}