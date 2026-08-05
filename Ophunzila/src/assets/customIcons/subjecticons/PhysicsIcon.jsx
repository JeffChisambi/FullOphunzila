import React from "react";
import { motion } from "framer-motion";

export default function PhysicsIcon({ active = false, size = 32 }) {
    const color = active ? "#0d7f73" : "#1dbb8d";

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            {/* Atom nucleus */}
            <circle cx="16" cy="16" r="3" fill={color} opacity={active ? 0.85 : 0.6} />
            <circle cx="16" cy="16" r="1.5" fill="#fff" opacity="0.9" />
            {/* Orbit 1 - horizontal ellipse */}
            <ellipse
                cx="16" cy="16" rx="12" ry="5"
                stroke={color}
                strokeWidth="1.4"
                fill="none"
                opacity={active ? 0.8 : 0.5}
            />
            {/* Orbit 2 - tilted left */}
            <ellipse
                cx="16" cy="16" rx="12" ry="5"
                stroke={color}
                strokeWidth="1.4"
                fill="none"
                opacity={active ? 0.8 : 0.5}
                transform="rotate(60 16 16)"
            />
            {/* Orbit 3 - tilted right */}
            <ellipse
                cx="16" cy="16" rx="12" ry="5"
                stroke={color}
                strokeWidth="1.4"
                fill="none"
                opacity={active ? 0.8 : 0.5}
                transform="rotate(-60 16 16)"
            />
            {/* Electron on orbit 1 */}
            <motion.circle
                cx="28" cy="16" r="2"
                fill={color}
                opacity={active ? 1 : 0.7}
                animate={active ? {
                    cx: [28, 16, 4, 16, 28],
                    cy: [16, 11, 16, 21, 16]
                } : {}}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
            {/* Electron on orbit 2 */}
            <motion.circle
                cx="6" cy="10" r="2"
                fill={color}
                opacity={active ? 1 : 0.7}
                animate={active ? {
                    cx: [6, 16, 26, 16, 6],
                    cy: [10, 21, 10, 6, 10]
                } : {}}
                transition={{ duration: 3, repeat: Infinity, ease: "linear", delay: 1 }}
            />
            {/* Electron on orbit 3 */}
            <motion.circle
                cx="26" cy="10" r="2"
                fill={color}
                opacity={active ? 1 : 0.7}
                animate={active ? {
                    cx: [26, 16, 6, 16, 26],
                    cy: [10, 21, 10, 6, 10]
                } : {}}
                transition={{ duration: 3, repeat: Infinity, ease: "linear", delay: 2 }}
            />
            {/* Energy spark dots */}
            <circle cx="16" cy="3" r="1" fill={color} opacity="0.4" />
            <circle cx="16" cy="29" r="1" fill={color} opacity="0.4" />
        </svg>
    );
}