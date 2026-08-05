import React from "react";
import { motion } from "framer-motion";

export default function SubjectsIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Book spine */}
            <rect x="6" y="5" width="4" height="20" rx="2" fill={color} opacity={active ? 0.9 : 0.65} />
            {/* Book pages */}
            <rect x="10" y="6" width="16" height="18" rx="3" fill={color} opacity={active ? 0.85 : 0.6} />
            {/* Page lines */}
            <line x1="14" y1="10" x2="22" y2="10" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
            <line x1="14" y1="13.5" x2="22" y2="13.5" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
            <line x1="14" y1="17" x2="19" y2="17" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" opacity="0.5" />
            {/* Bookmark tab */}
            <path d="M22,5 L22,11 L24.5,9 L27,11 L27,5 Z" fill={color} opacity={active ? 1 : 0.7} />
            {/* Animated knowledge spark */}
            <motion.circle
                cx={27} cy={5} r={2}
                fill={color}
                animate={active ? { scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Small subject dots (like multiple subjects) */}
            <circle cx="7.5" cy="9" r="1" fill="#fff" opacity="0.7" />
            <circle cx="7.5" cy="13" r="1" fill="#fff" opacity="0.7" />
            <circle cx="7.5" cy="17" r="1" fill="#fff" opacity="0.7" />
            {/* Circuit dots at bottom */}
            <circle cx="10" cy="28" r="1.5" fill={color} opacity="0.5" />
            <circle cx="16" cy="29" r="1.5" fill={color} opacity="0.4" />
            <circle cx="22" cy="28" r="1.5" fill={color} opacity="0.5" />
            <line x1="10" y1="26" x2="10" y2="28" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="16" y1="26" x2="16" y2="29" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="22" y1="26" x2="22" y2="28" stroke={color} strokeWidth="1" opacity="0.4" />
        </svg>
    );
}