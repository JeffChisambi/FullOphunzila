import React from "react";
import { motion } from "framer-motion";

export default function AIAvatarNavIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Robot head */}
            <rect x="8" y="9" width="16" height="14" rx="5" fill={color} opacity={active ? 0.85 : 0.6} />
            {/* Antenna */}
            <line x1="16" y1="5" x2="16" y2="9" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <circle cx="16" cy="4" r="2" fill={color} opacity={active ? 1 : 0.7} />
            {/* Eyes */}
            <circle cx="12.5" cy="15" r="2.5" fill="#fff" opacity="0.9" />
            <circle cx="19.5" cy="15" r="2.5" fill="#fff" opacity="0.9" />
            <circle cx="12.5" cy="15" r="1.2" fill={color} />
            <circle cx="19.5" cy="15" r="1.2" fill={color} />
            {/* Smile */}
            <path d="M13,20 Q16,23 19,20" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
            {/* Ears */}
            <rect x="5" y="13" width="3" height="5" rx="1.5" fill={color} opacity="0.6" />
            <rect x="24" y="13" width="3" height="5" rx="1.5" fill={color} opacity="0.6" />
            {/* AI spark */}
            <motion.circle
                cx={16} cy={4} r={2}
                fill={color}
                animate={active ? { scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            {/* Circuit dots at bottom */}
            <circle cx="12" cy="25" r="1.5" fill={color} opacity="0.5" />
            <circle cx="16" cy="27" r="1.5" fill={color} opacity="0.4" />
            <circle cx="20" cy="25" r="1.5" fill={color} opacity="0.5" />
            <line x1="12" y1="23" x2="12" y2="25" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="16" y1="23" x2="16" y2="27" stroke={color} strokeWidth="1" opacity="0.4" />
            <line x1="20" y1="23" x2="20" y2="25" stroke={color} strokeWidth="1" opacity="0.4" />
        </svg>
    );
}