import React from "react";
import { motion } from "framer-motion";

export default function CloseSidebarIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Circle background */}
            <circle cx="16" cy="16" r="12" fill={color} opacity={active ? 0.85 : 0.6} />
            <circle cx="16" cy="16" r="12" stroke={color} strokeWidth="1.5" opacity="0.3" />
            {/* X stroke 1 */}
            <motion.line
                x1="11" y1="11" x2="21" y2="21"
                stroke="#fff"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.95"
                animate={active ? { rotate: [0, 90, 0], originX: "16px", originY: "16px" } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* X stroke 2 */}
            <motion.line
                x1="21" y1="11" x2="11" y2="21"
                stroke="#fff"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.95"
                animate={active ? { rotate: [0, 90, 0], originX: "16px", originY: "16px" } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Animated ring pulse */}
            <motion.circle
                cx="16" cy="16" r="12"
                fill="none"
                stroke={color}
                strokeWidth="2"
                animate={active ? { scale: [1, 1.2, 1], opacity: [0.5, 0.9, 0.5] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
                opacity={active ? 0.5 : 0}
            />
            {/* Circuit dots at bottom */}
            <circle cx="10" cy="30" r="1.5" fill={color} opacity="0.5" />
            <circle cx="16" cy="31" r="1.5" fill={color} opacity="0.4" />
            <circle cx="22" cy="30" r="1.5" fill={color} opacity="0.5" />
            <line x1="10" y1="28" x2="10" y2="30" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="16" y1="28" x2="16" y2="31" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="22" y1="28" x2="22" y2="30" stroke={color} strokeWidth="1" opacity="0.4" />
        </svg>
    );
}