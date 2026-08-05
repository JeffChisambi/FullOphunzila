import React from "react";
import { motion } from "framer-motion";

export default function DiscussionGroupsIcon({ glow = true }) {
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
                <linearGradient id="dg-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="dg-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="dg-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#dg-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#dg-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Main chat bubble */}
                <rect x="130" y="120" width="200" height="130" rx="28" fill="#f2fff7" filter="url(#dg-shadow)" />
                <polygon points="180,250 160,285 210,250" fill="#f2fff7" />

                {/* Lines in main bubble */}
                <rect x="160" y="152" width="140" height="8" rx="4" fill="#91d9b1" />
                <rect x="160" y="172" width="110" height="8" rx="4" fill="#c7f7dc" />
                <rect x="160" y="192" width="130" height="8" rx="4" fill="#91d9b1" />

                {/* Second chat bubble */}
                <rect x="220" y="270" width="180" height="100" rx="24" fill="#fff" opacity="0.85" filter="url(#dg-shadow)" />
                <polygon points="350,370 380,400 340,370" fill="#fff" opacity="0.85" />

                {/* Lines in second bubble */}
                <rect x="248" y="295" width="120" height="7" rx="4" fill="#91d9b1" />
                <rect x="248" y="312" width="90" height="7" rx="4" fill="#c7f7dc" />
                <rect x="248" y="329" width="110" height="7" rx="4" fill="#91d9b1" />

                {/* Third small bubble */}
                <motion.g
                    animate={{ scale: [0.95, 1.05, 0.95] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                    <rect x="100" y="310" width="100" height="60" rx="18" fill="#fff" opacity="0.7" />
                    <polygon points="130,370 115,392 150,370" fill="#fff" opacity="0.7" />
                    <rect x="118" y="328" width="64" height="6" rx="3" fill="#91d9b1" />
                    <rect x="118" y="342" width="48" height="6" rx="3" fill="#c7f7dc" />
                </motion.g>

                {/* People avatars */}
                <circle cx="145" cy="298" r="16" fill="#0c8b72" />
                <circle cx="145" cy="293" r="8" fill="#61f0a8" />

                <circle cx="395" cy="415" r="16" fill="#0c8b72" />
                <circle cx="395" cy="410" r="8" fill="#61f0a8" />

                <circle cx="100" cy="405" r="14" fill="#0c8b72" opacity="0.7" />
                <circle cx="100" cy="400" r="7" fill="#61f0a8" />
            </motion.g>

            {/* Typing dots */}
            <motion.g
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
                <circle cx="165" cy="218" r="5" fill="#0c8b72" opacity="0.4" />
                <circle cx="182" cy="218" r="5" fill="#0c8b72" opacity="0.6" />
                <circle cx="199" cy="218" r="5" fill="#0c8b72" opacity="0.8" />
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}