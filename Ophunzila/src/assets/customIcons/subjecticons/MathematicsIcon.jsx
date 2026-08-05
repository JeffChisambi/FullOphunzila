import React from "react";
import { motion } from "framer-motion";

export default function MathematicsIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";
    const colorLight = active ? "#1dbb8d" : "#4dd9b0";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">

            {/* -- GRAPH AXES -- */}
            {/* Y axis */}
            <line x1="6" y1="3" x2="6" y2="27" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity={active ? 0.85 : 0.6} />
            {/* X axis */}
            <line x1="6" y1="27" x2="30" y2="27" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity={active ? 0.85 : 0.6} />
            {/* Y axis arrow */}
            <path d="M4.5,4.5 L6,2.5 L7.5,4.5" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={active ? 0.85 : 0.6} />
            {/* X axis arrow */}
            <path d="M28.5,25.5 L30.5,27 L28.5,28.5" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={active ? 0.85 : 0.6} />

            {/* -- GRID TICKS on axes -- */}
            <line x1="12" y1="26" x2="12" y2="28" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
            <line x1="18" y1="26" x2="18" y2="28" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
            <line x1="24" y1="26" x2="24" y2="28" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
            <line x1="5" y1="21" x2="7" y2="21" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
            <line x1="5" y1="15" x2="7" y2="15" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
            <line x1="5" y1="9" x2="7" y2="9" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4" />

            {/* -- SINE WAVE CURVE -- smooth, clear wave across the graph */}
            <path
                d="M6,18 C9,18 10,9 13,9 C16,9 17,27 20,27 C23,27 24,15 27,15"
                stroke={colorLight}
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
                opacity={active ? 0.9 : 0.55}
            />

            {/* -- AREA FILL under the curve -- */}
            <path
                d="M6,18 C9,18 10,9 13,9 C16,9 17,27 20,27 C23,27 24,15 27,15 L27,27 L6,27 Z"
                fill={color}
                fillOpacity={active ? 0.12 : 0.06}
            />

            {/* -- DATA POINTS on curve -- */}
            <circle cx="6" cy="18" r="1.8" fill={color} opacity={active ? 0.9 : 0.6} />
            <circle cx="13" cy="9" r="1.8" fill="#fff" opacity="0.95" />
            <circle cx="20" cy="27" r="1.8" fill={color} opacity={active ? 0.9 : 0.6} />
            <circle cx="27" cy="15" r="1.8" fill="#fff" opacity="0.95" />

            {/* -- FORMULA LABEL: "f(x)" top-right -- */}
            <text x="20" y="8" fill={color} fontSize="6.5" fontWeight="bold" fontFamily="serif" opacity={active ? 0.85 : 0.5}>f(x)</text>

            {/* -- ANIMATED TRAVELLING DOT along curve (active only) -- */}
            {active && (
                <motion.circle
                    cx="6" cy="18" r="2.5"
                    fill={color}
                    opacity={0.5}
                    animate={{
                        cx: [6, 10, 13, 17, 20, 24, 27],
                        cy: [18, 12, 9, 18, 27, 20, 15],
                        opacity: [0.3, 0.7, 0.9, 0.7, 0.9, 0.7, 0.3],
                    }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                />
            )}

            {/* -- GLOW on peak point (active) -- */}
            <motion.circle
                cx="13" cy="9" r="2.2"
                fill={colorLight}
                opacity={active ? 0.3 : 0}
                animate={active ? { scale: [1, 1.6, 1], opacity: [0.2, 0.5, 0.2] } : {}}
                transition={{ duration: 1.8, repeat: Infinity }}
            />
        </svg>
    );
}