import React from "react";
import { motion } from "framer-motion";

export default function SettingsNavIcon({ active = false, size = 32, animated = false, color: colorProp }) {
    const color = colorProp || (active ? "#0d7f73" : "#1dbb8d");

    const Wrapper = animated ? motion.g : "g";
    const wrapperProps = animated
        ? { animate: { rotate: [0, 360] }, transition: { duration: 8, repeat: Infinity, ease: "linear" }, style: { transformOrigin: "16px 16px" } }
        : {};

    return (
        <svg viewBox="0 0 32 32" width={size} height={size} fill="none">
            <Wrapper {...wrapperProps}>
                {/* Gear outer */}
                <path
                    d="M16,4 L18,7 L21,6 L22,9 L25,10 L24,13 L27,15 L27,17 L24,19 L25,22 L22,23 L21,26 L18,25 L16,28 L14,25 L11,26 L10,23 L7,22 L8,19 L5,17 L5,15 L8,13 L7,10 L10,9 L11,6 L14,7Z"
                    fill={color}
                    opacity={active ? 0.9 : 0.6}
                />
                {/* Inner cutout */}
                <circle cx="16" cy="16" r="5" fill={active ? "#e6fbf4" : "#fff"} />
                {/* Book icon inside gear = learning settings */}
                <rect x="13.5" y="13" width="5" height="6" rx="1" fill={color} opacity="0.5" />
                <line x1="16" y1="13" x2="16" y2="19" stroke="#fff" strokeWidth="0.8" opacity="0.7" />
            </Wrapper>
        </svg>
    );
}