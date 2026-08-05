import React from "react";
import { motion } from "framer-motion";

export default function ShareResourcesIcon({ glow = true }) {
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
                <linearGradient id="sr-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="sr-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="sr-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#sr-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#sr-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Central share node */}
                <circle cx="256" cy="230" r="42" fill="#f2fff7" filter="url(#sr-shadow)" />
                <circle cx="256" cy="230" r="28" fill="#0c8b72" />
                {/* Share arrow */}
                <path
                    d="M248,220 L264,210 L264,218 L272,218 L272,242 L264,242 L264,250 Z"
                    fill="#f2fff7"
                    transform="rotate(-15,256,230)"
                />

                {/* Top-left document */}
                <rect x="95" y="110" width="80" height="100" rx="14" fill="#f2fff7" filter="url(#sr-shadow)" />
                <rect x="108" y="128" width="54" height="6" rx="3" fill="#91d9b1" />
                <rect x="108" y="142" width="40" height="6" rx="3" fill="#c7f7dc" />
                <rect x="108" y="156" width="48" height="6" rx="3" fill="#91d9b1" />
                <rect x="108" y="170" width="36" height="6" rx="3" fill="#c7f7dc" />

                {/* Top-right document */}
                <rect x="337" y="110" width="80" height="100" rx="14" fill="#f2fff7" filter="url(#sr-shadow)" />
                <rect x="350" y="128" width="54" height="6" rx="3" fill="#91d9b1" />
                <rect x="350" y="142" width="40" height="6" rx="3" fill="#c7f7dc" />
                <rect x="350" y="156" width="48" height="6" rx="3" fill="#91d9b1" />
                <rect x="350" y="170" width="36" height="6" rx="3" fill="#c7f7dc" />

                {/* Bottom document */}
                <rect x="200" y="320" width="80" height="100" rx="14" fill="#f2fff7" filter="url(#sr-shadow)" />
                <rect x="213" y="338" width="54" height="6" rx="3" fill="#91d9b1" />
                <rect x="213" y="352" width="40" height="6" rx="3" fill="#c7f7dc" />
                <rect x="213" y="366" width="48" height="6" rx="3" fill="#91d9b1" />

                {/* Connection lines */}
                <line x1="220" y1="210" x2="155" y2="175" stroke="#fff" strokeWidth="3" opacity="0.5" strokeDasharray="6,4" />
                <line x1="292" y1="210" x2="357" y2="175" stroke="#fff" strokeWidth="3" opacity="0.5" strokeDasharray="6,4" />
                <line x1="256" y1="268" x2="240" y2="320" stroke="#fff" strokeWidth="3" opacity="0.5" strokeDasharray="6,4" />

                {/* Nodes at connections */}
                <circle cx="155" cy="175" r="8" fill="#61f0a8" />
                <circle cx="357" cy="175" r="8" fill="#61f0a8" />
                <circle cx="240" cy="320" r="8" fill="#61f0a8" />
            </motion.g>

            {/* Flying particles */}
            <motion.g
                animate={{ opacity: [0.2, 0.6, 0.2] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
                <circle cx="180" cy="185" r="4" fill="#fff" opacity="0.5" />
                <circle cx="320" cy="185" r="4" fill="#fff" opacity="0.5" />
                <circle cx="248" cy="295" r="4" fill="#fff" opacity="0.5" />
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}