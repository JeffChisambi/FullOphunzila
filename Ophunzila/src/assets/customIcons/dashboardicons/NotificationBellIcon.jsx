import React from "react";
import { motion } from "framer-motion";

export default function NotificationBellIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Bell body */}
            <path
                d="M16,4 C16,4 11,4 9,10 C7.5,14.5 7,17 7,19 L25,19 C25,17 24.5,14.5 23,10 C21,4 16,4 16,4 Z"
                fill={color}
                opacity={active ? 0.85 : 0.6}
            />
            {/* Bell rim */}
            <rect x="6" y="19" width="20" height="3" rx="1.5" fill={color} opacity={active ? 0.9 : 0.65} />
            {/* Clapper */}
            <path d="M13,22 Q16,26 19,22" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            <circle cx="16" cy="25" r="1.8" fill={color} opacity={active ? 1 : 0.7} />
            {/* Top knob */}
            <circle cx="16" cy="4" r="2" fill={color} opacity={active ? 1 : 0.7} />
            {/* Sound waves left */}
            <path d="M5,12 Q3,15 5,18" fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
            {/* Sound waves right */}
            <path d="M27,12 Q29,15 27,18" fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
            {/* Notification dot with pulse */}
            <motion.circle
                cx={23} cy={7} r={3}
                fill="#ff5c5c"
                opacity={active ? 1 : 0.7}
                animate={active ? { scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            <circle cx="23" cy="7" r="1.5" fill="#fff" opacity="0.9" />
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