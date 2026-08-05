import React from "react";
import { motion } from "framer-motion";

export default function EnglishIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Open book - left page */}
            <path
                d="M4,7 Q4,6 5,6 Q10,6 16,9 L16,26 Q10,23 5,23 Q4,23 4,22 Z"
                fill={color}
                fillOpacity={active ? 0.18 : 0.09}
                stroke={color}
                strokeWidth="1.4"
                strokeLinejoin="round"
                opacity={active ? 0.9 : 0.6}
            />
            {/* Open book - right page */}
            <path
                d="M28,7 Q28,6 27,6 Q22,6 16,9 L16,26 Q22,23 27,23 Q28,23 28,22 Z"
                fill={color}
                fillOpacity={active ? 0.18 : 0.09}
                stroke={color}
                strokeWidth="1.4"
                strokeLinejoin="round"
                opacity={active ? 0.9 : 0.6}
            />
            {/* Spine */}
            <line x1="16" y1="9" x2="16" y2="26" stroke={color} strokeWidth="1.2" opacity={active ? 0.8 : 0.5} />
            {/* Text lines - left page */}
            <line x1="7" y1="12" x2="13" y2="12.8" stroke={color} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.6 : 0.35} />
            <line x1="7" y1="15" x2="13" y2="15.6" stroke={color} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.6 : 0.35} />
            <line x1="7" y1="18" x2="11" y2="18.4" stroke={color} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.5 : 0.28} />
            <line x1="7" y1="21" x2="13" y2="21.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.5 : 0.28} />
            {/* Text lines - right page */}
            <line x1="19" y1="12.8" x2="25" y2="12" stroke={color} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.6 : 0.35} />
            <line x1="19" y1="15.6" x2="25" y2="15" stroke={color} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.6 : 0.35} />
            <line x1="21" y1="18.4" x2="25" y2="18" stroke={color} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.5 : 0.28} />
            <line x1="19" y1="21.5" x2="25" y2="21" stroke={color} strokeWidth="1" strokeLinecap="round" opacity={active ? 0.5 : 0.28} />

            {/* Quotation marks */}
            <text x="6" y="10" fill={color} fontSize="5" fontWeight="bold" fontFamily="serif" opacity={active ? 0.85 : 0.5}>"</text>
            <text x="23" y="10" fill={color} fontSize="5" fontWeight="bold" fontFamily="serif" opacity={active ? 0.85 : 0.5}>"</text>

            {/* Pencil / pen accent top-right */}
            <line x1="24" y1="3" x2="29" y2="8" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity={active ? 0.8 : 0.45} />
            <path d="M24,3 L22,5 L25,6 Z" fill={color} opacity={active ? 0.7 : 0.4} />
            <path d="M29,8 L27.5,9.5 L28.5,10.5 L30,9 Z" fill={color} opacity={active ? 0.6 : 0.35} />

            {/* Animated glow on spine */}
            <motion.circle
                cx="16" cy="17" r="2"
                fill={color}
                opacity={active ? 0.25 : 0}
                animate={active ? { scale: [1, 1.8, 1], opacity: [0.15, 0.35, 0.15] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
            />

            {/* Bottom page curl hint */}
            <path d="M5,23 Q5,25 7,25" stroke={color} strokeWidth="1" strokeLinecap="round" fill="none" opacity={active ? 0.5 : 0.25} />
            <path d="M27,23 Q27,25 25,25" stroke={color} strokeWidth="1" strokeLinecap="round" fill="none" opacity={active ? 0.5 : 0.25} />
        </svg>
    );
}