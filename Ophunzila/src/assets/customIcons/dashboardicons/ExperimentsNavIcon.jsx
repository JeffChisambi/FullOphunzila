import React from "react";
import { motion } from "framer-motion";

export default function ExperimentsNavIcon({ active = false, size = 32, color: colorProp }) {
    const color = colorProp || (active ? "#166534" : "#1e8568");

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Flask body */}
            <path
                d="M12,4 L12,15 L5,26 C5,28 7,29 10,29 L22,29 C25,29 27,28 27,26 L20,15 L20,4Z"
                fill={color}
                opacity={active ? 0.15 : 0.08}
            />
            <path
                d="M12,4 L12,15 L5,26 C5,28 7,29 10,29 L22,29 C25,29 27,28 27,26 L20,15 L20,4"
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
            {/* Liquid fill inside flask */}
            <path
                d="M8,25 C9,22 12,20 16,20 C20,20 23,22 24,25 C24,27 22,28.5 19,28.5 L13,28.5 C10,28.5 8,27 8,25Z"
                fill={color}
                opacity={active ? 0.8 : 0.55}
            />
            {/* Bubbles in liquid */}
            <circle cx="12" cy="25" r="1.5" fill="#fff" opacity="0.6" />
            <circle cx="17" cy="23.5" r="1" fill="#fff" opacity="0.5" />
            <circle cx="21" cy="25.5" r="1.2" fill="#fff" opacity="0.5" />
            {/* Cork / rim */}
            <rect x="11" y="2" width="10" height="3" rx="1.5" fill={color} opacity={active ? 0.8 : 0.5} />
            {/* Bubbles floating up = active experiment */}
            <motion.circle
                cx={14} cy={17}
                r="1.2"
                fill={color}
                opacity="0.5"
                animate={active ? { cy: [17, 10, 17], opacity: [0.5, 0, 0.5] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.circle
                cx={18} cy={15}
                r="0.8"
                fill={color}
                opacity="0.4"
                animate={active ? { cy: [15, 9, 15], opacity: [0.4, 0, 0.4] } : {}}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
            />
        </svg>
    );
}