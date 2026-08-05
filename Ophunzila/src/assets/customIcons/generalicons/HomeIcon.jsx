import React from "react";
import { motion } from "framer-motion";

export default function HomeIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Roof */}
            <path
                d="M4,16 L16,5 L28,16"
                fill="none"
                stroke={color}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={active ? 0.95 : 0.7}
            />
            {/* House body */}
            <path
                d="M7,15 L7,26 Q7,27 8,27 L13,27 L13,20 Q13,19 14,19 L18,19 Q19,19 19,20 L19,27 L24,27 Q25,27 25,26 L25,15"
                fill={color}
                opacity={active ? 0.85 : 0.6}
            />
            {/* Door detail */}
            <rect x="13" y="20" width="6" height="7" rx="1" fill={color} opacity="0.15" stroke="#fff" strokeWidth="0.8" strokeOpacity="0.5" />
            {/* Window left */}
            <rect x="9" y="18" width="3" height="3" rx="0.8" fill="#fff" opacity="0.8" />
            {/* Window right */}
            <rect x="20" y="18" width="3" height="3" rx="0.8" fill="#fff" opacity="0.8" />
            {/* Chimney */}
            <rect x="20" y="8" width="3" height="5" rx="1" fill={color} opacity={active ? 0.9 : 0.65} />
            {/* Chimney smoke / spark */}
            <motion.circle
                cx="21.5" cy="7" r="2"
                fill={color}
                animate={active ? { scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Circuit dots at bottom */}
            <circle cx="10" cy="29" r="1.5" fill={color} opacity="0.5" />
            <circle cx="16" cy="30" r="1.5" fill={color} opacity="0.4" />
            <circle cx="22" cy="29" r="1.5" fill={color} opacity="0.5" />
            <line x1="10" y1="27" x2="10" y2="29" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="16" y1="27" x2="16" y2="30" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="22" y1="27" x2="22" y2="29" stroke={color} strokeWidth="1" opacity="0.4" />
        </svg>
    );
}