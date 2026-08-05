import React from "react";
import { motion } from "framer-motion";

export default function PricingIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Tag body */}
            <path
                d="M5,5 L18,5 Q19.5,5 20.5,6 L27.5,13 Q29,14.5 27.5,16 L18,25.5 Q16.5,27 15,25.5 L6,16.5 Q5,15.5 5,14 Z"
                fill={color}
                opacity={active ? 0.85 : 0.6}
            />
            {/* Tag hole */}
            <circle cx="9.5" cy="9.5" r="2" fill="#fff" opacity="0.85" />
            {/* Currency symbol */}
            <text x="15" y="19" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#fff" opacity="0.95" fontFamily="monospace">$</text>
            {/* Shine line on tag */}
            <line x1="17" y1="9" x2="24" y2="16" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.25" />
            {/* Animated price spark */}
            <motion.circle
                cx="27" cy="6" r="2.2"
                fill={color}
                animate={active ? { scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            <circle cx="27" cy="6" r="1" fill="#fff" opacity="0.8" />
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