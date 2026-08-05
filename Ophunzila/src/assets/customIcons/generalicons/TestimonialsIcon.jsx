import React from "react";
import { motion } from "framer-motion";

export default function TestimonialsIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Main speech bubble */}
            <path
                d="M4,5 Q4,3 6,3 L22,3 Q24,3 24,5 L24,14 Q24,16 22,16 L13,16 L9,20 L9,16 L6,16 Q4,16 4,14 Z"
                fill={color}
                opacity={active ? 0.85 : 0.6}
            />
            {/* Quote marks inside */}
            <text x="9" y="13" fontSize="9" fontWeight="bold" fill="#fff" opacity="0.85" fontFamily="serif">"</text>
            <text x="16" y="13" fontSize="9" fontWeight="bold" fill="#fff" opacity="0.85" fontFamily="serif">"</text>
            {/* Secondary bubble (stacked behind) */}
            <path
                d="M10,18 Q10,17 11,17 L26,17 Q28,17 28,19 L28,24 Q28,26 26,26 L22,26 L22,29 L18,26 L11,26 Q10,26 10,24 Z"
                fill={color}
                opacity={active ? 0.55 : 0.35}
            />
            {/* Star rating dots */}
            <circle cx="14" cy="21.5" r="1.2" fill="#fff" opacity="0.8" />
            <circle cx="17.5" cy="21.5" r="1.2" fill="#fff" opacity="0.8" />
            <circle cx="21" cy="21.5" r="1.2" fill="#fff" opacity="0.8" />
            {/* Animated glow on main bubble */}
            <motion.circle
                cx="24" cy="3" r="2"
                fill={color}
                animate={active ? { scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Circuit dots at bottom */}
            <circle cx="10" cy="31" r="1.5" fill={color} opacity="0.5" />
            <circle cx="16" cy="32" r="1.5" fill={color} opacity="0.4" />
            <circle cx="22" cy="31" r="1.5" fill={color} opacity="0.5" />
            <line x1="10" y1="29" x2="10" y2="31" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="16" y1="29" x2="16" y2="32" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="22" y1="29" x2="22" y2="31" stroke={color} strokeWidth="1" opacity="0.4" />
        </svg>
    );
}