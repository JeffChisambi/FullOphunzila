import React from "react";
import { motion } from "framer-motion";

export default function HamburgerMenuIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Top bar */}
            <motion.rect
                x="5" y="8" width="22" height="3" rx="1.5"
                fill={color}
                opacity={active ? 0.95 : 0.65}
                animate={active ? { width: [22, 18, 22] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Middle bar */}
            <rect x="5" y="14.5" width="22" height="3" rx="1.5" fill={color} opacity={active ? 0.85 : 0.6} />
            {/* Bottom bar - shorter for style */}
            <motion.rect
                x="5" y="21" width="16" height="3" rx="1.5"
                fill={color}
                opacity={active ? 0.75 : 0.5}
                animate={active ? { width: [16, 22, 16] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Circuit dot on right of middle bar */}
            <circle cx="27" cy="16" r="2" fill={color} opacity={active ? 0.9 : 0.55} />
            <circle cx="27" cy="16" r="0.8" fill="#fff" opacity="0.8" />
            {/* Animated spark */}
            <motion.circle
                cx="27" cy="16" r="2"
                fill={color}
                animate={active ? { scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Circuit dots at bottom */}
            <circle cx="10" cy="27" r="1.5" fill={color} opacity="0.5" />
            <circle cx="16" cy="28" r="1.5" fill={color} opacity="0.4" />
            <circle cx="22" cy="27" r="1.5" fill={color} opacity="0.5" />
            <line x1="10" y1="25" x2="10" y2="27" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="16" y1="25" x2="16" y2="28" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="22" y1="25" x2="22" y2="27" stroke={color} strokeWidth="1" opacity="0.4" />
        </svg>
    );
}