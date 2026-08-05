import React from "react";
import { motion } from "framer-motion";

export default function DiscoverIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Compass outer ring */}
            <circle cx="15" cy="15" r="11" stroke={color} strokeWidth="2" opacity={active ? 0.85 : 0.6} />
            <circle cx="15" cy="15" r="9" stroke={color} strokeWidth="1" opacity="0.3" />
            {/* Compass cardinal ticks */}
            <line x1="15" y1="4" x2="15" y2="7" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <line x1="15" y1="23" x2="15" y2="26" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <line x1="4" y1="15" x2="7" y2="15" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <line x1="23" y1="15" x2="26" y2="15" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            {/* Compass needle - north (filled) */}
            <path d="M15,7 L12.5,15 L15,13 L17.5,15 Z" fill={color} opacity={active ? 1 : 0.7} />
            {/* Compass needle - south (lighter) */}
            <path d="M15,23 L12.5,15 L15,17 L17.5,15 Z" fill={color} opacity="0.4" />
            {/* Center dot */}
            <circle cx="15" cy="15" r="1.5" fill={color} opacity="0.9" />
            {/* Animated discovery spark */}
            <motion.circle
                cx={25} cy={5} r={2.5}
                fill={color}
                animate={active ? { scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Small star sparkles */}
            <circle cx="25" cy="5" r="1" fill="#fff" opacity="0.8" />
            <line x1="27" y1="3" x2="28.5" y2="1.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5" />
            <line x1="28" y1="6" x2="29.5" y2="6.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.4" />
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