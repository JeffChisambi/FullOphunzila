import React from "react";
import { motion } from "framer-motion";

export default function GeographyIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Globe outline */}
            <circle cx="16" cy="16" r="12" stroke={color} strokeWidth="1.6" fill={color} fillOpacity={active ? 0.12 : 0.06} opacity={active ? 0.9 : 0.6} />
            {/* Vertical axis line */}
            <line x1="16" y1="4" x2="16" y2="28" stroke={color} strokeWidth="0.9" opacity="0.35" />
            {/* Horizontal equator */}
            <ellipse cx="16" cy="16" rx="12" ry="4.5" stroke={color} strokeWidth="1" fill="none" opacity={active ? 0.55 : 0.3} />
            {/* Upper latitude arc */}
            <ellipse cx="16" cy="11" rx="9" ry="3" stroke={color} strokeWidth="0.8" fill="none" opacity="0.28" />
            {/* Lower latitude arc */}
            <ellipse cx="16" cy="21" rx="9" ry="3" stroke={color} strokeWidth="0.8" fill="none" opacity="0.28" />
            {/* Meridian 2 (tilted ellipse) */}
            <ellipse cx="16" cy="16" rx="6" ry="12" stroke={color} strokeWidth="0.8" fill="none" opacity="0.28" />

            {/* Continent shapes */}
            {/* Americas-like blob */}
            <path d="M10,10 Q8,12 9,15 Q10,18 9,21 Q10,22 11,20 Q13,17 12,14 Q13,11 11,10Z"
                fill={color} opacity={active ? 0.65 : 0.38} />
            {/* Europe/Africa-like blob */}
            <path d="M17,9 Q19,8 20,10 Q21,12 20,14 Q21,16 20,20 Q18,22 17,20 Q16,17 17,14 Q16,11 17,9Z"
                fill={color} opacity={active ? 0.65 : 0.38} />
            {/* Asia hint */}
            <path d="M21,10 Q24,9 25,12 Q24,14 22,13 Q21,12 21,10Z"
                fill={color} opacity={active ? 0.55 : 0.3} />

            {/* Map pin */}
            <motion.circle
                cx="16" cy="8" r="2.2"
                fill={color}
                opacity={active ? 0.9 : 0.55}
                animate={active ? { scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] } : {}}
                transition={{ duration: 1.6, repeat: Infinity }}
            />
            <path d="M16,10 L16,14" stroke={color} strokeWidth="1.4" strokeLinecap="round" opacity={active ? 0.8 : 0.45} />

            {/* Pole dots */}
            <circle cx="16" cy="4" r="1" fill={color} opacity="0.4" />
            <circle cx="16" cy="28" r="1" fill={color} opacity="0.4" />
        </svg>
    );
}