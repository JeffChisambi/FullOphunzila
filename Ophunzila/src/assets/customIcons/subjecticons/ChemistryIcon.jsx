import React from "react";
import { motion } from "framer-motion";

export default function ChemistryIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Flask body */}
            <path
                d="M12,4 L12,13 L5,26 Q4,28 6,29 L26,29 Q28,28 27,26 L20,13 L20,4"
                stroke={color}
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={color}
                fillOpacity={active ? 0.15 : 0.08}
            />
            {/* Flask top rim */}
            <line x1="10" y1="4" x2="22" y2="4" stroke={color} strokeWidth="1.8" strokeLinecap="round" opacity={active ? 0.9 : 0.6} />
            {/* Liquid level */}
            <path
                d="M8,21 Q11,19 16,21 Q21,23 24,21 L27,26 Q28,28 26,29 L6,29 Q4,28 5,26 Z"
                fill={color}
                opacity={active ? 0.6 : 0.35}
            />
            {/* Bubbles */}
            <motion.circle
                cx="12" cy="24" r="1.5"
                fill="#fff"
                opacity={active ? 0.8 : 0.5}
                animate={active ? { cy: [24, 20, 24], opacity: [0.5, 0.9, 0.5] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.circle
                cx="17" cy="26" r="1"
                fill="#fff"
                opacity={active ? 0.7 : 0.4}
                animate={active ? { cy: [26, 22, 26], opacity: [0.4, 0.8, 0.4] } : {}}
                transition={{ duration: 1.8, repeat: Infinity, delay: 0.5 }}
            />
            <motion.circle
                cx="21" cy="25" r="1.2"
                fill="#fff"
                opacity={active ? 0.7 : 0.4}
                animate={active ? { cy: [25, 21, 25], opacity: [0.4, 0.9, 0.4] } : {}}
                transition={{ duration: 2.2, repeat: Infinity, delay: 1 }}
            />
            {/* Molecule dots on neck */}
            <circle cx="14" cy="8" r="1" fill={color} opacity="0.5" />
            <circle cx="18" cy="10" r="1" fill={color} opacity="0.5" />
            <line x1="14" y1="8" x2="18" y2="10" stroke={color} strokeWidth="0.8" opacity="0.4" />
            {/* Steam wisps */}
            <motion.path
                d="M14,2 Q13,0 14,-1"
                stroke={color}
                strokeWidth="0.8"
                strokeLinecap="round"
                fill="none"
                opacity={active ? 0.6 : 0.3}
                animate={active ? { opacity: [0.3, 0.7, 0.3] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.path
                d="M18,2 Q19,0 18,-1"
                stroke={color}
                strokeWidth="0.8"
                strokeLinecap="round"
                fill="none"
                opacity={active ? 0.6 : 0.3}
                animate={active ? { opacity: [0.3, 0.7, 0.3], y: [0, -1, 0] } : {}}
                transition={{ duration: 2.5, repeat: Infinity, delay: 0.3 }}
            />
        </svg>
    );
}