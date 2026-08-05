import React from "react";
import { motion } from "framer-motion";

export default function HistoryIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Hourglass top triangle */}
            <path
                d="M8,4 L24,4 L16,16 Z"
                stroke={color}
                strokeWidth="1.6"
                strokeLinejoin="round"
                fill={color}
                fillOpacity={active ? 0.12 : 0.06}
            />
            {/* Hourglass bottom triangle */}
            <path
                d="M8,28 L24,28 L16,16 Z"
                stroke={color}
                strokeWidth="1.6"
                strokeLinejoin="round"
                fill={color}
                fillOpacity={active ? 0.15 : 0.08}
            />
            {/* Top bar */}
            <line x1="6" y1="4" x2="26" y2="4" stroke={color} strokeWidth="2" strokeLinecap="round" opacity={active ? 0.85 : 0.6} />
            {/* Bottom bar */}
            <line x1="6" y1="28" x2="26" y2="28" stroke={color} strokeWidth="2" strokeLinecap="round" opacity={active ? 0.85 : 0.6} />
            {/* Sand in top */}
            <path
                d="M12,7 L20,7 L16,13 Z"
                fill={color}
                opacity={active ? 0.5 : 0.3}
            />
            {/* Sand in bottom */}
            <path
                d="M11,25 L21,25 L16,19 Z"
                fill={color}
                opacity={active ? 0.6 : 0.35}
            />
            {/* Falling sand stream */}
            <motion.line
                x1="16" y1="14" x2="16" y2="18"
                stroke={color}
                strokeWidth="1.2"
                strokeLinecap="round"
                opacity={active ? 0.7 : 0.35}
                animate={active ? { opacity: [0.3, 0.8, 0.3] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
            />
            {/* Sand particles */}
            <motion.circle
                cx="16" cy="16" r="0.8"
                fill={color}
                opacity={active ? 0.8 : 0.4}
                animate={active ? { cy: [15, 19, 15], opacity: [0.5, 1, 0.5] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Clock marks around */}
            <circle cx="3" cy="16" r="1" fill={color} opacity="0.35" />
            <circle cx="29" cy="16" r="1" fill={color} opacity="0.35" />
            <circle cx="16" cy="1" r="1" fill={color} opacity="0.35" />
            <circle cx="16" cy="31" r="1" fill={color} opacity="0.35" />
            {/* Scroll accent */}
            <path
                d="M27,7 Q29,7 29,9 L29,12 Q29,13 28,13"
                stroke={color}
                strokeWidth="1"
                strokeLinecap="round"
                fill="none"
                opacity={active ? 0.5 : 0.3}
            />
            <path
                d="M28,13 Q27,13 27,12 L27,10"
                stroke={color}
                strokeWidth="1"
                strokeLinecap="round"
                fill="none"
                opacity={active ? 0.5 : 0.3}
            />
        </svg>
    );
}