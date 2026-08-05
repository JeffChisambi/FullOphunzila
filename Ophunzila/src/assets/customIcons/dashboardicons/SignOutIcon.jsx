import React from "react";
import { motion } from "framer-motion";

export default function SignOutIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Door frame */}
            <rect x="5" y="5" width="14" height="22" rx="2" fill={color} opacity={active ? 0.85 : 0.6} />
            {/* Door inner panel */}
            <rect x="7" y="7" width="10" height="18" rx="1" fill={color} opacity="0.15" stroke="#fff" strokeWidth="0.8" strokeOpacity="0.3" />
            {/* Door knob */}
            <circle cx="17" cy="16" r="1.2" fill="#fff" opacity="0.85" />
            {/* Arrow shaft */}
            <line x1="19" y1="16" x2="27" y2="16" stroke={color} strokeWidth="2.2" strokeLinecap="round" opacity={active ? 0.95 : 0.7} />
            {/* Arrow head */}
            <path d="M23,11.5 L27.5,16 L23,20.5" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity={active ? 0.95 : 0.7} />
            {/* Animated arrow pulse */}
            <motion.line
                x1="19" y1="16" x2="27" y2="16"
                stroke={color}
                strokeWidth="2.2"
                strokeLinecap="round"
                animate={active ? { x1: [19, 21, 19], x2: [27, 29, 27], opacity: [0.7, 1, 0.7] } : {}}
                transition={{ duration: 1.2, repeat: Infinity }}
                opacity={active ? 0.6 : 0}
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