import React from "react";
import { motion } from "framer-motion";

export default function SecurityIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Shield body */}
            <path
                d="M16,3 L6,8 L6,16 C6,22 10,27 16,29 C22,27 26,22 26,16 L26,8 Z"
                fill={color}
                opacity={active ? 0.85 : 0.6}
            />
            {/* Shield inner highlight */}
            <path
                d="M16,6 L9,10 L9,16 C9,20.5 12,25 16,26.5 C20,25 23,20.5 23,16 L23,10 Z"
                fill={color}
                opacity="0.15"
                stroke="#fff"
                strokeWidth="0.8"
                strokeOpacity="0.3"
            />
            {/* Lock body */}
            <rect x="12.5" y="14" width="7" height="6" rx="1.5" fill="#fff" opacity="0.9" />
            {/* Lock shackle */}
            <path d="M13.5,14 L13.5,11.5 C13.5,9.5 14.5,8 16,8 C17.5,8 18.5,9.5 18.5,11.5 L18.5,14" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
            {/* Keyhole */}
            <circle cx="16" cy="16.5" r="1.2" fill={color} opacity="0.8" />
            <line x1="16" y1="17.5" x2="16" y2="19" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
            {/* Animated shield glow */}
            <motion.path
                d="M16,3 L6,8 L6,16 C6,22 10,27 16,29 C22,27 26,22 26,16 L26,8 Z"
                fill="none"
                stroke={color}
                strokeWidth="1.5"
                animate={active ? { opacity: [0.4, 0.9, 0.4], strokeWidth: [1.5, 2.5, 1.5] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
                opacity={active ? 0.6 : 0}
            />
            {/* Circuit dots at bottom (adjusted for shield) */}
            <circle cx="11" cy="30" r="1.2" fill={color} opacity="0.45" />
            <circle cx="16" cy="31" r="1.2" fill={color} opacity="0.35" />
            <circle cx="21" cy="30" r="1.2" fill={color} opacity="0.45" />
        </svg>
    );
}