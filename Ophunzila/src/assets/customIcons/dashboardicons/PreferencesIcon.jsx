import React from "react";
import { motion } from "framer-motion";

export default function PreferencesIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Gear outer body */}
            <circle cx="16" cy="16" r="10" stroke={color} strokeWidth="2" opacity={active ? 0.85 : 0.6} />
            <circle cx="16" cy="16" r="7" stroke={color} strokeWidth="1" opacity="0.3" />
            
            {/* Gear teeth */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                <rect
                    key={angle}
                    x="15"
                    y="4"
                    width="2"
                    height="4"
                    rx="1"
                    fill={color}
                    opacity={active ? 0.9 : 0.6}
                    transform={`rotate(${angle} 16 16)`}
                />
            ))}

            {/* Inner sliders (representing preferences) */}
            <rect x="11" y="13" width="10" height="1.5" rx="0.75" fill={color} opacity="0.4" />
            <circle cx={active ? 18 : 14} cy="13.75" r="2.5" fill={color} opacity={active ? 1 : 0.7} />
            
            <rect x="11" y="18" width="10" height="1.5" rx="0.75" fill={color} opacity="0.4" />
            <circle cx={active ? 14 : 18} cy="18.75" r="2.5" fill={color} opacity={active ? 1 : 0.7} />

            {/* Animated center spark */}
            <motion.circle
                cx={16} cy={16} r={2}
                fill={color}
                animate={active ? { scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
            />
            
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
