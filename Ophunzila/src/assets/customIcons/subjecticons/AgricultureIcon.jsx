import React from "react";
import { motion } from "framer-motion";

export default function AgricultureIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Stem */}
            <path
                d="M16,28 L16,14"
                stroke={color}
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity={active ? 0.85 : 0.6}
            />
            {/* Main leaf right */}
            <path
                d="M16,18 Q22,14 26,10 Q24,17 16,18Z"
                fill={color}
                opacity={active ? 0.7 : 0.45}
            />
            <path d="M16,18 Q22,15 25,11" stroke="#fff" strokeWidth="0.6" fill="none" opacity="0.5" />
            {/* Main leaf left */}
            <path
                d="M16,21 Q10,17 6,13 Q8,20 16,21Z"
                fill={color}
                opacity={active ? 0.7 : 0.45}
            />
            <path d="M16,21 Q10,18 7,14" stroke="#fff" strokeWidth="0.6" fill="none" opacity="0.5" />
            {/* Sprout top */}
            <path
                d="M16,14 Q13,9 10,5 Q15,7 16,14Z"
                fill={color}
                opacity={active ? 0.8 : 0.5}
            />
            <path
                d="M16,14 Q19,9 22,5 Q17,7 16,14Z"
                fill={color}
                opacity={active ? 0.8 : 0.5}
            />
            {/* Leaf veins */}
            <path d="M16,14 Q14,10 11,6" stroke="#fff" strokeWidth="0.5" fill="none" opacity="0.5" />
            <path d="M16,14 Q18,10 21,6" stroke="#fff" strokeWidth="0.5" fill="none" opacity="0.5" />
            {/* Soil / ground */}
            <path
                d="M6,28 Q10,26 16,28 Q22,30 26,28"
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
                opacity={active ? 0.6 : 0.35}
            />
            {/* Root dots */}
            <circle cx="14" cy="30" r="1" fill={color} opacity="0.4" />
            <circle cx="18" cy="31" r="1" fill={color} opacity="0.3" />
            <line x1="16" y1="28" x2="14" y2="30" stroke={color} strokeWidth="0.8" opacity="0.35" />
            <line x1="16" y1="28" x2="18" y2="31" stroke={color} strokeWidth="0.8" opacity="0.35" />
            {/* Growth spark */}
            <motion.circle
                cx="16" cy="5" r="1.5"
                fill={color}
                opacity={active ? 0.8 : 0.3}
                animate={active ? { scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] } : {}}
                transition={{ duration: 1.8, repeat: Infinity }}
            />
            {/* Sun rays hint */}
            <circle cx="27" cy="4" r="2.5" fill={color} opacity={active ? 0.4 : 0.2} />
            <line x1="27" y1="1" x2="27" y2="0" stroke={color} strokeWidth="0.8" opacity="0.3" strokeLinecap="round" />
            <line x1="30" y1="4" x2="31" y2="4" stroke={color} strokeWidth="0.8" opacity="0.3" strokeLinecap="round" />
            <line x1="29" y1="2" x2="30" y2="1" stroke={color} strokeWidth="0.8" opacity="0.3" strokeLinecap="round" />
        </svg>
    );
}