import React from "react";
import { motion } from "framer-motion";

export default function GiveExamplesIcon({ glow = true }) {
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
                <linearGradient id="ge-bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#33c278" />
                    <stop offset="55%" stopColor="#16a064" />
                    <stop offset="100%" stopColor="#0d6644" />
                </linearGradient>
                <radialGradient id="ge-hl" cx="30%" cy="18%" r="70%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </radialGradient>
                <filter id="ge-shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#065f46" floodOpacity="0.28" />
                </filter>
            </defs>

            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#ge-bg)" />
            <rect x="20" y="20" width="472" height="472" rx="95" fill="url(#ge-hl)" />
            <rect x="44" y="44" width="424" height="424" rx="78" fill="none" stroke="rgba(0,0,0,0.10)" strokeWidth="10" />

            <motion.g
                initial={{ y: 3 }}
                animate={{ y: [3, -2, 3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
                {/* Three example cards stacked / fanned */}

                {/* Card 3 (back) */}
                <rect
                    x="195" y="130" width="190" height="135" rx="20"
                    fill="#b2f0d4" opacity="0.6"
                    transform="rotate(8, 290, 197)"
                />

                {/* Card 2 (middle) */}
                <rect
                    x="175" y="125" width="190" height="135" rx="20"
                    fill="#d9faea" opacity="0.8"
                    transform="rotate(-4, 270, 192)"
                />

                {/* Card 1 (front) — main example */}
                <rect x="158" y="118" width="196" height="138" rx="22" fill="#f2fff7" filter="url(#ge-shadow)" />

                {/* Lightbulb on card */}
                <circle cx="256" cy="162" r="26" fill="#16a064" opacity="0.12" />
                <ellipse cx="256" cy="158" rx="14" ry="18" fill="#ffb703" opacity="0.9" />
                <rect x="249" y="172" width="14" height="6" rx="3" fill="#d97706" />
                <rect x="251" y="178" width="10" height="5" rx="2.5" fill="#d97706" />
                {/* Rays */}
                <line x1="256" y1="134" x2="256" y2="126" stroke="#ffb703" strokeWidth="3" strokeLinecap="round" />
                <line x1="274" y1="140" x2="280" y2="134" stroke="#ffb703" strokeWidth="3" strokeLinecap="round" />
                <line x1="238" y1="140" x2="232" y2="134" stroke="#ffb703" strokeWidth="3" strokeLinecap="round" />

                {/* "e.g." label */}
                <text x="256" y="225" textAnchor="middle" fontSize="24" fontWeight="900" fill="#16a064" fontFamily="sans-serif" opacity="0.7">e.g.</text>

                {/* Connecting dots = "until you understand" loop */}
                {/* Curved arrow looping down */}
                <motion.path
                    d="M200,275 Q130,310 160,370 Q190,420 256,420 Q322,420 352,370 Q382,310 312,275"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="10,6"
                    opacity="0.5"
                    animate={{ strokeDashoffset: [0, -32] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
                {/* Arrow head at end of loop */}
                <polygon points="296,268 314,282 302,292" fill="#fff" opacity="0.5" />

                {/* Understanding meter — progress dots */}
                <rect x="138" y="295" width="236" height="44" rx="22" fill="#fff" opacity="0.15" />

                {/* Dot 1 — dim */}
                <circle cx="172" cy="317" r="12" fill="#fff" opacity="0.3" />
                <text x="172" y="322" textAnchor="middle" fontSize="12" fill="#16a064" fontWeight="700">?</text>

                {/* Dot 2 — mid */}
                <circle cx="224" cy="317" r="12" fill="#fff" opacity="0.5" />
                <text x="224" y="322" textAnchor="middle" fontSize="12" fill="#16a064" fontWeight="700">~</text>

                {/* Dot 3 — bright = understood */}
                <circle cx="276" cy="317" r="12" fill="#fff" opacity="0.75" />
                <path d="M269,317 L274,322 L284,311" fill="none" stroke="#16a064" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                {/* Dot 4 — star = mastered */}
                <motion.circle
                    cx="328" cy="317" r="14"
                    fill="#ffb703"
                    opacity="0.9"
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                />
                <text x="328" y="322" textAnchor="middle" fontSize="14" fill="#fff" fontWeight="800">★</text>

                {/* "Understood!" badge */}
                <motion.g
                    animate={{ y: [-3, 3, -3] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                >
                    <rect x="168" y="360" width="176" height="50" rx="25" fill="#fff" opacity="0.9" filter="url(#ge-shadow)" />
                    <text x="256" y="391" textAnchor="middle" fontSize="18" fontWeight="800" fill="#16a064" fontFamily="sans-serif">Got it! ✓</text>
                </motion.g>
            </motion.g>

            <ellipse cx="256" cy="110" rx="170" ry="70" fill="rgba(255,255,255,0.10)" />
        </svg>
    );
}